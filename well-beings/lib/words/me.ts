/**
 * The words of Me: what a person keeps, and what it shows.
 *
 * Nothing here is a score, in any language. "Aapne bataya" and not "aapka
 * score": the pattern is what the person reported, and it says so.
 *
 * `right` are the lines under "Words for right now". They have to be true on
 * a bad day, which rules out "everything happens for a reason" and any
 * promise about how things will turn out.
 */
import type { Words } from "./core";

export interface MeWords {
  room: string;
  lede: string;

  hard: string;
  plan: string;
  planWritten: (day: string) => string;
  planNew: string;
  box: string;
  boxSome: (n: number) => string;
  boxNone: string;
  note: string;
  noteSome: (day: string) => string;
  noteNone: string;

  grow: string;
  path: string;
  pathNone: string;
  good: string;
  goodSome: (n: number) => string;
  goodNone: string;
  daily: string;
  dailySub: string;
  half: string;
  halfSub: (n: number) => string;
  /** The same, as a button in the plan room. */
  carryOn: string;
  check: string;
  checkSub: string;
  detailed: string;
  fresh: string;

  pattern: string;
  patternLede: string;
  ago: string;
  now: string;
  patternNote: string;
  patternNone: string;
  patternSaid: (days: number, low: number) => string;

  today: string;
  rightNow: string;
  another: string;
  right: string[];
}

export const ME: Words<MeWords> = {
  en: {
    room: "Me",
    lede: "What you keep here, and what it shows. All of it stays on this phone.",

    hard: "For a hard moment",
    plan: "My safety plan",
    planWritten: (day) => `Your steps, in order, with every number a button.${day ? ` Updated ${day}.` : ""}`,
    planNew: "About five minutes. Best made on a calmer day.",
    box: "My hope box",
    boxSome: (n) => `${n} thing${n === 1 ? "" : "s"} kept: people, plans, photos, words.`,
    boxNone: "People, plans, photos and words to reach for.",
    note: "A note to me",
    noteSome: (day) => `Written ${day}, for a heavier day.`,
    noteNone: "Written on a steadier day, for a heavier one.",

    grow: "On steadier days",
    path: "My hope path",
    pathNone: "One thing you want, one way to it, one reason you can.",
    good: "Good things",
    goodSome: (n) => `${n} kept so far. Add today's.`,
    goodNone: "One a day, however small. They come back on harder days.",
    daily: "My daily plan",
    dailySub: "Sleep, movement and the habits you chose.",
    half: "My wellbeing check",
    halfSub: (n) => `Half done. ${n === 1 ? "1 answer is" : `${n} answers are`} saved on this phone.`,
    carryOn: "Carry on with my check",
    check: "A wellbeing check",
    checkSub: "About 3 minutes on sleep, food, movement and stress. It doesn't diagnose anything.",
    detailed: "Or the detailed check, about 5 min",
    fresh: "Start the check fresh instead",

    pattern: "The last two weeks",
    patternLede: "The lowest point of each day you checked in, for how the days ahead looked. Only you can see this.",
    ago: "2 weeks ago",
    now: "Today",
    patternNote:
      "Taller is more hopeful. A pink dot marks a day you told me about thoughts of suicide. This is what you reported, not a diagnosis, and it can be shared only if you choose to.",
    patternNone: "No check-ins in the last two weeks.",
    patternSaid: (days, low) =>
      `${days} days with a check-in in the last two weeks. On ${low} of them the days ahead were hard to picture or worse.`,

    today: "Today's line",
    rightNow: "Words for right now",
    another: "Another",
    right: [
      "You don't have to feel better before you do the next small thing.",
      "Hopelessness is a symptom. It feels like a fact about the future, and it isn't one.",
      "Every hard night you've had so far, you got through. You don't have to do this one alone.",
      "Rest is allowed. So is asking for help. Neither one is giving up.",
      "Someone would be glad to hear from you today, probably more than you'd guess.",
      "Small still counts. A glass of water counts.",
      "You're allowed to take this one hour at a time. Or one minute.",
      "Feelings this loud are not always right, especially about what comes next.",
      "Being here, reading this, is a way of looking after yourself.",
    ],
  },
  hinglish: {
    room: "Mera",
    lede: "Jo aap yahan rakho, aur usse kya dikhta hai. Sab isi phone par rehta hai.",

    hard: "Mushkil waqt ke liye",
    plan: "Mera safety plan",
    planWritten: (day) => `Aapke kadam, tarteeb se, aur har number ek button.${day ? ` ${day} ko badla.` : ""}`,
    planNew: "Kareeb paanch minute. Kisi shaant din par banana behtar hai.",
    box: "Mera hope box",
    boxSome: (n) => `${n} cheez${n === 1 ? "" : "ein"} rakhi ${n === 1 ? "hai" : "hain"}: log, plans, photos, shabd.`,
    boxNone: "Log, plans, photos aur shabd, zaroorat ke waqt ke liye.",
    note: "Mere naam ek note",
    noteSome: (day) => `${day} ko likha, kisi bhaari din ke liye.`,
    noteNone: "Kisi theek din par likha hua, bhaari din ke liye.",

    grow: "Thode aasan dinon mein",
    path: "Mera hope path",
    pathNone: "Ek cheez jo chahiye, ek raasta, ek wajah ki yeh ho sakta hai.",
    good: "Achhi baatein",
    goodSome: (n) => `Ab tak ${n} rakhi ${n === 1 ? "hai" : "hain"}. Aaj ki jodo.`,
    goodNone: "Roz ek, kitni bhi chhoti. Mushkil dinon mein yeh wapas aati hain.",
    daily: "Mera daily plan",
    dailySub: "Neend, movement aur aapki chuni hui aadatein. English mein.",
    half: "Mera wellbeing check",
    halfSub: (n) => `Aadha hua hai. ${n} jawab isi phone par save ${n === 1 ? "hai" : "hain"}.`,
    carryOn: "Check aage badhao",
    check: "Ek wellbeing check",
    checkSub: "Neend, khaane, movement aur stress par kareeb 3 minute, English mein. Yeh koi diagnosis nahi karta.",
    detailed: "Ya detailed check, kareeb 5 min",
    fresh: "Check phir se shuru karo",

    pattern: "Pichhle do hafte",
    patternLede: "Har check-in wale din ka sabse neecha point, ki aage ke din kaise lage. Yeh sirf aapko dikhta hai.",
    ago: "2 hafte pehle",
    now: "Aaj",
    patternNote:
      "Jitna uncha, utni zyada ummeed. Gulabi nishaan us din ka hai jab aapne suicide ke khayalon ke baare mein bataya. Yeh wahi hai jo aapne bataya, diagnosis nahi, aur yeh tabhi share hota hai jab aap chaho.",
    patternNone: "Pichhle do hafton mein koi check-in nahi.",
    patternSaid: (days, low) =>
      `Pichhle do hafton mein ${days} din check-in hua. Unme se ${low} din aage ka sochna mushkil laga, ya usse bhi zyada.`,

    today: "Aaj ki line",
    rightNow: "Abhi ke liye shabd",
    another: "Ek aur",
    right: [
      "Agli chhoti cheez karne ke liye pehle behtar lagna zaroori nahi.",
      "Naummeedi ek symptom hai. Yeh kal ka sach lagti hai, par hai nahi.",
      "Ab tak ki har mushkil raat nikal gayi. Is wali se akele nahi guzarna hai.",
      "Aaram karna theek hai. Madad maangna bhi. Dono mein se kuch bhi haar maanna nahi hai.",
      "Aaj kisi ko aapka message paakar achha lagega, shayad andaaze se zyada.",
      "Chhota bhi gina jaata hai. Ek glass paani bhi.",
      "Ise ek-ek ghanta karke guzaara ja sakta hai. Ya ek-ek minute.",
      "Itni tez feelings hamesha sahi nahi hoti, khaas kar aage kya hoga, is baare mein.",
      "Yahan hona, yeh padhna, yeh bhi khud ka khayal rakhna hai.",
    ],
  },
  hi: {
    room: "मेरा",
    lede: "जो आप यहाँ रखें, और उससे क्या दिखता है। सब इसी फ़ोन पर रहता है।",

    hard: "मुश्किल समय के लिए",
    plan: "मेरा सुरक्षा प्लान",
    planWritten: (day) => `आपके क़दम, तरतीब से, और हर नंबर एक बटन।${day ? ` ${day} को बदला।` : ""}`,
    planNew: "क़रीब पाँच मिनट। किसी शांत दिन पर बनाना बेहतर है।",
    box: "मेरा होप बॉक्स",
    boxSome: (n) => `${n} ${n === 1 ? "चीज़ रखी है" : "चीज़ें रखी हैं"}: लोग, योजनाएँ, फ़ोटो, शब्द।`,
    boxNone: "लोग, योजनाएँ, फ़ोटो और शब्द, ज़रूरत के समय के लिए।",
    note: "मेरे नाम एक नोट",
    noteSome: (day) => `${day} को लिखा, किसी भारी दिन के लिए।`,
    noteNone: "किसी ठीक दिन पर लिखा हुआ, भारी दिन के लिए।",

    grow: "थोड़े आसान दिनों में",
    path: "मेरा होप पाथ",
    pathNone: "एक चीज़ जो चाहिए, एक रास्ता, एक वजह कि यह हो सकता है।",
    good: "अच्छी बातें",
    goodSome: (n) => `अब तक ${n} रखी ${n === 1 ? "है" : "हैं"}। आज की जोड़ें।`,
    goodNone: "रोज़ एक, कितनी भी छोटी। मुश्किल दिनों में ये वापस आती हैं।",
    daily: "मेरा रोज़ का प्लान",
    dailySub: "नींद, चलना-फिरना और आपकी चुनी हुई आदतें। अंग्रेज़ी में।",
    half: "मेरी जाँच",
    halfSub: (n) => `आधी हुई है। ${n} जवाब इसी फ़ोन पर ${n === 1 ? "सहेजा है" : "सहेजे हैं"}।`,
    carryOn: "जाँच जारी रखें",
    check: "एक छोटी जाँच",
    checkSub: "नींद, खाने, चलने-फिरने और तनाव पर क़रीब 3 मिनट, अंग्रेज़ी में। यह कोई निदान नहीं करती।",
    detailed: "या पूरी जाँच, क़रीब 5 मिनट",
    fresh: "जाँच फिर से शुरू करें",

    pattern: "पिछले दो हफ़्ते",
    patternLede: "हर चेक-इन वाले दिन का सबसे नीचा बिंदु, कि आगे के दिन कैसे लगे। यह सिर्फ़ आपको दिखता है।",
    ago: "2 हफ़्ते पहले",
    now: "आज",
    patternNote:
      "जितना ऊँचा, उतनी ज़्यादा उम्मीद। गुलाबी निशान उस दिन का है जब आपने आत्महत्या के ख़यालों के बारे में बताया। यह वही है जो आपने बताया, निदान नहीं, और यह तभी साझा होता है जब आप चाहें।",
    patternNone: "पिछले दो हफ़्तों में कोई चेक-इन नहीं।",
    patternSaid: (days, low) =>
      `पिछले दो हफ़्तों में ${days} दिन चेक-इन हुआ। उनमें से ${low} दिन आगे का सोचना मुश्किल लगा, या उससे भी ज़्यादा।`,

    today: "आज की पंक्ति",
    rightNow: "अभी के लिए शब्द",
    another: "एक और",
  },
};
