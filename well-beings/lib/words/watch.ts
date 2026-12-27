/**
 * The words of the Watch room. They load with the room, not before it.
 *
 * The videos themselves, with a line in each language on when to reach for
 * one, are in lib/havenContent.ts.
 */
import type { Video } from "../havenContent";
import type { Words } from "./core";

export interface WatchWords {
  room: string;
  lede: string;
  deck: string;
  place: (n: number, of: number) => string;
  watch: string;
  watchThis: (title: string) => string;
  swipe: string;
  shelves: Record<Video["group"], string>;
  whyStories: string;
  cant: string;

  breathe: string;
  breatheLede: string;
  ground: string;
  groundLede: string;
  /** Five things to see down to one to taste: what to look for, and a hint. */
  senses: [string, string][];
  start: string;
  next: string;
  done: string;
  stop: string;
  here: string;
  again: string;

  /** The game keeps its own name. */
  gameLede: string;
  gamePlay: string;
  gameNote: string;
}

export const WATCH: Words<WatchWords> = {
  en: {
    room: "Watch",
    lede: "Talks and stories for hard days. Nothing plays until you say so.",
    deck: "Start here",
    place: (n, of) => (n === 1 ? "Start here" : `${n} of ${of}`),
    watch: "Watch",
    watchThis: (title) => `Watch: ${title}`,
    swipe: "Swipe for more",
    shelves: {
      lift: "You matter more than you know",
      heavy: "For when it's heavy",
      understand: "Making sense of it",
      room: "When there's a bit of room",
      talks: "TED talks worth the time",
      maker: "From Aryan",
    },
    whyStories: "Why stories",
    cant: "Can't watch right now?",

    breathe: "Breathe with the sun",
    breatheLede: "In as it grows, out slowly as it settles. One minute.",
    ground: "Come back to the room",
    groundLede: "When your head is loud, your senses can bring you back to where you are. Take each one slowly.",
    senses: [
      ["Find five things you can see.", "Name them, out loud or in your head. A light switch counts."],
      ["Four things you can feel.", "Your feet on the floor. The fabric of your sleeve. The air on your face."],
      ["Three things you can hear.", "Near or far. A fan, a vehicle, your own breathing."],
      ["Two things you can smell.", "Or two smells you like, if nothing's there."],
      ["One thing you can taste.", "Or take a sip of water and notice it."],
    ],
    start: "Start",
    next: "Next",
    done: "Done",
    stop: "Stop",
    here: "You're here. Right here, right now.",
    again: "Go through it again",

    gameLede:
      "A silly game for a few minutes. Dogs vs cats, ice cream, snowballs and pies, all over a city like New York where every street is its own, by day, at sunset or by night. Nobody gets hurt, and everyone makes up in the end.",
    gamePlay: "Play Scoops & Snowballs",
    gameNote: "A round takes a few minutes. Nothing is scored or kept. It works offline once it has loaded.",
  },
  hinglish: {
    room: "Dekho",
    lede: "Mushkil dinon ke liye talks aur kahaniyan. Jab tak aap na kaho, kuch nahi chalta.",
    deck: "Yahan se shuru karo",
    place: (n, of) => (n === 1 ? "Yahan se shuru karo" : `${of} mein se ${n}`),
    watch: "Dekho",
    watchThis: (title) => `Dekho: ${title}`,
    swipe: "Aur ke liye swipe karo",
    shelves: {
      lift: "Aap andaaze se kahin zyada zaroori ho",
      heavy: "Jab mann bhaari ho",
      understand: "Samajhne ke liye",
      room: "Jab thodi fursat ho",
      talks: "Dekhne layak TED talks",
      maker: "Aryan ki taraf se",
    },
    whyStories: "Kahaniyan kyun",
    cant: "Abhi video nahi dekhna?",

    breathe: "Suraj ke saath saans lo",
    breatheLede: "Suraj bada ho, toh saans andar. Simte, toh dheere se bahar. Ek minute.",
    ground: "Kamre mein wapas aao",
    groundLede: "Jab dimaag mein shor ho, toh aankh, kaan aur haath aapko wapas yahin le aate hain. Ek-ek karke, aaram se.",
    senses: [
      ["Paanch cheezein dhoondho jo dikh rahi hain.", "Unke naam lo, zor se ya mann mein. Light ka switch bhi chalega."],
      ["Chaar cheezein jo mehsoos ho rahi hain.", "Zameen par pair. Kapde ki chhuan. Chehre par hawa."],
      ["Teen aawazein jo sunai de rahi hain.", "Paas ki ya door ki. Pankha, koi gaadi, apni saans."],
      ["Do cheezein jinki khushboo aa rahi hai.", "Ya apni pasand ki do khushboo socho, agar kuch na ho."],
      ["Ek cheez jiska swaad aa raha hai.", "Ya ek ghoont paani piyo aur us par dhyaan do."],
    ],
    start: "Shuru karo",
    next: "Aage",
    done: "Ho gaya",
    stop: "Roko",
    here: "Aap yahan ho. Bilkul yahan, abhi.",
    again: "Phir se karo",

    gameLede:
      "Kuch minute ka ek mazedaar khel. Kutte aur billiyan, ice cream, barf ke gole aur pie, New York jaise ek sheher mein jahan har gali alag hai, din mein, shaam ko ya raat ko. Kisi ko chot nahi lagti, aur aakhir mein sab dosti kar lete hain.",
    gamePlay: "Scoops & Snowballs khelo",
    gameNote: "Ek round kuch minute ka hai. Na koi score, na kuch save hota hai. Ek baar aa jaaye toh offline bhi chalta hai.",
  },
};
