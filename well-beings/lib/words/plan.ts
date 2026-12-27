/**
 * The words of the Plan room: the safety plan being written, the safety
 * plan being used, and the way to the daily one.
 *
 * The six steps are the Stanley-Brown plan's, in their order. A step's name
 * is the same on the form and on the page someone opens in a bad hour, so
 * what they filled in is where they remember it.
 *
 * Never describe a method here, in any language, not even in an example.
 */
import type { Words } from "./core";

export interface PlanWords {
  room: string;
  sections: string;
  safety: string;
  daily: string;
  dailyTitle: string;
  dailyBody: string;
  quick: string;
  detailed: string;

  /** Six names and six hints, in the plan's order. */
  steps: [string, string, string, string, string, string];
  hints: [string, string, string, string, string, string];
  /** For the three steps that are written as text. */
  examples: [string, string, string];

  title: string;
  lede: string;
  lastSaved: (day: string) => string;
  reason: string;
  reasonHint: string;
  save: string;
  saved: string;
  name: string;
  nameExample: string;
  phone: string;
  phoneExample: string;
  remove: (name: string) => string;
  add: string;

  useTitle: string;
  useLede: string;
  step: (n: number) => string;
  call: string;
  empty: string;
  /** Over the reason they wrote, at the top of the plan in use. */
  reasonShown: string;
  tooMuch: string;
  edit: string;
  share: string;
  breathe: string;
  copied: string;

  shareTitle: string;
  shareLines: string;
}

export const PLAN: Words<PlanWords> = {
  en: {
    room: "Plan",
    sections: "Plan sections",
    safety: "Safety plan",
    daily: "Daily plan",
    dailyTitle: "Your daily plan starts with a check",
    dailyBody:
      "A few minutes on sleep, movement, food, stress and routine turns into a small daily plan with two or three things worth trying. Save it for a day with a bit more room.",
    quick: "Quick check, about 3 min",
    detailed: "Detailed, about 5 min",
    steps: [
      "Signs a hard time is starting",
      "Things I can do on my own",
      "People and places that give me a lift",
      "People I can ask for help",
      "Professionals and services",
      "Making where I am safer",
    ],
    hints: [
      "Thoughts, feelings, places or times of day that tell you things are sliding.",
      "Small things that take the edge off, even a little.",
      "You don't have to tell them anything. Just being around them helps.",
      "People you could actually tell. Two or three is plenty.",
      "A counsellor, a doctor, a helpline. Tap a suggestion to add it.",
      "Ways to keep yourself safe while it passes. Asking someone to hold onto things for a while, or not being alone tonight.",
    ],
    examples: [
      "e.g. Not replying to anyone. Lying awake after 2am. Thinking ‘what’s the point’…",
      "e.g. Cold water on my face. A walk round the block. That one playlist. A hot shower…",
      "e.g. The chai stall near college. Calling my cousin about cricket. The library…",
    ],
    title: "Your safety plan",
    lede: "A short list, in your own words, of what to do if things get really dark. Make it on a calmer day. Fill in what you can; even two steps is a plan.",
    lastSaved: (day) => `Last saved ${day}`,
    reason: "The thing most worth staying for",
    reasonHint: "One person, one hope, one reason. It goes at the top of your plan.",
    save: "Save my plan",
    saved: "Saved on this phone.",
    name: "Name",
    nameExample: "Their name…",
    phone: "Phone",
    phoneExample: "Their number…",
    remove: (name) => `Remove ${name || "this contact"}`,
    add: "+ Add someone",
    useTitle: "Take it one step at a time",
    useLede: "Start at the top. If a step isn't enough, move to the next one.",
    step: (n) => `Step ${n}`,
    call: "Call",
    empty: "Not filled in yet.",
    reasonShown: "Most worth staying for",
    tooMuch: "If it's still too much",
    edit: "Edit my plan",
    share: "Share or copy it",
    breathe: "Breathe first",
    copied: "Copied. Paste it into your notes, or send it to someone you trust.",
    shareTitle: "My safety plan",
    shareLines: "Crisis lines",
  },
  hinglish: {
    room: "Plan",
    sections: "Plan ke hisse",
    safety: "Safety plan",
    daily: "Daily plan",
    dailyTitle: "Daily plan ek check se shuru hota hai",
    dailyBody:
      "Neend, movement, khaane, stress aur routine par kuch minute ke sawaal, aur phir do-teen aasan cheezon ka ek chhota daily plan. Ise aise din ke liye rakho jab thodi fursat ho. Check aur daily plan abhi English mein hain.",
    quick: "Quick check, kareeb 3 min",
    detailed: "Detailed, kareeb 5 min",
    steps: [
      "Ishaare ki mushkil waqt aa raha hai",
      "Khud se karne ki cheezein",
      "Log aur jagahein jinse mann halka hota hai",
      "Log jinse madad maangi ja sakti hai",
      "Professionals aur services",
      "Apni jagah ko safe banana",
    ],
    hints: [
      "Khayal, feelings, jagahein ya din ka waqt, jo bata de ki cheezein bigad rahi hain.",
      "Chhoti cheezein jo bojh thoda halka karti hain, thoda sa hi sahi.",
      "Inhe kuch batana zaroori nahi. Bas inke aas-paas hona bhi madad karta hai.",
      "Log jinhe aap sach mein bata sako. Do-teen kaafi hain.",
      "Counsellor, doctor, helpline. Jodne ke liye kisi suggestion par tap karo.",
      "Jab tak yeh guzre, khud ko safe rakhne ke tareeke. Kisi se kehna ki kuch cheezein thode din apne paas rakh le, ya aaj raat akele na rehna.",
    ],
    examples: [
      "jaise: Kisi ko reply na karna. Raat 2 baje ke baad bhi jaagna. Yeh sochna ki ‘kya fayda’…",
      "jaise: Chehre par thanda paani. Thodi der walk. Woh ek playlist. Garam paani se nahana…",
      "jaise: College ke paas wali chai ki tapri. Cousin se cricket ki baatein. Library…",
    ],
    title: "Aapka safety plan",
    lede: "Ek chhoti si list, aapke apne shabdon mein, ki jab sab bahut andhera lage toh kya karna hai. Ise kisi shaant din par banao. Jitna bhar sako, bharo; do kadam bhi ek plan hai.",
    lastSaved: (day) => `Pichhli baar save hua: ${day}`,
    reason: "Rukne ki sabse badi wajah",
    reasonHint: "Ek insaan, ek ummeed, ek wajah. Yeh aapke plan mein sabse upar rahegi.",
    save: "Mera plan save karo",
    saved: "Isi phone par save ho gaya.",
    name: "Naam",
    nameExample: "Unka naam…",
    phone: "Phone",
    phoneExample: "Unka number…",
    remove: (name) => (name ? `${name} ko hatao` : "Is contact ko hatao"),
    add: "+ Kisi ko jodo",
    useTitle: "Ek-ek kadam karke chalo",
    useLede: "Upar se shuru karo. Ek kadam se kaam na bane, toh agle par jao.",
    step: (n) => `Kadam ${n}`,
    call: "Call karo",
    empty: "Abhi bhara nahi hai.",
    reasonShown: "Rukne ki sabse badi wajah",
    tooMuch: "Agar phir bhi bahut zyada lage",
    edit: "Mera plan badlo",
    share: "Share ya copy karo",
    breathe: "Pehle saans lo",
    copied: "Copy ho gaya. Apne notes mein paste karo, ya kisi bharose wale insaan ko bhejo.",
    shareTitle: "Mera safety plan",
    shareLines: "Helplines",
  },
  hi: {
    room: "प्लान",
    sections: "प्लान के हिस्से",
    safety: "सुरक्षा प्लान",
    daily: "रोज़ का प्लान",
    dailyTitle: "रोज़ का प्लान एक जाँच से शुरू होता है",
    dailyBody:
      "नींद, चलने-फिरने, खाने, तनाव और दिनचर्या पर कुछ मिनट के सवाल, और फिर दो-तीन आसान चीज़ों का एक छोटा रोज़ का प्लान। इसे ऐसे दिन के लिए रखें जब थोड़ी फ़ुर्सत हो। जाँच और रोज़ का प्लान अभी अंग्रेज़ी में हैं।",
    quick: "छोटी जाँच, क़रीब 3 मिनट",
    detailed: "पूरी जाँच, क़रीब 5 मिनट",
    steps: [
      "इशारे कि मुश्किल समय आ रहा है",
      "ख़ुद से करने की चीज़ें",
      "लोग और जगहें जिनसे मन हल्का होता है",
      "लोग जिनसे मदद माँगी जा सकती है",
      "विशेषज्ञ और सेवाएँ",
      "अपनी जगह को सुरक्षित बनाना",
    ],
    hints: [
      "ख़याल, भावनाएँ, जगहें या दिन का समय, जो बता दे कि चीज़ें बिगड़ रही हैं।",
      "छोटी चीज़ें जो बोझ थोड़ा हल्का करती हैं, थोड़ा-सा ही सही।",
      "इन्हें कुछ बताना ज़रूरी नहीं। बस इनके आस-पास होना भी मदद करता है।",
      "लोग जिन्हें आप सच में बता सकें। दो-तीन काफ़ी हैं।",
      "काउंसलर, डॉक्टर, हेल्पलाइन। जोड़ने के लिए किसी सुझाव को छुएँ।",
      "जब तक यह गुज़रे, ख़ुद को सुरक्षित रखने के तरीक़े। किसी से कहना कि कुछ चीज़ें थोड़े दिन अपने पास रख ले, या आज रात अकेले न रहना।",
    ],
    examples: [
      "जैसे: किसी को जवाब न देना। रात 2 बजे के बाद भी जागना। यह सोचना कि ‘क्या फ़ायदा’…",
      "जैसे: चेहरे पर ठंडा पानी। थोड़ी देर टहलना। वह एक प्लेलिस्ट। गर्म पानी से नहाना…",
      "जैसे: कॉलेज के पास वाली चाय की दुकान। कज़िन से क्रिकेट की बातें। लाइब्रेरी…",
    ],
    title: "आपका सुरक्षा प्लान",
    lede: "एक छोटी-सी सूची, आपके अपने शब्दों में, कि जब सब बहुत अँधेरा लगे तो क्या करना है। इसे किसी शांत दिन पर बनाएँ। जितना भर सकें, भरें; दो क़दम भी एक प्लान है।",
    lastSaved: (day) => `पिछली बार सहेजा गया: ${day}`,
    reason: "रुकने की सबसे बड़ी वजह",
    reasonHint: "एक इंसान, एक उम्मीद, एक वजह। यह आपके प्लान में सबसे ऊपर रहेगी।",
    save: "मेरा प्लान सहेजें",
    saved: "इसी फ़ोन पर सहेज लिया गया।",
    name: "नाम",
    nameExample: "उनका नाम…",
    phone: "फ़ोन",
    phoneExample: "उनका नंबर…",
    remove: (name) => (name ? `${name} को हटाएँ` : "इस संपर्क को हटाएँ"),
    add: "+ किसी को जोड़ें",
    useTitle: "एक-एक क़दम करके चलें",
    useLede: "ऊपर से शुरू करें। एक क़दम से काम न बने, तो अगले पर जाएँ।",
    step: (n) => `क़दम ${n}`,
    call: "फ़ोन करें",
    empty: "अभी भरा नहीं है।",
    reasonShown: "रुकने की सबसे बड़ी वजह",
    tooMuch: "अगर फिर भी बहुत ज़्यादा लगे",
    edit: "मेरा प्लान बदलें",
    share: "साझा या कॉपी करें",
    breathe: "पहले साँस लें",
    copied: "कॉपी हो गया। अपने नोट्स में चिपकाएँ, या किसी भरोसेमंद इंसान को भेजें।",
    shareTitle: "मेरा सुरक्षा प्लान",
    shareLines: "हेल्पलाइन",
  },
};
