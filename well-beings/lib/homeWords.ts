/**
 * What Home says, in English, in Hinglish and in Hindi.
 *
 * Home is the first screen and, for most people, the only one they see on
 * a visit: the check-in, what the sky says back, the panels that come up
 * on a hard day, and the doors. When the minute and the reel learned
 * Hinglish (November 2026) it would have been a strange welcome to ask
 * "How are you arriving?" in English first.
 *
 * The check-in's wording is this app's own, not a validated instrument, so
 * it can be put in another language without breaking a score (the reason
 * the long wellbeing check stays in English: lib/i18n.ts). The one direct
 * question is translated as plainly as it is asked in English: it names
 * thoughts of ending one's life and nothing else, and its three answers
 * mean exactly what the English ones do, because lib/care.ts acts on them.
 *
 * Hindi in Devanagari is here (December 2026) because Home is where that
 * question is asked and where the safety plan comes to the top: someone
 * who chose हिन्दी in Settings is asked it in the script they read. The
 * minute, the reel and the quieter rooms still answer in Hinglish.
 *
 * The two Hindi columns speak to anyone. Hindi verbs pick a gender where
 * English ones do not ("I can't" is sakta or sakti), so these lines are
 * built round the thing being said instead: "aapka aana achha laga", not
 * "achha laga ki aap aaye".
 *
 * Self-contained, so scripts/test-words.mjs can read every line in Node.
 * (Until December 2026 this comment said a test did. None had.)
 */
import type { CareLevel, Score } from "./care";

export type HomeLang = "en" | "hinglish" | "hi";

/** "hello" is what the page says before the phone's clock is known. */
export type DayPart = "hello" | "small" | "morning" | "afternoon" | "evening" | "late";

export interface HomeStrings {
  hello: Record<DayPart, string>;
  /** Spoken description of the sky. */
  sky: (n: number, of: number) => string;
  arriving: string;
  askSub: string;
  days: string;
  notNow: string;
  back: string;
  mood: Record<Score, string>;
  hope: Record<Score, string>;
  safetyQ: string;
  safetyNo: string;
  safetyThoughts: string;
  safetyUnsafe: string;
  safetyNote: string;
  /** The sky after "Not right now". */
  quietTitle: string;
  quietSub: string;
  /** Someone back after a hard stretch: the line, then the question. */
  backTitle: string;
  backSub: string;
  /** The sky, after a check-in. */
  replies: Record<CareLevel, { title: string; body: string }>;
  gettingThrough: { title: string; body: string };
  dawnNone: string;
  dawnSome: (n: number) => string;
  dawnFull: string;
  opening: string;

  /** After a report of thoughts of suicide, or of not feeling safe. */
  safeTonight: string;
  safeToday: string;
  safeWritten: string;
  safeUnwritten: string;
  planOpen: string;
  planMake: string;
  textSomeone: string;
  callLine: string;

  /** A stretch of heavy days. */
  heavyTitle: string;
  heavyLower: string;
  heavyOften: string;
  heavyCarry: string;
  heavyNudge: (name: string) => string;
  heavyReach: string;
  heavyRonak: (ronak: string) => string;

  /** Something the person saved, on a low day. */
  keepTitle: string;
  keepLetter: (day: string) => string;
  keepBox: string;
  keepGood: (day: string) => string;
  keepOpen: string;

  doors: string;
  breathe: string;
  breatheSub: string;
  watch: string;
  watchSub: string;
  sit: string;
  sitSub: string;
  play: string;
  playSub: string;
  again: string;
  tell: string;
  langLabel: string;
}

export const HOME_STRINGS: Record<HomeLang, HomeStrings> = {
  en: {
    hello: { hello: "Hello", small: "Still up", morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", late: "Late night" },
    sky: (n, of) => `Your sky today: ${n} of ${of} steps toward sunrise`,
    arriving: "How are you arriving?",
    askSub: "Tap the sun that's closest. Nothing here is a test.",
    days: "And the days ahead. How do they look from here?",
    notNow: "Not right now",
    back: "Back",
    mood: { 1: "Really heavy", 2: "Low", 3: "Getting through", 4: "Okay", 5: "Good" },
    hope: { 1: "I can't see a way forward", 2: "Hard to picture", 3: "Not sure", 4: "Some light", 5: "Hopeful" },
    safetyQ: "When things feel like this, some people have thoughts of ending their life. Has that been on your mind?",
    safetyNo: "No",
    safetyThoughts: "Yes, but I'm safe right now",
    safetyUnsafe: "Yes, and I don't feel safe",
    safetyNote: "Asking doesn't put the idea there; the research on this is consistent. Your answer stays on this phone and is only used to decide what to show you next.",
    quietTitle: "This is a quiet place. Take your time.",
    quietSub: "Nothing here is a test. Look around as long as you like.",
    backTitle: "I'm glad you came back.",
    backSub: "Last time was a hard one. How is it now?",
    replies: {
      steady: { title: "Good to have you here.", body: "Days like this are worth keeping a little of." },
      low: { title: "Thank you for telling me.", body: "Heavy days are real, and you don't have to fix this one. Let's just make the next ten minutes a little easier." },
      heavy: { title: "It's been heavy for a while now.", body: "That's worth saying out loud to someone. Not because you're failing, but because nobody should carry a stretch like this on their own." },
      thoughts: {
        title: "Thank you for telling me. That took something.",
        body: "Thoughts like these can feel permanent, and they do pass. Let's get you through the next few hours. Your plan and people you can call are right here.",
      },
      urgent: { title: "You don't have to get through this moment alone.", body: "Please talk to someone now. These lines are free, and they are there for exactly this." },
    },
    gettingThrough: { title: "Getting through counts.", body: "Here's something small for the next few minutes, if you want it." },
    dawnNone: "Each small thing you do lifts the sun",
    dawnSome: (n) => `${n} small thing${n === 1 ? "" : "s"} today`,
    dawnFull: "Full sunrise today",
    opening: "Watch the opening",

    safeTonight: "Let's keep you safe tonight",
    safeToday: "Let's keep you safe today",
    safeWritten: "Your safety plan is the list you made for exactly this.",
    safeUnwritten: "A safety plan is a short list for exactly this. It takes about five minutes, and you can make it right now.",
    planOpen: "Open my safety plan",
    planMake: "Make my safety plan",
    textSomeone: "Text someone",
    callLine: "Call a line now",

    heavyTitle: "Worth telling someone",
    heavyLower: "The days ahead have been looking darker this week than last.",
    heavyOften: "You've told me the days ahead are hard to picture more than once lately.",
    heavyCarry: "That's a lot to carry quietly. A friend, a counsellor or a doctor can help carry it.",
    heavyNudge: (name) => `Let ${name} know how it's been`,
    heavyReach: "Reach out to someone",
    heavyRonak: (ronak) => `Take a proper check in ${ronak}`,

    keepTitle: "Something you kept for today",
    keepLetter: (day) => `A note from you, written ${day}`,
    keepBox: "From your hope box",
    keepGood: (day) => `A good thing, ${day}`,
    keepOpen: "Open my hope box",

    doors: "Or one of these",
    breathe: "Breathe",
    breatheSub: "One minute with the sun",
    watch: "Watch",
    watchSub: "Talks and stories for hard days",
    sit: "Sit with me",
    sitSub: "Say the heavy thing. Nobody reads it",
    play: "Play",
    playSub: "Dogs vs cats. Everyone makes up",
    again: "Check in again",
    tell: "Tell me how you're arriving",
    langLabel: "Language for this page",
  },
  hinglish: {
    hello: { hello: "Namaste", small: "Raat kaafi ho gayi", morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", late: "Der raat" },
    sky: (n, of) => `Aaj ka aasmaan: sunrise ki taraf ${of} mein se ${n} kadam`,
    arriving: "Abhi kaisa lag raha hai?",
    askSub: "Jo suraj sabse kareeb lage, use tap karo. Yahan kuch bhi test nahi hai.",
    days: "Aur aane wale din. Yahan se kaise dikhte hain?",
    notNow: "Abhi nahi",
    back: "Peeche",
    mood: { 1: "Bahut bhaari", 2: "Low", 3: "Bas chal raha hai", 4: "Theek-thaak", 5: "Achha" },
    hope: { 1: "Aage koi raasta nahi dikh raha", 2: "Sochna mushkil hai", 3: "Pata nahi", 4: "Thodi roshni hai", 5: "Ummeed hai" },
    safetyQ: "Jab sab aisa lagta hai, toh kuch logon ko apni zindagi khatam karne ke khayal aate hain. Kya aapke mann mein bhi aisa kuch aaya hai?",
    safetyNo: "Nahi",
    safetyThoughts: "Haan, par abhi main safe hoon",
    safetyUnsafe: "Haan, aur mujhe safe nahi lag raha",
    safetyNote: "Poochne se yeh khayal paida nahi hota; research is par ek hi baat kehti hai. Aapka jawab isi phone par rehta hai, aur sirf yeh tay karne ke kaam aata hai ki aage kya dikhana hai.",
    quietTitle: "Yeh ek shaant jagah hai. Aaram se.",
    quietSub: "Yahan kuch bhi test nahi hai. Jitni der chaho, dekho.",
    backTitle: "Aapka wapas aana achha laga.",
    backSub: "Pichhli baar mushkil thi. Ab kaisa hai?",
    replies: {
      steady: { title: "Aapka aana achha laga.", body: "Aise din thode sambhal kar rakhne layak hote hain." },
      low: { title: "Batane ke liye shukriya.", body: "Bhaari din sach mein hote hain, aur ise aaj fix karna zaroori nahi. Bas agle das minute thode aasan karte hain." },
      heavy: { title: "Kaafi time se bhaari chal raha hai.", body: "Yeh kisi se zor se kehne layak baat hai. Isliye nahi ki aapmein koi kami hai, balki isliye ki itna lamba bojh kisi ko akele nahi uthana chahiye." },
      thoughts: {
        title: "Batane ke liye shukriya. Yeh aasan nahi tha.",
        body: "Aise khayal hamesha ke liye lagte hain, par yeh guzar jaate hain. Chalo agle kuch ghante nikalte hain. Aapka plan, aur jinhe call kiya ja sakta hai, sab yahin hai.",
      },
      urgent: { title: "Is pal se akele nahi guzarna hai.", body: "Please abhi kisi se baat karo. Yeh lines free hain, aur isi ke liye hain." },
    },
    gettingThrough: { title: "Din nikalna bhi gina jaata hai.", body: "Agle kuch minute ke liye yahan kuch chhota sa hai, agar chaho." },
    dawnNone: "Har chhoti cheez suraj ko thoda upar laati hai",
    dawnSome: (n) => `Aaj ${n} chhoti cheez${n === 1 ? "" : "ein"}`,
    dawnFull: "Aaj poora sunrise",
    opening: "Opening dekho",

    safeTonight: "Chalo, aaj raat aapko safe rakhte hain",
    safeToday: "Chalo, aaj aapko safe rakhte hain",
    safeWritten: "Aapka safety plan wahi list hai jo aapne aise hi waqt ke liye banayi thi.",
    safeUnwritten: "Safety plan ek chhoti si list hai, aise hi waqt ke liye. Kareeb paanch minute lagte hain, aur yeh abhi ban sakti hai.",
    planOpen: "Mera safety plan kholo",
    planMake: "Mera safety plan banao",
    textSomeone: "Kisi ko message karo",
    callLine: "Abhi kisi line ko call karo",

    heavyTitle: "Kisi ko batane layak",
    heavyLower: "Is hafte aane wale din pichhle hafte se zyada andhere lage hain.",
    heavyOften: "Haal mein aapne ek se zyada baar bataya ki aage ka sochna mushkil hai.",
    heavyCarry: "Itna sab chup-chaap uthana bahut hai. Koi dost, counsellor ya doctor ise uthane mein saath de sakta hai.",
    heavyNudge: (name) => `${name} ko batao ki kaisa chal raha hai`,
    heavyReach: "Kisi se baat karo",
    heavyRonak: (ronak) => `${ronak} mein ek proper check lo`,

    keepTitle: "Aaj ke liye aapne kuch rakha tha",
    keepLetter: (day) => `Aapka apna note, ${day} ka`,
    keepBox: "Aapke hope box se",
    keepGood: (day) => `Ek achhi baat, ${day}`,
    keepOpen: "Mera hope box kholo",

    doors: "Ya inme se ek",
    breathe: "Saans lo",
    breatheSub: "Suraj ke saath ek minute",
    watch: "Dekho",
    watchSub: "Mushkil dinon ke liye talks aur kahaniyan",
    sit: "Mere saath baitho",
    sitSub: "Bhaari baat keh do. Koi nahi padhta",
    play: "Khelo",
    playSub: "Dogs vs cats. Aakhir mein sab dost",
    again: "Phir se check in",
    tell: "Batao kaisa lag raha hai",
    langLabel: "Is page ki bhasha",
  },
  hi: {
    hello: { hello: "नमस्ते", small: "रात काफ़ी हो गई", morning: "सुप्रभात", afternoon: "नमस्ते", evening: "शुभ संध्या", late: "देर रात" },
    sky: (n, of) => `आज का आसमान: सूर्योदय की ओर ${of} में से ${n} क़दम`,
    arriving: "अभी कैसा लग रहा है?",
    askSub: "जो सूरज सबसे क़रीब लगे, उसे छुएँ। यहाँ कोई परीक्षा नहीं है।",
    days: "और आने वाले दिन। यहाँ से कैसे दिखते हैं?",
    notNow: "अभी नहीं",
    back: "पीछे",
    mood: { 1: "बहुत भारी", 2: "उदास", 3: "बस चल रहा है", 4: "ठीक-ठाक", 5: "अच्छा" },
    hope: { 1: "आगे कोई रास्ता नहीं दिख रहा", 2: "सोचना मुश्किल है", 3: "पता नहीं", 4: "थोड़ी रोशनी है", 5: "उम्मीद है" },
    safetyQ: "जब सब कुछ ऐसा लगता है, तो कुछ लोगों को अपनी ज़िंदगी ख़त्म करने के ख़याल आते हैं। क्या आपके मन में भी ऐसा कुछ आया है?",
    safetyNo: "नहीं",
    safetyThoughts: "हाँ, पर अभी मैं सुरक्षित हूँ",
    safetyUnsafe: "हाँ, और मुझे सुरक्षित नहीं लग रहा",
    safetyNote: "पूछने से यह ख़याल पैदा नहीं होता; शोध इस पर एक ही बात कहता है। आपका जवाब इसी फ़ोन पर रहता है, और सिर्फ़ यह तय करने के काम आता है कि आगे क्या दिखाना है।",
    quietTitle: "यह एक शांत जगह है। आराम से।",
    quietSub: "यहाँ कोई परीक्षा नहीं है। जितनी देर चाहें, देखें।",
    backTitle: "आपका वापस आना अच्छा लगा।",
    backSub: "पिछली बार मुश्किल थी। अब कैसा है?",
    replies: {
      steady: { title: "आपका आना अच्छा लगा।", body: "ऐसे दिन थोड़े सँभालकर रखने लायक होते हैं।" },
      low: { title: "बताने के लिए शुक्रिया।", body: "भारी दिन सच में होते हैं, और इसे आज ठीक करना ज़रूरी नहीं। बस अगले दस मिनट थोड़े आसान करते हैं।" },
      heavy: { title: "काफ़ी समय से भारी चल रहा है।", body: "यह किसी से खुलकर कहने लायक बात है। इसलिए नहीं कि आपमें कोई कमी है, बल्कि इसलिए कि इतना लंबा बोझ किसी को अकेले नहीं उठाना चाहिए।" },
      thoughts: {
        title: "बताने के लिए शुक्रिया। यह आसान नहीं था।",
        body: "ऐसे ख़याल हमेशा के लिए लगते हैं, पर ये गुज़र जाते हैं। चलिए, अगले कुछ घंटे निकालते हैं। आपका प्लान, और जिन्हें फ़ोन किया जा सकता है, सब यहीं है।",
      },
      urgent: { title: "इस पल से अकेले नहीं गुज़रना है।", body: "कृपया अभी किसी से बात करें। ये लाइनें मुफ़्त हैं, और इसी के लिए हैं।" },
    },
    gettingThrough: { title: "दिन निकालना भी गिना जाता है।", body: "अगले कुछ मिनट के लिए यहाँ कुछ छोटा-सा है, अगर चाहें।" },
    dawnNone: "हर छोटी चीज़ सूरज को थोड़ा ऊपर लाती है",
    dawnSome: (n) => `आज ${n} छोटी ${n === 1 ? "चीज़" : "चीज़ें"}`,
    dawnFull: "आज पूरा सूर्योदय",
    opening: "शुरुआत का सूर्योदय देखें",

    safeTonight: "चलिए, आज रात आपको सुरक्षित रखते हैं",
    safeToday: "चलिए, आज आपको सुरक्षित रखते हैं",
    safeWritten: "आपका सुरक्षा प्लान वही सूची है जो आपने ऐसे ही समय के लिए बनाई थी।",
    safeUnwritten: "सुरक्षा प्लान एक छोटी-सी सूची है, ऐसे ही समय के लिए। क़रीब पाँच मिनट लगते हैं, और यह अभी बन सकती है।",
    planOpen: "मेरा सुरक्षा प्लान खोलें",
    planMake: "मेरा सुरक्षा प्लान बनाएँ",
    textSomeone: "किसी को मैसेज करें",
    callLine: "अभी किसी लाइन को फ़ोन करें",

    heavyTitle: "किसी को बताने लायक",
    heavyLower: "इस हफ़्ते आने वाले दिन पिछले हफ़्ते से ज़्यादा अँधेरे लगे हैं।",
    heavyOften: "हाल में आपने एक से ज़्यादा बार बताया कि आगे का सोचना मुश्किल है।",
    heavyCarry: "इतना सब चुपचाप उठाना बहुत है। कोई दोस्त, काउंसलर या डॉक्टर इसे उठाने में साथ दे सकता है।",
    heavyNudge: (name) => `${name} को बताएँ कि कैसा चल रहा है`,
    heavyReach: "किसी से बात करें",
    heavyRonak: (ronak) => `${ronak} में ठीक से जाँच करें`,

    keepTitle: "आज के लिए आपने कुछ रखा था",
    keepLetter: (day) => `आपका अपना नोट, ${day} का`,
    keepBox: "आपके होप बॉक्स से",
    keepGood: (day) => `एक अच्छी बात, ${day}`,
    keepOpen: "मेरा होप बॉक्स खोलें",

    doors: "या इनमें से एक",
    breathe: "साँस लें",
    breatheSub: "सूरज के साथ एक मिनट",
    watch: "देखें",
    watchSub: "मुश्किल दिनों के लिए बातें और कहानियाँ",
    sit: "मेरे साथ बैठें",
    sitSub: "भारी बात कह दें। कोई नहीं पढ़ता",
    play: "खेलें",
    playSub: "कुत्ते बनाम बिल्लियाँ। आख़िर में सब दोस्त",
    again: "फिर से बताएँ",
    tell: "बताएँ, कैसा लग रहा है",
    langLabel: "इस पेज की भाषा",
  },
};

/** The app's language setting, as the language Home speaks. */
export function homeLang(appLang: string): HomeLang {
  return appLang === "en" || appLang === "hi" ? appLang : "hinglish";
}

/** Which greeting the hour calls for. */
export function dayPart(d: Date | null): DayPart {
  if (!d) return "hello";
  const h = d.getHours();
  if (h < 5) return "small";
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  if (h < 22) return "evening";
  return "late";
}

/** One language's lines, flattened in a fixed order. */
function flat(s: HomeStrings): string[] {
  const out: string[] = [];
  const add = (v: unknown) => {
    if (typeof v === "string") out.push(v);
    else if (v && typeof v === "object") Object.values(v).forEach(add);
  };
  for (const v of Object.values(s)) if (typeof v !== "function") add(v);
  out.push(s.sky(2, 5), s.dawnSome(1), s.dawnSome(3), s.heavyNudge("Dr Rao"), s.heavyRonak("Ronak"), s.keepLetter("3 Dec"), s.keepGood("3 Dec"));
  return out;
}

/** Every line, for the tests. */
export function allHomeWords(): { en: string; hinglish: string; hi: string }[] {
  const en = flat(HOME_STRINGS.en);
  const hinglish = flat(HOME_STRINGS.hinglish);
  const hi = flat(HOME_STRINGS.hi);
  return en.map((text, i) => ({ en: text, hinglish: hinglish[i], hi: hi[i] }));
}
