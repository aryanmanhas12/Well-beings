import type { OohMood } from "./ooh.mjs";
import type { CareLevel } from "./care";
import type { Lang } from "./i18n";

/**
 * What Ooh says, page by page.
 *
 * Ooh narrates like the guide in a game: the first time someone reaches a
 * page, a few short lines that say what the page is for and what to do
 * first; after that, one line, so a person coming back every day is not
 * made to sit through the tour again.
 *
 * The rules every line keeps, checked by scripts/test-ooh.mjs:
 *   - Short enough for a phone bubble (120 characters).
 *   - No em dashes, like the rest of the copy.
 *   - Nothing that says or implies someone is watching, waiting, or will
 *     come. The app has no staff. On a heavy day Ooh points at people who
 *     can actually answer: the lines, the plan, someone they choose.
 *   - On the heavy, thoughts and urgent levels, only the gentle moods (care,
 *     calm, listen). A character grinning or going "ooh!" at someone who
 *     just said they are not safe would be worse than no character at all.
 *   - Nothing about a helpline being open "any hour": some of the lines a
 *     region lists keep hours, and those stand beside the number.
 *
 * Every room's line is written twice, in English and in Hinglish, side by
 * side as t("…", "…") so that nobody changes one and forgets the other.
 * Hinglish is what someone reading Hindi gets too. The guides and the other
 * site pages are in English, and so is what Ooh says about them.
 */

export interface OohLine {
  mood: OohMood;
  text: string;
}

/** A room Ooh can take someone to. */
export type OohRoom = "here" | "watch" | "me" | "hope" | "plan" | "reach";

/**
 * What Ooh says about one part of a page. As someone scrolls, the narrator
 * bar describes whichever part they are reading: the element `at` (a CSS
 * selector; `nth` picks one of several, -1 the last). `go` offers a way to
 * another room, which is how Ooh walks someone round the whole place:
 * Home to Me, Me to Talk, Talk back to a good thing; and from the rooms
 * behind a door, Watch to the hope box, Hope to the plan, the plan to Talk.
 */
export interface OohBeat {
  id: string;
  at: string;
  nth?: number;
  mood: OohMood;
  text: string;
  go?: { room: OohRoom; view?: string; label: string };
  /** The page's last thing: it never reaches the upper part of the screen,
      so it counts as arrived as soon as any of it shows. */
  edge?: boolean;
}

export interface OohScript {
  /** Stable id, remembered once the full version has been seen. */
  id: string;
  lines: OohLine[];
  /** What Ooh says on every later visit. */
  short: OohLine;
  /** Start tucked in the corner instead of speaking in the page. For heavy
      days and worse: the safety plan and the numbers come first on those
      screens, and nothing may push them further down. */
  quiet?: boolean;
  /** What Ooh says about each part of the page as it scrolls past. Never
      on a quiet script. */
  beats?: OohBeat[];
  /** On site pages: also narrate each heading (see pageHeadingLine). */
  headings?: boolean;
}

export type OohScene =
  | { kind: "here"; level: CareLevel | null; returning: boolean; hour: number | null }
  | { kind: "watch" }
  | { kind: "me" }
  | { kind: "hope" }
  | { kind: "plan"; written: boolean }
  | { kind: "reach" }
  | { kind: "results" }
  | { kind: "page"; path: string };

export const GENTLE_MOODS: OohMood[] = ["care", "calm", "listen"];

const l = (mood: OohMood, text: string): OohLine => ({ mood, text });
const b = (id: string, at: string, mood: OohMood, text: string, go?: OohBeat["go"], nth?: number): OohBeat => ({
  id,
  at,
  mood,
  text,
  ...(go ? { go } : {}),
  ...(nth !== undefined ? { nth } : {}),
  ...(at === APP_BOTTOM || at === SITE_BOTTOM ? { edge: true } : {}),
});

/* The bottom of every room in the safe place is its footer. */
const APP_BOTTOM = ".app-foot-tabbed";
const SITE_BOTTOM = ".site-foot";

/** Picks the English line or the Hinglish one. */
type Say = (en: string, hinglish: string) => string;

/* Home, top to bottom (components/haven/HereTab.tsx). */
const hereBeats = (t: Say): OohBeat[] => [
  b("checkin", ".checkin-q", "listen", t("Two taps, that's all. Pick the sun that's closest. There's no wrong answer.", "Bas do tap. Jo suraj sabse kareeb lage, use chuno. Koi jawab galat nahi.")),
  b("keep", "#keep-title", "care", t("You saved this for a day like today. Read it slowly.", "Yeh aapne aise hi din ke liye rakha tha. Aaram se padho.")),
  b("follow", "#follow-title", "listen", t("Did it happen? “Not yet” is a real answer here.", "Kya woh hua? “Abhi nahi” bhi yahan poora jawab hai.")),
  b("tension", "#tension-title", "think", t("Pick what the tension is about. Three cards, one small move, no typing.", "Tension kis baat ki hai, woh chuno. Teen card, ek chhota kadam, koi typing nahi.")),
  b("reel", "#reel-title", "ooh", t("Ooh, today's five! Five cards, about a minute, and then they stop.", "Ooh, aaj ke paanch! Paanch card, kareeb ek minute, phir bas.")),
  b("doors", "#doors-title", "calm", t("Or breathe, watch something kind, say the heavy thing, or play a silly game.", "Ya saans lo, kuch achha dekho, bhaari baat keh do, ya ek mazedaar game khelo.")),
  b("install", "#install-title", "happy", t("Keep me on your home screen? Then I'm one tap away.", "Home screen par rakh lo? Phir main bas ek tap door hoon.")),
  b("next", APP_BOTTOM, "hello", t("That's Home. Everything you keep lives in Me.", "Yeh tha Home. Jo kuch aap rakho, woh “Mera” mein rehta hai."), { room: "me", label: t("Go to Me", "Mera par jao") }),
];

function here(s: Extract<OohScene, { kind: "here" }>, t: Say): OohScript {
  switch (s.level) {
    case "urgent":
      return {
        id: "here-urgent",
        quiet: true,
        lines: [
          l("care", t("Thank you for telling me. Please call one of the numbers at the top now.", "Batane ke liye shukriya. Please abhi upar diye kisi number par call karo.")),
          l("calm", t("Real people answer those lines. Your safety plan is right there too.", "Wahan asli log baat karte hain. Aapka safety plan bhi wahin hai.")),
        ],
        short: l("care", t("Please call one of the numbers at the top. Real people answer them.", "Please upar diye kisi number par call karo. Wahan asli log baat karte hain.")),
      };
    case "thoughts":
      return {
        id: "here-thoughts",
        quiet: true,
        lines: [
          l("care", t("Thank you for telling me. That took courage.", "Batane ke liye shukriya. Isme himmat lagti hai.")),
          l("calm", t("Your safety plan and the helplines are at the top. Real people answer those lines.", "Aapka safety plan aur helplines upar hain. Un lines par asli log baat karte hain.")),
        ],
        short: l("care", t("Your safety plan and the helplines are at the top, whenever you need them.", "Aapka safety plan aur helplines upar hain, jab bhi zaroorat ho.")),
      };
    case "heavy":
      return {
        id: "here-heavy",
        quiet: true,
        lines: [
          l("care", t("That's a lot to carry. You don't have to carry it alone.", "Yeh bahut bojh hai. Ise akele uthana zaroori nahi.")),
          l("listen", t("Telling someone can help. There's a button on this page that makes it easier.", "Kisi ko batane se madad mil sakti hai. Isi page par ek button hai jo ise aasan karta hai.")),
        ],
        short: l("care", t("Heavy days are real days. Telling someone can help.", "Bhaari din bhi asli din hain. Kisi ko batane se madad mil sakti hai.")),
      };
    case "low":
      return {
        id: "here-low",
        beats: hereBeats(t),
        lines: [
          l("care", t("Thanks for telling me. Low days count too.", "Batane ke liye shukriya. Low din bhi gine jaate hain.")),
          l("calm", t("Pick what the tension is about. One minute, and no typing.", "Tension kis baat ki hai, woh chuno. Ek minute, koi typing nahi.")),
        ],
        short: l("calm", t("One tension, one minute. Or today's five, if that's easier.", "Ek tension, ek minute. Ya aaj ke paanch, agar woh aasan lage.")),
      };
    case "steady":
      return {
        id: "here-steady",
        beats: hereBeats(t),
        lines: [
          l("happy", t("Lovely. If something is still nagging, give it one minute.", "Bahut badhiya. Agar kuch phir bhi khatak raha ho, use ek minute do.")),
          l("ooh", t("Ooh, and today's five are ready. Five cards, then they stop.", "Ooh, aur aaj ke paanch taiyaar hain. Paanch card, phir bas.")),
        ],
        short: l("happy", t("One tension, one minute. The sky lifts a little each time.", "Ek tension, ek minute. Har baar aasmaan thoda khulta hai.")),
      };
    default: {
      const late = s.hour !== null && (s.hour >= 22 || s.hour < 5);
      if (s.returning)
        return {
          id: "here-back",
          beats: hereBeats(t),
          lines: [l("care", t("You came back. I'm really glad.", "Aapka wapas aana bahut achha laga.")), l("hello", t("How is it now? Tap the sun that's closest.", "Ab kaisa lag raha hai? Jo suraj sabse kareeb lage, use tap karo."))],
          short: l("hello", t("Welcome back. Tap the sun that's closest, whenever you're ready.", "Phir se swagat hai. Jab mann ho, sabse kareeb wala suraj tap karo.")),
        };
      return {
        id: "here-new",
        beats: hereBeats(t),
        lines: [
          l("hello", t("Ooh, hello! I'm Ooh. I'll show you around this quiet place.", "Ooh, namaste! Main Ooh hoon. Chalo, yeh shaant jagah dekhte hain.")),
          l("ooh", t("Nothing here is a test. There are no wrong answers.", "Yahan kuch bhi test nahi hai. Koi jawab galat nahi hota.")),
          l("happy", t("Start with the sun that's closest to how you feel. Two taps, that's all.", "Us suraj se shuru karo jo aapke mann ke sabse kareeb ho. Bas do tap.")),
          l("listen", t("Soft piano plays while you're here, with birds by morning and waves by night. The speaker turns it off.", "Yahan halka piano chalta hai, subah chidiyon ke saath, raat ko lehron ke saath. Speaker se band hota hai.")),
        ],
        short: late
          ? l("sleepy", t("It's late. Be gentle with yourself tonight.", "Raat ho gayi hai. Aaj khud ke saath narmi rakho."))
          : l("hello", t("Hello again. Tap the sun that's closest, or just look around.", "Phir se hello. Sabse kareeb wala suraj tap karo, ya bas ghoom lo.")),
      };
    }
  }
}

export function oohScript(s: OohScene, lang: Lang = "en"): OohScript {
  const t: Say = (en, hinglish) => (lang === "en" ? en : hinglish);
  switch (s.kind) {
    case "here":
      return here(s, t);
    case "watch":
      return {
        id: "watch",
        beats: [
          b("deck", ".deck", "ooh", t("Swipe the big cards. Each one is someone who found a way through.", "Bade card swipe karo. Har ek mein koi hai jisne raasta nikaala.")),
          b("lift", "#shelf-lift", "happy", t("These all say one thing: you matter more than you know.", "Yeh sab ek hi baat kehte hain: aap andaaze se kahin zyada zaroori ho.")),
          b("heavy", "#shelf-heavy", "care", t("For heavy days. Gentle ones, with no pressure to feel better.", "Bhaari dinon ke liye. Naram wale, behtar lagne ka koi dabaav nahi.")),
          b("understand", "#shelf-understand", "think", t("These explain what's going on in a mind. Knowing helps.", "Yeh samjhaate hain ki mann mein kya chalta hai. Jaanne se madad milti hai.")),
          b("room", "#shelf-room", "ooh", t("For days with a bit of room. Big ideas about a good life.", "Thodi fursat wale dinon ke liye. Achhi zindagi par bade khayal.")),
          b("talks", "#shelf-talks", "think", t("Some of the best TED talks on minds and meaning. Pick one with a cup of tea.", "Mann aur zindagi ke matlab par kuch behtareen TED talks. Chai ke saath ek chuno.")),
          b("maker", "#shelf-maker", "hello", t("Videos from Aryan, who made me!", "Aryan ke videos, jisne mujhe banaya!")),
          b("why", "#why-watch", "think", t("Why stories? Hearing how someone got through can make it feel possible.", "Kahaniyan kyun? Kisi ne kaise raasta nikaala, yeh sunkar lagta hai ki ho sakta hai.")),
          b("breathe", "#watch-breathe", "calm", t("Breathe with the sun. In for four, out for six.", "Suraj ke saath saans lo. Chaar tak andar, chhe tak bahar.")),
          b("ground", "#watch-ground", "listen", t("Five things you can see. It brings you back into the room.", "Paanch cheezein jo dikh rahi hain. Yeh aapko wapas kamre mein le aata hai.")),
          b("play", "#watch-play", "happy", t("Ooh, a game! Dogs and cats, pies and snowballs, a whole army of friends, and everyone makes up in the end.", "Ooh, ek game! Kutte aur billiyan, pie aur barf ke gole, doston ki poori toli, aur aakhir mein sab dost.")),
          b("next", APP_BOTTOM, "happy", t("Did something help? Keep it in your hope box for next time.", "Kuch achha laga? Agli baar ke liye apne hope box mein rakh lo."), { room: "hope", view: "box", label: t("Open my hope box", "Mera hope box kholo") }),
        ],
        lines: [
          l("ooh", t("Ooh, stories! Each one is someone who found a way through.", "Ooh, kahaniyan! Har ek mein koi hai jisne raasta nikaala.")),
          l("happy", t("Tap a card to watch. It asks before anything loads.", "Dekhne ke liye card tap karo. Kuch bhi khulne se pehle yeh poochta hai.")),
          l("calm", t("Can't watch right now? Breathing and grounding are further down.", "Abhi video nahi dekhna? Saans aur grounding neeche hain.")),
        ],
        short: l("ooh", t("Pick whichever story feels right today.", "Jo kahani aaj theek lage, wahi chuno.")),
      };
    case "me":
      return {
        id: "me",
        beats: [
          b("hard", "#me-hard", "care", t("For a hard moment: your plan, your hope box and a note from you.", "Mushkil waqt ke liye: aapka plan, aapka hope box aur aapka apna note.")),
          b("grow", "#me-grow", "happy", t("For steadier days. Small things that add up.", "Thode aasan dinon ke liye. Chhoti cheezein jo milkar badi ho jaati hain.")),
          b("notice", "#notice-title", "think", t("What your minutes show. Made only from your own taps.", "Aapke minute kya dikhate hain. Sirf aapke apne taps se bana.")),
          b("pattern", "#pattern-title", "listen", t("Here's how your days have looked. Just noticing, no judging.", "Aapke din kaise dikhe, yeh yahan hai. Bas dekhna, koi faisla nahi.")),
          b("words", "#me-words", "listen", t("Today's line. A new one arrives every morning.", "Aaj ki line. Har subah ek nayi aati hai.")),
          b("next", APP_BOTTOM, "listen", t("Want someone to talk to? Talk has free lines and words you can borrow.", "Kisi se baat karni hai? “Baat karo” mein free helplines hain, aur kehne ke liye shabd bhi."), { room: "reach", label: t("Go to Talk", "Baat karo par jao") }),
        ],
        lines: [l("hello", t("This is Me. Everything you keep lives here.", "Yeh “Mera” hai. Jo kuch aap rakho, yahin rehta hai.")), l("calm", t("Your safety plan is the first row. It works with no signal.", "Aapka safety plan pehli row mein hai. Bina network ke bhi khulta hai."))],
        short: l("hello", t("Everything you keep lives here. Your plan is the first row.", "Jo kuch aap rakho, yahin rehta hai. Plan pehli row mein hai.")),
      };
    case "hope":
      return {
        id: "hope",
        beats: [
          b("hero", "#hope-title", "happy", t("This is where your hope lives. Yours, and nobody else's.", "Aapki ummeed yahan rehti hai. Aapki, aur kisi ki nahi.")),
          b("rooms", "#hope-sections", "ooh", t("Four little rooms: a path, good things, a hope box and a note.", "Chaar chhote kamre: ek path, achhi baatein, ek hope box aur ek note.")),
          b("path", "#path-title", "think", t("Small enough to actually happen. “Call my cousin” is perfect.", "Itna chhota ki sach mein ho jaaye. “Cousin ko call” ekdum sahi hai.")),
          b("three", "#three-title", "ooh", t("Ooh, good things! One is plenty on a hard day.", "Ooh, achhi baatein! Mushkil din mein ek bhi bahut hai.")),
          b("jar", "#jar-title", "happy", t("Look at all these good things. They're yours to keep.", "Dekho, kitni achhi baatein. Yeh sab aapki hain.")),
          b("box", "#box-title", "happy", t("Your hope box. A hard day can open it.", "Aapka hope box. Mushkil din ke liye hi hai.")),
          b("people", "#hope-people-title", "listen", t("The people who matter. Even one name counts.", "Log jo zaroori hain. Ek naam bhi bahut hai.")),
          b("ahead", "#hope-ahead-title", "ooh", t("Things to look forward to. Small ones are the best ones.", "Jinka intezaar hai. Chhoti wali sabse achhi hoti hain.")),
          b("moments", "#hope-moments-title", "happy", t("Good moments, kept like photos in a drawer.", "Achhe pal, jaise daraaz mein rakhi photos.")),
          b("through", "#hope-through-title", "care", t("Hard times you got through. Proof you can do hard things.", "Mushkil waqt jo nikal gaya. Saboot ki mushkil cheezein bhi ho jaati hain.")),
          b("sounds", "#hope-sounds-title", "ooh", t("Songs that help. Ooh, I love this part.", "Gaane jo achhe lagte hain. Ooh, yeh hissa mera favourite hai.")),
          b("photos", "#photos-title", "happy", t("Photos that help. They stay on this phone.", "Photos jo sahara dein. Yeh isi phone par rehti hain.")),
          b("letter", "#letter-title", "listen", t("A note from a calmer you to a heavier day. It shows up when it's needed.", "Shaant din ka ek note, bhaari din ke naam. Zaroorat par khud saamne aata hai.")),
          b("next", APP_BOTTOM, "think", t("Hope and a plan go well together. Shall we write yours?", "Ummeed aur plan saath mein achhe lagte hain. Aapka likhein?"), { room: "plan", label: t("Go to my plan", "Mera plan kholo") }),
        ],
        lines: [
          l("happy", t("This is where your hope lives.", "Aapki ummeed yahan rehti hai.")),
          l("ooh", t("Keep good things, people and songs here. Each good thing lights a ray this week.", "Achhi baatein, log aur gaane yahan rakho. Har achhi baat is hafte ek kiran roshan karti hai.")),
        ],
        short: l("happy", t("What's one good thing from today?", "Aaj ki ek achhi baat kya hai?")),
      };
    case "plan": {
      const beats = [
        b("daily-none", "#daily-none", "think", t("Your daily plan grows from a quick wellbeing check.", "Aapka daily plan ek quick wellbeing check se banta hai.")),
        b("intro", "#plan-intro", "calm", t("Your safety plan. Write it on a calmer day, keep it for a harder one.", "Aapka safety plan. Shaant din par likho, mushkil din ke liye rakho.")),
        b("warning", "#plan-warningSigns", "think", t("What tells you a hard time is coming? Noticing early helps.", "Kya batata hai ki mushkil waqt aa raha hai? Jaldi pehchaanna madad karta hai.")),
        b("coping", "#plan-coping", "calm", t("Things you can do on your own that help, even a little.", "Khud se karne ki cheezein jo madad karein, thodi si hi sahi.")),
        b("distract", "#plan-distractions", "happy", t("Places and people that take your mind somewhere else.", "Jagahein aur log jo mann ko kahin aur le jaayein.")),
        b("safer", "#plan-safer", "care", t("Making things a bit safer for now. Only what feels doable.", "Abhi ke liye cheezon ko thoda safe banana. Bas utna jitna ho sake.")),
        b("reason", "#plan-reason", "happy", t("What's most worth staying for. This one matters most.", "Jiske liye rukna sabse zaroori hai. Yeh sabse khaas hai.")),
        b("reason-card", "#plan-reason-shown", "happy", t("Most worth staying for. Read it slowly.", "Yeh aapki sabse khaas wajah hai. Aaram se padho.")),
        b("use", "#use-title", "calm", t("One step at a time. Every number here is one tap.", "Ek-ek kadam. Yahan har number bas ek tap hai.")),
        b("lines", "#lines-title", "care", t("If it's still too much, these lines are free and a real person answers.", "Agar phir bhi bahut zyada lage, yeh lines free hain aur wahan asli log baat karte hain.")),
        b("next", APP_BOTTOM, "listen", t("People belong in a plan too. Talk has words you can borrow.", "Plan mein log bhi hone chahiye. “Baat karo” mein kehne ke liye shabd bhi hain."), { room: "reach", label: t("Go to Talk", "Baat karo par jao") }),
      ];
      const ready = l("happy", t("Your plan is ready. Every number in it is one tap.", "Aapka plan taiyaar hai. Har number bas ek tap hai."));
      return s.written
        ? { id: "plan-ready", beats, lines: [ready], short: ready }
        : {
            id: "plan",
            beats,
            lines: [
              l("think", t("A plan written on a calmer day helps on a harder one.", "Shaant din par likha plan mushkil din mein kaam aata hai.")),
              l("calm", t("A few lines is enough. You can change it any time.", "Kuch lines hi kaafi hain. Jab chaho badlo.")),
            ],
            short: l("think", t("Five minutes, a few lines. Future you will be glad.", "Paanch minute, kuch lines. Baad mein achha lagega.")),
          };
    }
    case "reach":
      return {
        id: "reach",
        beats: [
          b("lines", "#lines-title", "care", t("Free, and real people answer. Calling is a brave thing to do.", "Free, aur wahan asli log baat karte hain. Call karna himmat ka kaam hai.")),
          b("ronak", "#ronak-title", "ooh", t("Ooh, Ronak! I live there too. It's a closer look at how you've been.", "Ooh, Ronak! Mera wahan bhi ghar hai. Wahan aapke dinon ko thoda kareeb se dekhte hain.")),
          b("msg", "#msg-title", "listen", t("Not sure what to say? Borrow one of these and send it.", "Kya kahein, samajh nahi aa raha? Inme se ek lo aur bhej do.")),
          b("care", "#care-title", "think", t("Your care team. Someone you trust, and you choose what they see.", "Aapki care team. Jin par bharosa ho, aur unhe kya dikhe, yeh aap chuno.")),
          b("next", APP_BOTTOM, "happy", t("After reaching out, keep one good thing from today?", "Baat karne ke baad, aaj ki ek achhi baat rakh lein?"), { room: "hope", view: "good", label: t("Keep a good thing", "Ek achhi baat rakho") }),
        ],
        lines: [
          l("listen", t("Reaching out is brave, and it's allowed.", "Kisi se baat karna himmat hai, aur bilkul theek hai.")),
          l("happy", t("These lines are free, and real people answer. There are words you can borrow, too.", "Yeh lines free hain, aur wahan asli log hain. Kehne ke liye shabd bhi yahan hain.")),
        ],
        short: l("listen", t("Who could you send a message to today?", "Aaj kisko message bheja ja sakta hai?")),
      };
    case "results":
      return {
        id: "results",
        lines: [l("ooh", t("Ooh, here's your snapshot.", "Ooh, yeh raha aapka snapshot.")), l("think", t("Start with just one change. The easiest one counts.", "Bas ek badlaav se shuru karo. Sabse aasan wala bhi gina jaata hai."))],
        short: l("think", t("Start with just one change. The easiest one counts.", "Bas ek badlaav se shuru karo. Sabse aasan wala bhi gina jaata hai.")),
      };
    case "page":
      return page(s.path);
  }
}

function page(path: string): OohScript {
  const one = (id: string, line: OohLine, beats: OohBeat[] = []): OohScript => ({ id, lines: [line], short: line, beats, headings: true });
  if (path === "/guides/")
    return one("p-guides", l("think", "Short guides on sleep, movement, food and stress. Pick one that fits today."), [
      b("next", SITE_BOTTOM, "hello", "Want to try one of these tomorrow? Your plan can hold it.", { room: "plan", view: "daily", label: "Go to my plan" }),
    ]);
  if (path.startsWith("/guides/"))
    return one("p-guide", l("ooh", "Ooh, a good one. The studies are named at the bottom if you're curious."), [
      b("next", SITE_BOTTOM, "hello", "Ready to try it? Let's put it in your plan.", { room: "plan", view: "daily", label: "Go to my plan" }),
    ]);
  if (path === "/resources/")
    return one("p-resources", l("care", "Every line here is free. If today is hard, calling one is a good idea."), [
      b("next", SITE_BOTTOM, "listen", "Want words for messaging someone? Talk has some.", { room: "reach", label: "Go to Talk" }),
    ]);
  if (path === "/about/")
    return one("p-about", l("hello", "Here's what Arun is, and what it isn't."), [
      b("next", SITE_BOTTOM, "happy", "Come and see the quiet place?", { room: "here", label: "Go to Home" }),
    ]);
  if (path === "/privacy/")
    return one("p-privacy", l("calm", "What you write stays on this phone. This page shows exactly where."), [
      b("next", SITE_BOTTOM, "hello", "Back to the quiet place?", { room: "here", label: "Go to Home" }),
    ]);
  if (path === "/terms/")
    return one("p-terms", l("think", "The small print, kept short."), [
      b("next", SITE_BOTTOM, "hello", "That's all of it. Short, as promised.", { room: "here", label: "Back to Home" }),
    ]);
  return { id: "p-404", lines: [l("ooh", "Ooh, this page wandered off. The links below know the way home.")], short: l("ooh", "Ooh, this page wandered off. The links below know the way home.") };
}

/* What Ooh says about a heading on a site page, found by what the heading
   is about. Checked in order; the first match wins. */
const HEADING_LINES: [RegExp, OohMood, string][] = [
  [/not safe|alert|crisis/i, "care", "Nobody is alerted. If you're in danger, call a line or your local emergency number yourself."],
  [/professional|\bgp\b|doctor|right call/i, "care", "Talking to a professional is a strong step, not a last resort."],
  [/helpline|directories|worldwide/i, "care", "Every line here is free. Save one number, just in case."],
  [/evidence|research|stud/i, "think", "This part is what the studies found. The honest version."],
  [/first|change/i, "happy", "Pick one change from here, not all of them."],
  [/enough|how much/i, "think", "How much is enough? Often less than you'd think."],
  [/caffeine|coffee|chai|tea\b/i, "think", "Caffeine lasts longer than it feels. When you have it matters most."],
  [/alcohol/i, "care", "Alcohol can help you drift off, then break up the second half of the night."],
  [/falling asleep/i, "sleepy", "Can't drop off? A few gentle things to try tonight."],
  [/sleep/i, "sleepy", "Sleep. The thing everything else leans on."],
  [/related/i, "ooh", "Ooh, more guides, if you're curious."],

  [/never sent|leave the device|leaves/i, "calm", "Your words stay on this phone. This part explains how."],
  [/delet/i, "think", "One tap deletes everything, whenever you want."],
  [/care team|sharing/i, "listen", "Sharing is always your choice, shown in full first."],
  [/video/i, "ooh", "Videos load only when you say yes."],
  [/\bstored\b|\bwhere\b/i, "calm", "Every key is listed. Nothing hidden."],
  [/question/i, "think", "Questions people ask. Maybe yours is here."],
  [/who made/i, "hello", "Made by Aryan, with a lot of care."],
  [/ronak/i, "ooh", "Ooh, Ronak! My other home."],
  [/careful|words/i, "think", "Words like “encrypted” mean something. This page uses them carefully."],
  [/not healthcare|is not|isn'?t/i, "think", "What this isn't matters too. Honest limits."],
  [/move|activity|exercise|walk/i, "happy", "Moving a little counts. A walk is plenty."],
  [/food|eat|drink|caffeine|meal/i, "ooh", "Food and drink, for energy, not rules."],
  [/stress|recover|rest/i, "calm", "Rest is part of the work, not a reward for it."],
  [/habit/i, "think", "Small habits, and a missed day doesn't reset anything."],
  [/student|exam/i, "listen", "Exams are one season, not the whole of you."],
];
const FALLBACKS: [OohMood, (h: string) => string][] = [
  ["listen", (h) => `Next up: ${h}.`],
  ["think", (h) => `This bit is about ${h.toLowerCase()}.`],
  ["ooh", (h) => `Ooh, ${h.toLowerCase()}. Take your time here.`],
];

/** Ooh's line for the `index`th heading of a site page, from its text. */
export function pageHeadingLine(heading: string, index: number): OohLine {
  const h = heading.replace(/\s+/g, " ").trim().replace(/[.:]+$/, "");
  for (const [re, mood, text] of HEADING_LINES) if (re.test(h)) return { mood, text };
  const short = h.length > 60 ? `${h.slice(0, 57).replace(/\s+\S*$/, "")}…` : h;
  const [mood, make] = FALLBACKS[index % FALLBACKS.length];
  return { mood, text: make(short) };
}

/** Every script the app can show, for the tests. */
export function allScripts(lang: Lang = "en"): OohScript[] {
  const levels: (CareLevel | null)[] = [null, "steady", "low", "heavy", "thoughts", "urgent"];
  const out: OohScript[] = [];
  for (const level of levels) for (const returning of [false, true]) out.push(oohScript({ kind: "here", level, returning, hour: 23 }, lang), oohScript({ kind: "here", level, returning, hour: 10 }, lang));
  out.push(
    oohScript({ kind: "watch" }, lang),
    oohScript({ kind: "me" }, lang),
    oohScript({ kind: "hope" }, lang),
    oohScript({ kind: "plan", written: false }, lang),
    oohScript({ kind: "plan", written: true }, lang),
    oohScript({ kind: "reach" }, lang),
    oohScript({ kind: "results" }, lang),
  );
  for (const p of ["/guides/", "/guides/sleep/", "/resources/", "/about/", "/privacy/", "/terms/", "/nope/"]) out.push(oohScript({ kind: "page", path: p }, lang));
  return out;
}
