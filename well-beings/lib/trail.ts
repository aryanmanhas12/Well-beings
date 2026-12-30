/**
 * What Back does.
 *
 * Android's Back button, the swipe from the edge that has mostly replaced
 * it, and a browser's back arrow are the same thing to a web page: go back
 * one entry in the history. Arun lives at one address, so it only ever had
 * one entry, and Back closed the whole app: from the safety plan, from the
 * middle of One minute, from the screen with the numbers on it (measured
 * December 2026: every one of the rooms and screens). On a phone that
 * swipes, a thumb that started a card too near the edge did the same.
 *
 * So every step a person takes adds an entry, and Back takes back the last
 * one: it closes what is open over the room, then returns to the room
 * before, at the place it had been read to, and from Home it leaves.
 *
 * Four rules keep that from turning into a maze:
 *   - No room is in the trail twice, and Home is always its first step, so
 *     it is never a long walk back through every tab that was tapped.
 *   - Going to a room closes whatever was open over the old one. "Open my
 *     safety plan", pressed on the urgent screen over One minute, used to
 *     close the urgent screen and open the plan behind the minute.
 *   - A screen closed by its own button takes its entry with it. Left
 *     behind, the next press of Back would do nothing at all.
 *   - Entries are only added after a tap. Chrome skips the ones a page adds
 *     by itself, and it is right to: that is how pages trap people. The one
 *     exception is the sunrise that plays when someone comes back after a
 *     while: nobody tapped, so there Chrome may take Back to mean "leave".
 *
 * TWO LISTS. `rooms` and `layers` are what the person sees, and they change
 * at once. `have` is what the browser holds, and it catches up a moment
 * later (settle), because going back is not instant in a browser and one
 * tap can close two screens and change the room.
 *
 * Nothing here touches the window except the port at the bottom, so
 * scripts/test-trail.mjs can play it against a pretend browser.
 */

/** A room on screen. */
export interface Place {
  room: string;
  view?: string;
  /** New on every arrival, so a room asked for twice still opens afresh. */
  key: number;
}

/** What each history entry carries: enough to open the right room if the
    page itself is gone (someone comes back from a guide, or another site). */
export interface Mark {
  /** One opening of the app. */
  v: string;
  /** How many steps in. */
  i: number;
  /** How many of those are screens open over the room. */
  over: number;
  room: string;
  view?: string;
  y: number;
}

/** The browser's side of it, or the pretend one in the tests. */
export interface Port {
  read(): Mark | null;
  replace(m: Mark): void;
  push(m: Mark): void;
  go(n: number): void;
  /** Once the tap that is being answered has been drawn. */
  later(fn: () => void): void;
  /** After `ms`, unless cancelled. */
  wait(fn: () => void, ms: number): () => void;
  /** The page was loaded here, or reloaded, and not come back to. */
  opened(): boolean;
  id(): string;
  top(): void;
}

interface RoomStep {
  /** Not known yet: a room from before the page was left. Its entry says. */
  room: string | null;
  view?: string;
  /** How far down it had been read, for when it is gone back to. */
  y: number;
}
interface LayerStep {
  undo: () => void;
  /** In the room's place, and not over it: the wellbeing check. */
  instead: boolean;
}

/** Home, as the page is built. One object, so the first render on the phone
    is the same as the one in the file. */
export const FIRST: Place = { room: "here", key: 0 };

/** How long the browser gets to go back before this looks again. */
const LOST_MS = 800;

export function makeTrail(port: Port) {
  let rooms: RoomStep[] = [];
  let layers: LayerStep[] = [];
  /** What each history entry says. The last one is where the browser is.
      "old": a room from before the page was left, not gone back to yet.
      Null: nothing that is any use to the trail as it is now. */
  let have: (Mark | "old" | null)[] = [];
  /** Where a go() of ours is on its way to. */
  let aim: number | null = null;
  let giveUp: (() => void) | null = null;
  let lost = 0;
  let visit = "";
  let live = false;
  /** This page has had the app on screen before: leaving for a guide and
      coming back does not load it again. */
  let before = false;
  let due = false;
  let seq = 0;
  let now: Place = FIRST;
  let onBack: (() => void) | null = null;
  const listeners = new Set<() => void>();

  const last = <T>(list: T[]): T => list[list.length - 1];

  function begin() {
    const m = port.read();
    const back = m && (before || !port.opened()) ? m : null;
    before = true;
    visit = m?.v ?? port.id();
    if (back) {
      /* The rooms before this one are named by their own entries, once Back
         gets to them. */
      rooms = Array.from({ length: back.i - back.over }, () => ({ room: null, y: 0 }) as RoomStep);
      rooms.push({ room: back.room, view: back.view, y: back.y });
      now = { room: back.room, view: back.view, key: ++seq };
    } else {
      rooms = [{ room: FIRST.room, y: 0 }];
      now = FIRST;
    }
    layers = [];
    /* After a reload in a room, none of the entries there are any use, so
       they are walked back over and Home really is the first step. */
    have = Array.from({ length: (m?.i ?? 0) + 1 }, (_, i) => (back && i < rooms.length - 1 ? "old" : null));
    if (back) have[back.i] = back;
  }

  const place = (): Place => {
    if (!visit) begin();
    return now;
  };

  function show(step: RoomStep) {
    now = { room: step.room ?? FIRST.room, view: step.view, key: ++seq };
    /* On the page as it still is, which costs nothing: moved after the new
       room is in, it would have to be laid out twice. */
    if (step.y === 0) port.top();
    listeners.forEach((fn) => fn());
  }

  function changed() {
    if (due || !live) return;
    due = true;
    port.later(() => {
      due = false;
      settle();
    });
  }

  function markFor(i: number): Mark {
    const over = Math.max(0, i - (rooms.length - 1));
    const r = rooms[i - over];
    return { v: visit, i, over, room: r.room ?? FIRST.room, ...(r.view ? { view: r.view } : {}), y: Math.round(r.y) };
  }
  /** Whether entry `i` opens the right step. One open screen is as good as
      another: which one it was is only known here, and a page that comes back
      opens the room without it. Nor does it matter how far down the room was
      when it was written: that is put right when it is the last one, and
      never by walking back to it. */
  function fits(i: number): boolean {
    const h = have[i];
    if (!h || h === "old") return h === "old" && rooms[i]?.room === null;
    const m = markFor(i);
    return h.room === m.room && h.view === m.view && h.over === m.over;
  }

  /** Make the browser's history match what is on screen. */
  function settle() {
    if (!live || aim !== null) return;
    const steps = rooms.length + layers.length;
    const here = have.length - 1;
    let same = 0;
    while (same < steps && same <= here && fits(same)) same++;
    /* The last entry that can stay: the last one that fits, or the one after
       it, written over. */
    const to = Math.min(same, steps - 1);
    try {
      if (here > to) {
        aim = to;
        giveUp = port.wait(() => {
          /* It never came. Look where we really are, and try again, but
             not for ever. */
          aim = null;
          const m = port.read();
          if (m?.v === visit) at(m);
          if (++lost < 3) settle();
        }, LOST_MS);
        port.go(to - here);
        return;
      }
      const m = markFor(here);
      const h = have[here];
      if (!fits(here) || (h as Mark).y !== m.y) {
        port.replace(m);
        have[here] = m;
      }
      for (let i = here + 1; i < steps; i++) {
        const next = markFor(i);
        port.push(next);
        have.push(next);
      }
    } catch {
      /* A browser may refuse (Safari allows a hundred in half a minute).
         Back is then a step out of date until the next tap; nothing else
         depends on it. */
    }
  }

  /** The browser is at this entry now. */
  function at(m: Mark) {
    while (have.length <= m.i) have.push(null);
    have.length = m.i + 1;
    have[m.i] = m;
  }

  /** The browser has moved: Back, Forward, or a go() of ours arriving. */
  function popped(m: Mark | null) {
    /* An entry that is not Arun's: a guide, say. Next draws that page. */
    if (!live || !m) return;
    if (m.v !== visit) {
      closeAll();
      begin();
      listeners.forEach((fn) => fn());
      changed();
      return;
    }
    const here = have.length - 1;

    if (m.i > here && aim === null) {
      at(m);
      if (m.i === here + 1 && !layers.length && !rooms.some((r) => r.room === m.room)) {
        /* Forward, to a room that was gone back from: there it is again. */
        const step: RoomStep = { room: m.room, view: m.view, y: m.y };
        rooms.push(step);
        show(step);
        onBack?.();
      }
      /* Forward to a screen that was closed: it stays closed, and settle
         steps back off its entry. */
      changed();
      return;
    }

    at(m);
    /* Ours is still on its way: this was a press that got in before it. */
    if (aim !== null && m.i > aim) return;
    let presses = (aim ?? here) - m.i;
    aim = null;
    lost = 0;
    giveUp?.();
    giveUp = null;

    let room = false;
    for (; presses > 0; presses--) {
      const layer = layers.pop();
      if (layer) layer.undo();
      else if (rooms.length > 1) {
        rooms.pop();
        room = true;
      }
    }
    if (room) {
      const step = last(rooms);
      if (step.room === null) Object.assign(step, { room: m.room, view: m.view, y: m.y });
      show(step);
      onBack?.();
    }
    changed();
  }

  /** Whatever is open over the room closes, the last opened first. */
  function closeAll() {
    const open = layers;
    layers = [];
    open.reverse().forEach((l) => l.undo());
  }

  /** Go to a room. One that is already in the trail is gone back to, but
      opened afresh, at the top. */
  function enter(room: string, view?: string) {
    place();
    closeAll();
    const found = room === FIRST.room ? 0 : rooms.findIndex((r) => r.room === room);
    const step: RoomStep = { room, view, y: 0 };
    rooms = [...rooms.slice(0, found >= 0 ? found : rooms.length), step];
    show(step);
    changed();
  }

  return {
    /** For useSyncExternalStore: the room on screen. */
    place,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },

    enter,

    /** The chip at the top of a room behind a door: up to the room it is
        kept in, where that was left if it was the way in. */
    up(room: string) {
      place();
      closeAll();
      rooms.pop();
      const step: RoomStep | undefined = last(rooms);
      if (step?.room !== room) return enter(room);
      show(step);
      changed();
    },

    /** The room this page was opened at (?room= in a link): the first step,
        so that Back returns to wherever the link was. */
    land(room: string, view?: string) {
      place();
      rooms = [{ room, view, y: 0 }];
      show(rooms[0]);
      changed();
    },

    /** Something opened over the room, or in its place. Back runs `undo`;
        the returned function is for when it closes any other way. */
    open(undo: () => void, instead = false): () => void {
      place();
      const step: LayerStep = { undo, instead };
      layers.push(step);
      changed();
      return () => {
        if (!layers.includes(step)) return;
        layers = layers.filter((l) => l !== step);
        changed();
      };
    },

    /** How far down the page is, noted at each tap, before the tap changes
        it. Not while something else stands in the room's place. */
    note(y: number) {
      if (visit && !layers.some((l) => l.instead)) last(rooms).y = y;
    },
    /** How far down the room on screen had been read. */
    y: () => (visit ? last(rooms).y : 0),
    settle,
    popped,

    /** From when the app is on screen until it is not. */
    start(back?: () => void) {
      place();
      live = true;
      onBack = back ?? null;
      changed();
    },
    stop() {
      live = false;
      onBack = null;
      giveUp?.();
      giveUp = null;
      aim = null;
      lost = 0;
      /* Not at once: in development React takes every effect off and puts it
         straight back, and the room has to survive that. */
      port.later(() => {
        if (live) return;
        visit = "";
        rooms = [];
        layers = [];
        have = [];
        now = FIRST;
      });
    },

    /** For the tests. */
    steps: () => ({ rooms: rooms.map((r) => r.room), layers: layers.length, have: have.length, waiting: due || aim !== null }),
  };
}

/* ── the browser ─────────────────────────────────────────────────────── */

const isMark = (m: unknown): m is Mark => {
  const x = m as Mark | null;
  return !!x && typeof x.v === "string" && typeof x.room === "string" && Number.isInteger(x.i) && Number.isInteger(x.over) && x.over >= 0 && x.i >= x.over;
};
const markIn = (state: unknown): Mark | null => {
  const m = (state as { arun?: unknown } | null)?.arun;
  return isMark(m) ? m : null;
};

/* Next keeps its own notes in the same place, and needs them there to know
   the entry is its own; without them it reloads the page on Back. */
const withNext = (m: Mark) => ({ ...(window.history.state as object | null), arun: m });

export const trail = makeTrail({
  read: () => markIn(window.history.state),
  replace: (m) => window.history.replaceState(withNext(m), ""),
  push: (m) => window.history.pushState(withNext(m), ""),
  go: (n) => window.history.go(n),
  later: (fn) => void setTimeout(fn, 0),
  wait: (fn, ms) => {
    const t = setTimeout(fn, ms);
    return () => clearTimeout(t);
  },
  /* A reload counts as opening Arun (lib/intro.ts), so it starts on Home, as
     it always has. Coming back does not: not from a guide, where the page
     was never reloaded, and not from another site, where it was. */
  opened: () => {
    const nav = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
    return !nav || (nav.type !== "back_forward" && new URL(nav.name).pathname === window.location.pathname);
  },
  id: () => Date.now().toString(36),
  top: () => window.scrollTo({ top: 0 }),
});

/** Listen to the browser for as long as the app is on screen. */
export function followBack(onBack: () => void): () => void {
  const onPop = (e: PopStateEvent) => trail.popped(markIn(e.state));
  const onClick = (e: MouseEvent) => {
    trail.note(window.scrollY);
    /* Off to a guide: what is written in this entry has to be right before
       the page is gone, for the way back. */
    if ((e.target as Element | null)?.closest?.("a[href]")) trail.settle();
  };
  trail.start(onBack);
  window.addEventListener("popstate", onPop);
  document.addEventListener("click", onClick, true);
  /* Rooms come and go inside one page, so the browser cannot know where a
     room was read to: it is put back by HavenShell instead. */
  window.history.scrollRestoration = "manual";
  return () => {
    window.removeEventListener("popstate", onPop);
    document.removeEventListener("click", onClick, true);
    /* A new entry takes this from the one before it, and the guides leave
       scrolling to the browser. */
    window.history.scrollRestoration = "auto";
    trail.stop();
  };
}
