/**
 * What Back does (lib/trail.ts), against a pretend browser.
 *
 * The pretend one behaves like the real ones where it matters: adding an
 * entry is instant and throws away whatever was ahead, going back is not
 * instant, and going past the first entry of the tab does nothing.
 *
 * What two moves in a row do is not the same everywhere, so three kinds of
 * browser are tried. "Chrome" counts the second from where the first is
 * going, and only one arrival is heard. "standard" takes them one after the
 * other. "slow" does too, and every timer has run before a move arrives.
 */
const KINDS = ["Chrome", "standard", "slow"];

import assert from "node:assert/strict";
import { test } from "node:test";
import { makeTrail } from "../lib/trail.ts";

function pretend({ opened = true, kind = "Chrome" } = {}) {
  /* Whatever was open before Arun, then Arun's own entry, nothing in it. */
  const entries = [{ site: "before" }, { site: "arun", mark: null }];
  let at = 1;
  let going = null;
  const tasks = [];
  const moves = kind === "slow" ? [] : tasks;
  const timers = [];
  /* `deaf`: it moves and never says so. `stuck`: it never moves. */
  const w = { left: false, tops: 0, pushes: 0, goes: 0, deaf: false, stuck: false };
  let trail = null;
  const arrive = (to) => {
    if (to === null || to < 0 || to >= entries.length || w.left) return;
    at = to;
    if (entries[at].site !== "arun") w.left = true;
    else if (!w.deaf) trail.popped(entries[at].mark);
  };
  const go = (n) => {
    if (kind !== "Chrome") return void moves.push(() => arrive(at + n));
    const to = (going ?? at) + n;
    if (to < 0 || to >= entries.length) return;
    going = to;
    tasks.push(() => {
      const there = going;
      going = null;
      arrive(there);
    });
  };
  const port = {
    read: () => entries[at].mark ?? null,
    replace: (m) => void (entries[at] = { site: "arun", mark: m }),
    push: (m) => {
      entries.length = at + 1;
      entries.push({ site: "arun", mark: m });
      at += 1;
      w.pushes += 1;
    },
    go: (n) => {
      w.goes += 1;
      if (!w.stuck) go(n);
    },
    later: (fn) => void tasks.push(fn),
    wait: (fn, ms) => {
      const t = { fn, ms };
      timers.push(t);
      return () => void timers.splice(timers.indexOf(t), timers.includes(t) ? 1 : 0);
    },
    opened: () => opened,
    id: () => "v" + Math.random().toString(36).slice(2),
    top: () => void (w.tops += 1),
  };
  const fresh = () => (trail = makeTrail(port));
  fresh();
  return Object.assign(w, {
    trail: () => trail,
    fresh,
    entries,
    at: () => at,
    press: () => go(-1),
    forward: () => go(1),
    go,
    /** Everything that is on its way arrives. */
    rest: () => {
      let n = 0;
      while (tasks.length || moves.length) {
        (tasks.shift() ?? moves.shift())();
        assert.ok(++n < 500, "never settles");
      }
    },
    time: () => timers.splice(0).forEach((t) => t.fn()),
    port,
  });
}

/** Arun, open, with the layers named so a test can say what is on screen. */
function open(opts) {
  const w = pretend(opts);
  const t = w.trail();
  const on = [];
  const layer = (name, instead) => {
    const drop = () => void on.splice(on.lastIndexOf(name), on.includes(name) ? 1 : 0);
    on.push(name);
    const close = t.open(drop, instead);
    return () => {
      drop();
      close();
    };
  };
  t.start();
  w.rest();
  return { w, t, on, layer, see: () => [t.place().room, ...on].join(" > "), back: () => (w.press(), w.rest()) };
}

test("Back closes what is open, then the room, then leaves", () => {
  const { w, t, layer, see, back } = open();
  t.enter("me");
  w.rest();
  t.enter("plan", "use");
  w.rest();
  layer("urgent");
  w.rest();
  assert.equal(see(), "plan > urgent");
  back();
  assert.equal(see(), "plan");
  assert.equal(t.place().view, "use");
  back();
  assert.equal(see(), "me");
  back();
  assert.equal(see(), "here");
  assert.equal(w.left, false);
  back();
  assert.equal(w.left, true);
});

test("a screen closed by its own button leaves no dead press behind", () => {
  const { w, t, layer, see, back } = open();
  t.enter("reach");
  w.rest();
  const close = layer("help");
  w.rest();
  close();
  w.rest();
  assert.equal(w.at(), 2);
  back();
  assert.equal(see(), "here");
  back();
  assert.equal(w.left, true);
});

test("going to a room closes what was open over the old one, as one step", () => {
  const { w, t, layer, see, back } = open();
  layer("minute");
  w.rest();
  const urgent = layer("urgent");
  w.rest();
  /* "Open my safety plan" on the urgent screen, over the minute. It closes
     itself; the plan used to open behind the minute. */
  urgent();
  t.enter("plan", "use");
  w.rest();
  assert.equal(see(), "plan");
  assert.equal(w.at(), 2);
  back();
  assert.equal(see(), "here");
  back();
  assert.equal(w.left, true);
});

test("closing the one underneath leaves the one on top", () => {
  const { w, layer, see, back } = open();
  const minute = layer("minute");
  w.rest();
  layer("urgent");
  w.rest();
  minute();
  w.rest();
  assert.equal(see(), "here > urgent");
  back();
  assert.equal(see(), "here");
  back();
  assert.equal(w.left, true);
});

test("one screen handing over to another keeps its place, and moves nothing", () => {
  const { w, layer, see, back } = open();
  const reel = layer("reel");
  w.rest();
  const { goes, pushes } = w;
  reel();
  layer("minute");
  w.rest();
  assert.deepEqual([w.goes, w.pushes], [goes, pushes]);
  back();
  assert.equal(see(), "here");
});

test("no room is in the trail twice, and Home is always the first step", () => {
  const { w, t, see, back } = open();
  for (const r of ["me", "reach", "me", "plan", "reach", "here", "watch", "reach", "watch"]) {
    t.enter(r);
    w.rest();
  }
  assert.deepEqual(t.steps().rooms, ["here", "watch"]);
  assert.equal(w.at(), 2);
  back();
  assert.equal(see(), "here");
  back();
  assert.equal(w.left, true);
});

test("the chip goes up to the room this one is kept in", () => {
  const { w, t, see, back } = open();
  t.enter("me");
  w.rest();
  t.note(340);
  t.enter("plan");
  w.rest();
  t.up("me");
  w.rest();
  assert.equal(see(), "me");
  assert.equal(t.y(), 340, "back at the row that was tapped");
  assert.deepEqual(t.steps().rooms, ["here", "me"]);

  /* Straight to the plan from Home: up is Me, and Me takes its place. */
  t.enter("here");
  w.rest();
  t.enter("plan");
  w.rest();
  t.up("me");
  w.rest();
  assert.deepEqual(t.steps().rooms, ["here", "me"]);
  assert.equal(t.y(), 0);
  back();
  assert.equal(see(), "here");
});

test("the chip works in a room opened straight from a link", () => {
  const { w, t, see, back } = open();
  t.land("watch", "breathe");
  w.rest();
  assert.equal(w.at(), 1, "the link's own entry, nothing added");
  t.up("here");
  w.rest();
  assert.equal(see(), "here");
  assert.equal(w.at(), 1);
  back();
  assert.equal(w.left, true);
});

test("a room gone back to is where it had been read to; a new one starts at the top", () => {
  const { w, t, back } = open();
  t.note(612.4);
  t.enter("watch");
  w.rest();
  assert.equal(t.y(), 0);
  back();
  assert.equal(t.y(), 612.4);
  t.enter("here");
  assert.equal(t.y(), 0, "tapped, not gone back to");
});

test("how far down the wellbeing check is read is not mistaken for the room", () => {
  const { w, t, layer, back } = open();
  t.enter("me");
  w.rest();
  t.note(200);
  layer("check", true);
  w.rest();
  t.note(4000);
  back();
  assert.equal(t.place().room, "me");
  assert.equal(t.y(), 200);

  /* A question of Home's check-in is a step too, but Home is still there:
     a door tapped half way through it is where Back comes back to. */
  t.enter("here");
  w.rest();
  layer("the second question");
  w.rest();
  t.note(480);
  t.enter("watch");
  w.rest();
  back();
  assert.equal(t.y(), 480);
});

for (const kind of KINDS) test(`two presses, faster than the browser (${kind})`, () => {
  const { w, t, layer, see } = open({ kind });
  t.enter("me");
  w.rest();
  layer("settings");
  w.rest();
  w.press();
  w.press();
  w.rest();
  assert.equal(see(), "here");
  assert.equal(w.left, false);
});

for (const kind of KINDS) test(`closed by hand and Back at the same moment (${kind})`, () => {
  for (const order of ["close first", "press first"]) {
    const { w, t, layer, see, back } = open({ kind });
    t.enter("me");
    w.rest();
    const close = layer("settings");
    w.rest();
    if (order === "close first") {
      close();
      w.press();
    } else {
      w.press();
      close();
    }
    w.rest();
    w.time();
    w.rest();
    assert.ok(["here", "me"].includes(see()), see());
    assert.equal(w.left, false, order);
    while (see() !== "here") back();
    back();
    assert.equal(w.left, true, order);
  }
});

for (const kind of KINDS) test(`two screens closed by hand, and a press that gets in first (${kind})`, () => {
  const { w, t, layer, see, back } = open({ kind });
  t.enter("me");
  w.rest();
  const minute = layer("minute");
  w.rest();
  const urgent = layer("urgent");
  w.rest();
  urgent();
  minute();
  w.press();
  w.rest();
  w.time();
  w.rest();
  assert.equal(w.left, false, "one step too many");
  assert.equal(see(), "here");
  back();
  assert.equal(w.left, true);
});

test("Forward opens a room again, and leaves closed what was closed", () => {
  const { w, t, layer, see, back } = open();
  t.enter("me", undefined);
  w.rest();
  back();
  w.forward();
  w.rest();
  assert.equal(see(), "me");
  back();
  assert.equal(see(), "here");

  layer("help");
  w.rest();
  back();
  assert.equal(see(), "here");
  w.forward();
  w.rest();
  assert.equal(see(), "here", "it stays closed");
  assert.equal(w.at(), 1, "and its entry is stepped back off");
  back();
  assert.equal(w.left, true);
});

test("Forward in the instant a screen opens does not change the room under it", () => {
  for (const kind of KINDS) {
    const { w, t, layer, see, back } = open({ kind });
    t.enter("me");
    w.rest();
    back();
    w.forward();
    layer("help");
    w.rest();
    assert.equal(see(), "here > help", kind);
    back();
    assert.equal(see(), "here", kind);
    back();
    assert.equal(w.left, true, kind);
  }
});

test("a reload is opening Arun: Home, with nothing under it", () => {
  const { w, t } = open();
  t.enter("me");
  w.rest();
  t.enter("plan");
  w.rest();
  const again = w.fresh();
  assert.equal(again.place().room, "here");
  again.start();
  w.rest();
  assert.equal(w.at(), 1, "back over the old rooms");
  w.press();
  w.rest();
  assert.equal(w.left, true);
});

test("coming back to the page opens the room that was left, and Back still works", () => {
  const { w, t, layer } = open({ opened: false });
  t.enter("me");
  w.rest();
  t.enter("reach", "friend");
  w.rest();
  t.note(75);
  t.settle();
  /* A guide, and back: the page is new, its entries are not. */
  let again = w.fresh();
  assert.deepEqual([again.place().room, again.place().view, again.y()], ["reach", "friend", 75]);
  again.start();
  w.rest();
  w.press();
  w.rest();
  assert.equal(again.place().room, "me", "a room this page never opened itself");
  w.press();
  w.rest();
  assert.equal(again.place().room, "here");

  /* Left with a screen open over the room: the room, without the screen. */
  again.enter("me");
  w.rest();
  again.open(() => {});
  w.rest();
  assert.equal(w.at(), 3);
  again = w.fresh();
  assert.equal(again.place().room, "me");
  again.start();
  w.rest();
  assert.equal(w.at(), 2, "its entry is stepped back off");
  void layer;
});

test("off to a guide without the page being loaded again, and back", () => {
  const { w, t } = open();
  t.enter("me");
  w.rest();
  t.note(130);
  t.settle();
  t.stop();
  w.rest();
  /* On the guide now; and back, to the entry that was left. */
  assert.equal(t.place().room, "me");
  assert.equal(t.y(), 130);
  t.start();
  w.rest();
  assert.deepEqual(t.steps().rooms, [null, "me"]);
  w.press();
  w.rest();
  assert.equal(t.place().room, "here");
});

test("taken off and put straight back, as React does in development, it keeps its room", () => {
  const { w, t, see, back } = open();
  t.land("plan", "daily");
  t.stop();
  t.start();
  w.rest();
  assert.deepEqual([t.place().room, t.place().view], ["plan", "daily"]);
  t.enter("me");
  w.rest();
  back();
  assert.equal(see(), "plan");
});

test("an entry that is not Arun's is left to Next", () => {
  const { w, t, see } = open();
  t.enter("me");
  w.rest();
  t.popped(null);
  assert.equal(see(), "me");
});

test("a browser that moves and never says so is looked at again", () => {
  const { w, t, layer, see, back } = open();
  w.deaf = true;
  const close = layer("help");
  w.rest();
  close();
  w.rest();
  w.deaf = false;
  w.time();
  w.rest();
  assert.equal(t.steps().waiting, false);
  t.enter("me");
  w.rest();
  back();
  assert.equal(see(), "here");
  back();
  assert.equal(w.left, true);
});

test("a browser that will not move is not asked for ever", () => {
  const { w, t, layer } = open();
  w.stuck = true;
  const close = layer("help");
  w.rest();
  close();
  for (let i = 0; i < 10; i++) {
    w.rest();
    w.time();
  }
  assert.ok(w.goes >= 2 && w.goes <= 4, `asked ${w.goes} times`);
  /* The next tap still opens a room, with a step of its own. */
  w.stuck = false;
  t.enter("me");
  w.rest();
  assert.equal(t.place().room, "me");
  assert.equal(t.steps().waiting, false);
});

test("a browser that refuses an entry does not break the room", () => {
  const { w, t, see } = open();
  const push = w.port.push;
  w.port.push = () => {
    throw new Error("SecurityError");
  };
  t.enter("me");
  w.rest();
  assert.equal(see(), "me");
  w.port.push = push;
  t.enter("reach");
  w.rest();
  assert.equal(see(), "reach");
});

/* Anything a pair of hands can do, in any order, thousands of times: tap a
   room, open a screen, close one, do several of those in one go, press Back
   or Forward, once or twice, after the browser has caught up with the last
   tap or before. Not before it has caught up with two: that is a few
   thousandths of a second, and nobody's thumbs are that fast. */
for (const kind of KINDS) test(`whatever is tapped, each Back undoes one thing and the last one leaves (${kind})`, () => {
  let seed = 20261230;
  const rnd = (n) => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return (seed >>> 8) % n;
  };
  const ROOMS = ["here", "me", "reach", "watch", "hope", "plan"];
  /* More going in than coming out, or most runs are over at once. */
  const MIX = ["room", "room", "room", "room", "open", "open", "open", "open", "up", "close", "press", "press", "twice", "forward", "note"];
  let left = 0;
  let presses = 0;
  for (let run = 0; run < 4000; run++) {
    const { w, t, on, layer, see, back } = open({ kind });
    const closers = new Map();
    const did = [];
    /* Leaving is only right when there was nothing left to take back: on
       screen, or yet in the browser, for a press in the same instant as the
       tap. While a press is on its way, a tap can take that away from it. */
    let pressed = 0;
    let loose = 0;
    let mayLeave = false;
    const act = {
      room: () => t.enter(ROOMS[rnd(6)]),
      up: () => t.steps().layers === 0 && t.steps().rooms.length > 1 && t.up(rnd(2) ? "me" : "here"),
      open: () => {
        const name = "L" + closers.size;
        closers.set(name, layer(name));
      },
      close: () => on.length && closers.get(on[rnd(on.length)])(),
      press: () => w.press(),
      twice: () => (w.press(), w.press()),
      forward: () => w.forward(),
      note: () => t.note(rnd(900)),
    };
    for (let i = 0; i < 14 && !w.left; i++) {
      const name = MIX[rnd(MIX.length)];
      if ((name === "press" || name === "twice") && loose > 1) w.rest();
      loose += 1;
      did.push(name);
      pressed += { press: 1, twice: 2 }[name] ?? 0;
      act[name]();
      if (pressed > Math.min(t.steps().rooms.length - 1 + on.length, w.at() - 1)) mayLeave = true;
      if (rnd(3)) {
        w.rest();
        pressed = loose = 0;
        did.push(".");
      }
    }
    w.rest();
    w.time();
    w.rest();
    if (w.left) {
      assert.ok(mayLeave, `run ${run}: ${did.join(" ")} left by itself`);
      left += 1;
      continue;
    }
    const say = () => `run ${run}: ${did.join(" ")}\n  sees ${see()}, steps ${JSON.stringify(t.steps())}, entry ${w.at()}`;
    const s = t.steps();
    assert.equal(s.waiting, false, say());
    assert.equal(s.layers, on.length, say());
    assert.equal(new Set(s.rooms).size, s.rooms.length, say());
    assert.equal(s.rooms[0], "here", say());
    assert.equal(w.at(), s.rooms.length + on.length, say());
    for (let more = s.rooms.length + on.length - 1; more > 0; more--) {
      presses += 1;
      const before = see();
      back();
      assert.notEqual(see(), before, say() + "\n  a dead press");
      assert.equal(w.left, false, say());
      assert.equal(t.steps().rooms.length + on.length, more, say());
    }
    assert.equal(see(), "here", say());
    back();
    assert.equal(w.left, true, say());
  }
  assert.ok(left > 400 && left < 3000, `${left} of 4000 runs left Arun: the mix no longer tests both`);
  assert.ok(presses > 1500, `only ${presses} presses of Back were looked at`);
});
