/**
 * The words of the Hope room: the path, good things, the hope box and the
 * note for a heavier day. They load with the room.
 *
 * `flagged` is what comes up when something typed here sounds like someone
 * in danger. It says the words were kept and that only they can see them,
 * because both are the first thing a person would worry about, and it never
 * suggests that anyone has been told.
 */
import type { HopeKind } from "../haven";
import type { Words } from "./core";

export interface HopeWords {
  room: string;
  tagline: string;
  sections: string;
  tabs: { path: string; good: string; box: string; note: string };

  flagged: string;
  flaggedBody: string;
  flaggedTalk: string;
  flaggedPlan: string;
  flaggedOk: string;

  path: string;
  pathLede: string;
  /** Want, way, can: the question, a hint, an example. */
  pathFields: [string, string, string][];
  pathKeep: string;
  pathKept: string;
  pathCleared: string;
  pathSet: (day: string) => string;

  raysFull: string;
  rays: (lit: number, of: number) => string;
  good: string;
  goodLede: string;
  goodLabel: (n: number) => string;
  goodExamples: [string, string, string];
  goodKeep: string;
  goodKept: string;
  jar: string;
  jarCount: (things: number, days: number) => string;

  box: string;
  boxLede: string;
  kinds: Record<HopeKind, { title: string; prompt: string; placeholder: string }>;
  remove: string;
  removeThis: (what: string) => string;
  removed: (what: string) => string;
  theLink: string;
  undo: string;
  link: string;
  linkExample: string;
  add: string;

  photos: string;
  photosLede: (max: number) => string;
  photoAlt: string;
  removePhoto: (caption: string) => string;
  /** The photo inside "Removed …". */
  aPhoto: (caption: string) => string;
  caption: string;
  captionExample: string;
  choose: string;
  chooseLabel: string;
  adding: string;
  added: string;
  photoFull: (max: number) => string;
  photoUnread: string;
  photoStorage: string;

  note: string;
  noteLede: string;
  noteLabel: string;
  noteExample: string;
  noteKeep: string;
  cancel: string;
  noteWritten: (day: string) => string;
  noteRewrite: string;
  noteDelete: string;
}

export const HOPE: Words<HopeWords> = {
  en: {
    room: "Hope",
    tagline: "It grows from small things you can see.",
    sections: "Hope sections",
    tabs: { path: "Hope path", good: "Good things", box: "Hope box", note: "A note for later" },

    flagged: "That sounded really hard",
    flaggedBody:
      "It's saved, and only you can see it. If you're thinking about ending your life, you don't have to hold that alone. Someone can talk with you right now.",
    flaggedTalk: "Talk to someone",
    flaggedPlan: "Open my safety plan",
    flaggedOk: "I'm okay",

    path: "A small hope path",
    pathLede: "Three short lines. Small is the point. You'll find it under Me until you change it.",
    pathFields: [
      ["Something I'd like this week", "Small enough to actually happen. Not \"be happy\"; more like \"call my cousin\".", "e.g. Go for one walk with Didi…"],
      ["One way to get there", "The first step, and when.", "e.g. Message her on Saturday morning…"],
      ["One reason I can", "Something you've done before, or someone who'd help.", "e.g. I did it last month, even on a bad week…"],
    ],
    pathKeep: "Keep my path",
    pathKept: "Kept. You'll find it under Me.",
    pathCleared: "Cleared.",
    pathSet: (day) => `Last set ${day}`,

    raysFull: "Every ray is lit this week.",
    rays: (lit, of) => `${lit} of ${of} rays lit this week. Each good thing you keep lights one more.`,
    good: "Three good things",
    goodLede: "Up to three things from today that went okay, however small. One is plenty on a hard day.",
    goodLabel: (n) => `Good thing ${n}`,
    goodExamples: ["Something that went okay…", "Someone who was kind…", "Something you noticed…"],
    goodKeep: "Keep them",
    goodKept: "Kept. They'll come back to you on a harder day.",
    jar: "Your jar",
    jarCount: (things, days) => `${things} good thing${things === 1 ? "" : "s"} kept, over ${days} day${days === 1 ? "" : "s"}.`,

    box: "Your hope box",
    boxLede: "Reasons, people and memories to reach for when the future goes dark. Fill it on a steadier day; open it on a heavy one.",
    kinds: {
      people: {
        title: "People who matter to me",
        prompt: "Someone who'd want you here. A friend, a sibling, a teacher, a pet counts too.",
        placeholder: "e.g. Didi, who always calls on Sundays…",
      },
      ahead: {
        title: "Things I'm looking forward to",
        prompt: "Big or tiny. A trip, a show's next season, mango season, a friend's wedding.",
        placeholder: "e.g. The new season in December…",
      },
      moments: {
        title: "Moments that felt good",
        prompt: "A memory you can step back into for a minute.",
        placeholder: "e.g. Chai on the terrace after the exams ended…",
      },
      through: {
        title: "Things I've got through",
        prompt: "Proof, from your own life, that hard stretches end.",
        placeholder: "e.g. The year I moved cities alone…",
      },
      words: {
        title: "Words I want to keep",
        prompt: "A line that helped. From a person, a song, a book, or one you kept from today's five.",
        placeholder: "e.g. A bad day is a day, not a forecast…",
      },
      sounds: {
        title: "Songs and videos that help",
        prompt: "Paste a link to something that lifts you, and give it a name.",
        placeholder: "e.g. The song from the road trip…",
      },
    },
    remove: "Remove",
    removeThis: (what) => `Remove: ${what}`,
    removed: (what) => `Removed ${what}.`,
    theLink: "the link",
    undo: "Undo",
    link: "Link",
    linkExample: "Paste a link (YouTube, Spotify…)",
    add: "Add",

    photos: "Photos that help",
    photosLede: (max) =>
      `Faces you love, a place you felt free, a pet. Photos are shrunk and kept on this phone only; nothing is uploaded. Up to ${max}.`,
    photoAlt: "A photo from your hope box",
    removePhoto: (caption) => `Remove photo${caption ? `: ${caption}` : ""}`,
    aPhoto: (caption) => (caption ? `the photo “${caption}”` : "a photo"),
    caption: "Caption",
    captionExample: "A caption, if you like…",
    choose: "Choose a photo",
    chooseLabel: "Choose a photo for your hope box",
    adding: "Adding…",
    added: "Added.",
    photoFull: (max) => `The box holds ${max} photos. Remove one to add another.`,
    photoUnread: "That file couldn't be read as a photo.",
    photoStorage: "This browser's storage is full, so the photo wasn't saved.",

    note: "A note for a heavier day",
    noteLede: "Write this when you're feeling steadier. On a low check-in, the app will show it to you. You know what you'll need to hear better than anyone.",
    noteLabel: "Your note",
    noteExample: "Hey. I know it feels endless right now. Remember…",
    noteKeep: "Keep this note",
    cancel: "Cancel",
    noteWritten: (day) => `Written ${day}`,
    noteRewrite: "Rewrite it",
    noteDelete: "Delete it",
  },
  hinglish: {
    room: "Hope",
    tagline: "Ummeed chhoti-chhoti cheezon se ugti hai, jo dikh sakein.",
    sections: "Hope ke hisse",
    tabs: { path: "Hope path", good: "Achhi baatein", box: "Hope box", note: "Baad ke liye note" },

    flagged: "Yeh sach mein mushkil laga",
    flaggedBody:
      "Yeh save ho gaya hai, aur sirf aapko dikhta hai. Agar apni zindagi khatam karne ke khayal aa rahe hain, toh yeh bojh akele uthana zaroori nahi. Koi abhi aapse baat kar sakta hai.",
    flaggedTalk: "Kisi se baat karo",
    flaggedPlan: "Mera safety plan kholo",
    flaggedOk: "Main theek hoon",

    path: "Ek chhota hope path",
    pathLede: "Teen chhoti lines. Chhota hona hi iski baat hai. Jab tak aap na badlo, yeh “Mera” mein milega.",
    pathFields: [
      ["Is hafte mujhe kya chahiye", "Itna chhota ki sach mein ho jaaye. \"Khush rehna\" nahi, balki \"cousin ko call karna\" jaisa kuch.", "jaise: Didi ke saath ek walk…"],
      ["Wahan tak ka ek raasta", "Pehla kadam, aur kab.", "jaise: Shanivaar subah unhe message…"],
      ["Ek wajah ki yeh ho sakta hai", "Kuch jo pehle kiya ho, ya koi jo madad kare.", "jaise: Pichhle mahine bhi ho gaya tha, mushkil hafte mein bhi…"],
    ],
    pathKeep: "Mera path rakho",
    pathKept: "Rakh liya. Yeh “Mera” mein milega.",
    pathCleared: "Hata diya.",
    pathSet: (day) => `Pichhli baar ${day} ko likha`,

    raysFull: "Is hafte saari kirnein roshan hain.",
    rays: (lit, of) => `Is hafte ${of} mein se ${lit} ${lit === 1 ? "kiran roshan hai" : "kirnein roshan hain"}. Har achhi baat ek aur kiran roshan karti hai.`,
    good: "Teen achhi baatein",
    goodLede: "Aaj ki teen tak cheezein jo theek rahi, kitni bhi chhoti. Mushkil din mein ek bhi bahut hai.",
    goodLabel: (n) => `Achhi baat ${n}`,
    goodExamples: ["Kuch jo theek raha…", "Koi jisne achha kiya…", "Kuch jis par nazar gayi…"],
    goodKeep: "Rakh lo",
    goodKept: "Rakh liya. Kisi mushkil din yeh aapke paas wapas aayengi.",
    jar: "Aapka jar",
    jarCount: (things, days) => `${days} ${days === 1 ? "din" : "dinon"} mein ${things} achhi ${things === 1 ? "baat rakhi hai" : "baatein rakhi hain"}.`,

    box: "Aapka hope box",
    boxLede: "Wajahein, log aur yaadein, us waqt ke liye jab aage sab andhera lage. Kisi theek din par bharo, bhaari din par kholo.",
    kinds: {
      people: {
        title: "Log jo mere liye zaroori hain",
        prompt: "Koi jo chahe ki aap yahan raho. Dost, bhai-behen, teacher, aur haan, pet bhi.",
        placeholder: "jaise: Didi, jo har Sunday call karti hain…",
      },
      ahead: {
        title: "Jinka mujhe intezaar hai",
        prompt: "Badi ho ya chhoti. Koi trip, kisi show ka agla season, aam ka mausam, dost ki shaadi.",
        placeholder: "jaise: December ka naya season…",
      },
      moments: {
        title: "Pal jo achhe lage",
        prompt: "Ek yaad jisme ek minute ke liye wapas jaya ja sake.",
        placeholder: "jaise: Exams ke baad chhat par chai…",
      },
      through: {
        title: "Mushkil waqt jo nikal gaya",
        prompt: "Aapki apni zindagi ka saboot, ki mushkil waqt khatam hota hai.",
        placeholder: "jaise: Woh saal jab akele naye sheher aana hua…",
      },
      words: {
        title: "Shabd jo rakhne hain",
        prompt: "Ek line jisne madad ki. Kisi insaan ki, gaane ki, kitaab ki, ya aaj ke paanch mein se.",
        placeholder: "jaise: Bura din bas ek din hai, bhavishya nahi…",
      },
      sounds: {
        title: "Gaane aur videos jo achhe lagte hain",
        prompt: "Kisi aisi cheez ka link paste karo jisse mann halka ho, aur use ek naam do.",
        placeholder: "jaise: Road trip wala gaana…",
      },
    },
    remove: "Hatao",
    removeThis: (what) => `Hatao: ${what}`,
    removed: (what) => `Hata diya: ${what}.`,
    theLink: "link",
    undo: "Wapas lao",
    link: "Link",
    linkExample: "Link paste karo (YouTube, Spotify…)",
    add: "Jodo",

    photos: "Photos jo sahara dein",
    photosLede: (max) =>
      `Pyaare chehre, koi jagah jahan khula-khula laga, koi pet. Photos chhoti karke sirf isi phone par rakhi jaati hain; kuch bhi upload nahi hota. ${max} tak.`,
    photoAlt: "Aapke hope box ki ek photo",
    removePhoto: (caption) => `Photo hatao${caption ? `: ${caption}` : ""}`,
    aPhoto: (caption) => (caption ? `photo “${caption}”` : "ek photo"),
    caption: "Caption",
    captionExample: "Ek caption, agar chaho…",
    choose: "Photo chuno",
    chooseLabel: "Apne hope box ke liye photo chuno",
    adding: "Jud rahi hai…",
    added: "Jud gayi.",
    photoFull: (max) => `Box mein ${max} photos aati hain. Ek hatao, phir nayi jodo.`,
    photoUnread: "Yeh file photo ki tarah nahi khuli.",
    photoStorage: "Is browser mein jagah nahi bachi, isliye photo save nahi hui.",

    note: "Kisi bhaari din ke liye note",
    noteLede: "Ise tab likho jab thoda theek lag raha ho. Mushkil check-in par app yeh aapko dikhayega. Aapko kya sunna hoga, yeh aapse behtar koi nahi jaanta.",
    noteLabel: "Aapka note",
    noteExample: "Suno. Pata hai, abhi yeh kabhi khatam na hone wala lagta hai. Yaad rakho…",
    noteKeep: "Yeh note rakho",
    cancel: "Rehne do",
    noteWritten: (day) => `${day} ko likha`,
    noteRewrite: "Phir se likho",
    noteDelete: "Hatao",
  },
};
