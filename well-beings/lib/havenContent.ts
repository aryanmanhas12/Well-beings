/**
 * The videos of the Watch room. (The rest of what this file used to hold,
 * the words of each room, is in lib/words/ and lib/homeWords.ts, once per
 * language.)
 *
 * Three rules for anything added here:
 *
 *  1. No toxic positivity. "Everything happens for a reason" and "just think
 *     positive" tell someone in pain that the pain is their fault.
 *  2. Nothing about methods, ever, anywhere. Safe-messaging guidance for
 *     suicide is unambiguous on this (#chatsafe 2.0, Robinson et al. 2023,
 *     PLOS ONE, doi:10.1371/journal.pone.0289494).
 *  3. Every video is a real upload whose ID and title were checked against
 *     YouTube's own listing before it went in. None is embedded until the
 *     person taps it, because an embed is a Google request and this app
 *     otherwise makes none.
 */
import type { Lang } from "./i18n";

export type VideoSource = "youtube" | "instagram";

/** The drawn picture on a featured card. See components/haven/SceneArt.tsx. */
export type SceneKind = "light" | "ripple" | "window" | "circles";

export interface Video {
  source: VideoSource;
  /** YouTube video ID, or an Instagram reel's shortcode. */
  id: string;
  title: string;
  by: string;
  length: string;
  /** When to reach for it. One line, in the app's voice, and only saying
      what could be checked about the video without watching it. */
  when: string;
  /** The same line in Hinglish, and the headline if it has one. The title
      stays as YouTube has it: it is what someone would search for. */
  hinglish: { when: string; headline?: string };
  group: "lift" | "heavy" | "understand" | "room" | "talks" | "maker";
  lang?: "en" | "hi";
  /** Two stops from the dawn palette for the thumbnail. We draw our own
      thumbnails rather than load YouTube's, because loading theirs is a
      Google request before anyone has chosen to watch anything. */
  tint: [string, string];
  /** Set on the few that lead the Watch screen as full scenes. */
  scene?: { kind: SceneKind; headline: string };
}

/**
 * Chosen for someone who is struggling, not for someone browsing.
 *
 * The strongest thread in the research on media and suicide is the
 * Papageno effect: stories of getting through a hard time were associated
 * with a small reduction in suicidal ideation among vulnerable viewers,
 * across six randomised trials (Niederkrotenthaler et al. 2022, Lancet
 * Public Health, doi:10.1016/S2468-2667(21)00274-7). So the list leans on
 * hope, being seen, and connection, never on crisis. None describes a
 * method.
 *
 * Every entry here was checked by ID and title against YouTube's own
 * listing. Talks that tell a survival story in detail were left out: this
 * list was checked by title and source, not watched frame by frame from
 * here, and a survival story is exactly where one minute can carry method
 * detail the rest of it does not. The "when" lines say only what the
 * title and a public description support.
 *
 * Lengths are approximate on purpose.
 */
export const VIDEOS: Video[] = [
  {
    source: "youtube",
    id: "bbz2boNSeL0",
    title: "I See Something",
    by: "Dananjaya Hettiarachchi, 2014 World Champion of Public Speaking",
    length: "Under 10 min",
    when: "The speech that won the 2014 World Championship of Public Speaking. Its title is its message.",
    hinglish: { when: "Woh speech jisne 2014 ki World Championship of Public Speaking jeeti. Title hi iska message hai.", headline: "Kisi ko aap mein kuch dikhta hai" },
    group: "lift",
    tint: ["#FFC857", "#FF7AB0"],
    scene: { kind: "light", headline: "Someone sees something in you" },
  },
  {
    source: "youtube",
    id: "hVCBrkrFrBE",
    title: "Leading with lollipops",
    by: "Drew Dudley, TEDxToronto",
    length: "About 6 min",
    when: "About how nearly all of us have changed someone's life, usually without ever knowing it.",
    hinglish: { when: "Lagbhag hum sabne kisi na kisi ki zindagi badli hai, aur aksar pata bhi nahi chalta.", headline: "Aapne kisi ki zindagi badli hai" },
    group: "lift",
    tint: ["#FF9F80", "#B794FF"],
    scene: { kind: "ripple", headline: "You've changed someone's life" },
  },
  {
    source: "youtube",
    id: "Upm9LnuCBUM",
    title: "Fred Rogers' acceptance speech, 1997",
    by: "Fred Rogers, Daytime Emmys",
    length: "A few minutes",
    when: "He asks a room full of people to spend ten seconds thinking of someone who loved them into being.",
    hinglish: { when: "Woh poore hall se kehte hain ki dus second us insaan ko yaad karo jiske pyaar ne aapko banaya.", headline: "Dus second, un logon ke naam jinhone pyaar diya" },
    group: "lift",
    tint: ["#B794FF", "#FF7AB0"],
    scene: { kind: "window", headline: "Ten seconds for the people who loved you" },
  },
  {
    source: "youtube",
    id: "l-gQLqv9f4o",
    title: "A pep talk from Kid President to you",
    by: "Kid President, SoulPancake",
    length: "A few minutes",
    when: "Short, loud and kind. Made to be played first thing in the morning.",
    hinglish: { when: "Chhota, mazedaar aur pyaara. Subah sabse pehle chalane layak." },
    group: "lift",
    tint: ["#FFD36E", "#62D6A5"],
  },
  {
    source: "youtube",
    id: "XiCrniLQGYc",
    title: "I had a black dog, his name was depression",
    by: "World Health Organization",
    length: "About 4 min",
    when: "When it's hard to explain what this feels like. A drawn story of living with depression and getting it to heel.",
    hinglish: { when: "Jab samjhana mushkil ho ki kaisa lagta hai. Depression ke saath jeene aur use kaabu mein laane ki ek drawing wali kahani." },
    group: "heavy",
    tint: ["#2E1956", "#7A4AA8"],
  },
  {
    source: "youtube",
    id: "Ify95C3_Hs8",
    title: "I had a black dog, his name was depression (Hindi)",
    by: "Hindi version of the WHO film",
    length: "About 4 min",
    when: "वही कहानी, हिन्दी में।",
    hinglish: { when: "Wahi kahani, Hindi mein." },
    group: "heavy",
    lang: "hi",
    tint: ["#3B1D63", "#B794FF"],
  },
  {
    source: "youtube",
    id: "1Evwgu369Jw",
    title: "Brené Brown on empathy",
    by: "RSA Shorts",
    length: "About 3 min",
    when: "A drawn short on what it feels like to be really heard, and why a reply that starts with \"at least\" rarely helps.",
    hinglish: { when: "Drawing wali chhoti film, ki sach mein sune jaane par kaisa lagta hai, aur \"kam se kam\" se shuru hone wala jawab kyun kam hi kaam aata hai." },
    group: "heavy",
    tint: ["#62D6A5", "#3B1D63"],
  },
  {
    source: "youtube",
    id: "n3Xv_g3g-mA",
    title: "Loneliness",
    by: "Kurzgesagt - In a Nutshell",
    length: "About 10 min",
    when: "When you feel cut off. Why loneliness is a signal your body sends, not a verdict about you.",
    hinglish: { when: "Jab sabse kata hua lage. Akelapan body ka ek signal kyun hai, aap par koi faisla nahi." },
    group: "understand",
    tint: ["#1D1142", "#9A6BC6"],
  },
  {
    source: "youtube",
    id: "z-IR48Mb3W0",
    title: "What is depression?",
    by: "Helen M. Farrell, TED-Ed",
    length: "About 4 min",
    when: "When you want to understand what's going on. Depression is an illness, and it's treatable.",
    hinglish: { when: "Jab samajhna ho ki kya chal raha hai. Depression ek bimaari hai, aur iska ilaaj hota hai." },
    group: "understand",
    tint: ["#7A2E7E", "#FF9F80"],
  },
  {
    source: "youtube",
    id: "aKIqn719DGE",
    title: "#DobaraPoocho",
    by: "The Live Love Laugh Foundation",
    length: "A few minutes",
    when: "About asking again when someone says \"I'm fine\". Worth watching, and worth sending to someone.",
    hinglish: { when: "Jab koi kahe \"main theek hoon\", toh dobara poochne ke baare mein. Dekhne layak, aur kisi ko bhejne layak." },
    group: "understand",
    tint: ["#E8677E", "#FFC857"],
  },
  {
    source: "youtube",
    id: "8KkKuTCFvzI",
    title: "What makes a good life?",
    by: "Robert Waldinger, TED",
    length: "About 13 min",
    when: "What a study of people's whole lives found mattered most: the people in them.",
    hinglish: { when: "Logon ki poori zindagi par hui ek study ne kya sabse zaroori paaya: zindagi ke log.", headline: "Achhi zindagi asal mein kisse banti hai" },
    group: "room",
    tint: ["#62D6A5", "#B794FF"],
    scene: { kind: "circles", headline: "What actually makes a good life" },
  },
  {
    source: "youtube",
    id: "UtBsl3j0YRQ",
    title: "Want to be happy? Be grateful",
    by: "David Steindl-Rast, TED",
    length: "About 15 min",
    when: "Slow and gentle. It ends in a quiet few minutes of looking at the world.",
    hinglish: { when: "Dheema aur naram. Aakhir mein kuch shaant minute, bas duniya ko dekhne ke." },
    group: "room",
    tint: ["#FF9F80", "#FFE3A1"],
  },
  {
    source: "youtube",
    id: "fLJsdqxnZb0",
    title: "The happy secret to better work",
    by: "Shawn Achor, TED",
    length: "About 12 min",
    when: "Funny, and it's where the three-good-things habit comes from.",
    hinglish: { when: "Mazedaar hai, aur teen achhi baaton wali aadat yahin se aayi hai." },
    group: "room",
    tint: ["#C4A8FF", "#FF7AB0"],
  },
  /* Four TED talks added in October 2026, at the owner's request for
     "better TED talks". YouTube itself could not be reached from where they
     were checked, so each ID was matched to its title on pages that quote
     the official TED upload by ID: iCvmsMzlF7o ("The power of vulnerability
     | Brené Brown | TED"), qzR62JJCMBQ ("All it takes is 10 mindful minutes
     | Andy Puddicombe | TED"), RcGyVTAoXEU (Kelly McGonigal, "How to make
     stress your friend") and y9Trdafp83U ("There's more to life than being
     happy | Emily Esfahani Smith | TED"). Talks whose ID could not be tied
     to the title that way (Guy Winch, Susan David, Sangu Delle) were left
     out rather than guessed. None is a survival story. */
  {
    source: "youtube",
    id: "iCvmsMzlF7o",
    title: "The power of vulnerability",
    by: "Brené Brown, TEDxHouston",
    length: "About 20 min",
    when: "A researcher on what she found about human connection, and why letting yourself be seen is where it starts.",
    hinglish: { when: "Ek researcher batati hain ki logon ke rishton ke baare mein kya mila, aur khud ko dikhne dena uski shuruaat kyun hai." },
    group: "talks",
    tint: ["#FF7AB0", "#FFC857"],
  },
  {
    source: "youtube",
    id: "qzR62JJCMBQ",
    title: "All it takes is 10 mindful minutes",
    by: "Andy Puddicombe, TED",
    length: "About 10 min",
    when: "A former monk on giving your mind ten minutes a day to do nothing at all. No incense, no special way of sitting.",
    hinglish: { when: "Ek purane monk, din mein dus minute dimaag ko kuch na karne dene par. Na agarbatti, na baithne ka koi khaas tareeka." },
    group: "talks",
    tint: ["#62D6A5", "#FFE3A1"],
  },
  {
    source: "youtube",
    id: "RcGyVTAoXEU",
    title: "How to make stress your friend",
    by: "Kelly McGonigal, TED",
    length: "About 14 min",
    when: "A health psychologist on what the research says about stress, and why reaching out to people is part of handling it.",
    hinglish: { when: "Ek health psychologist batati hain ki stress par research kya kehti hai, aur logon se baat karna use sambhalne ka hissa kyun hai." },
    group: "talks",
    tint: ["#FF9F80", "#B794FF"],
  },
  {
    source: "youtube",
    id: "y9Trdafp83U",
    title: "There's more to life than being happy",
    by: "Emily Esfahani Smith, TED",
    length: "About 12 min",
    when: "Why a sense of meaning carries people further than chasing happiness, and four places to look for it.",
    hinglish: { when: "Khushi ke peeche bhaagne se zyada, zindagi ka matlab kyun aage le jaata hai, aur use dhoondhne ki chaar jagahein." },
    group: "talks",
    tint: ["#B794FF", "#62D6A5"],
  },
];

/**
 * Videos from the person who made Arun, Aryan Manhas, planned for
 * Instagram. Empty until real reels exist; the "From Aryan" shelf appears
 * on its own once this has entries. To add one:
 *
 *   { source: "instagram", id: "<reel shortcode from instagram.com/reel/…>",
 *     title: "…", by: "Aryan Manhas", length: "Under a minute",
 *     when: "…", hinglish: { when: "…" }, group: "maker",
 *     tint: ["#FF7AB0", "#FFC857"] }
 *
 * Instagram embeds follow the same rule as YouTube: nothing loads until the
 * person taps and agrees, and the consent line names Meta. Keep the same
 * standard as the list above: hope and getting through, never methods.
 */
export const MAKER_VIDEOS: Video[] = [];

/** The shelves, in order. Their names are in lib/words/watch.ts. */
export const VIDEO_GROUPS: Video["group"][] = ["lift", "heavy", "understand", "room", "talks", "maker"];

/** When to reach for it, and the headline on its card, in the app's language. */
export function videoWhen(v: Video, lang: Lang): string {
  return lang === "en" ? v.when : v.hinglish.when;
}
export function videoHeadline(v: Video, lang: Lang): string {
  return (lang === "en" ? v.scene?.headline : (v.hinglish.headline ?? v.scene?.headline)) ?? v.title;
}

export function embedUrl(v: Video): string {
  return v.source === "instagram"
    ? `https://www.instagram.com/reel/${encodeURIComponent(v.id)}/embed/`
    : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0`;
}

export function watchUrl(v: Video): string {
  return v.source === "instagram"
    ? `https://www.instagram.com/reel/${encodeURIComponent(v.id)}/`
    : `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`;
}

export function sourceName(v: Video): { app: string; company: string } {
  return v.source === "instagram" ? { app: "Instagram", company: "Meta" } : { app: "YouTube", company: "Google" };
}
