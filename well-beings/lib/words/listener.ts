/**
 * The words around "Sit with me": the frame, the one card under a reply, and
 * the choice about AI. What it says back is in lib/words/replies.ts.
 *
 * Two sentences here are promises, so they are the same promise in every
 * language, and the privacy page says them too: nobody reads this, and it is
 * gone when it is closed. What the AI question says is consent to words
 * leaving the phone; it is never shortened in translation.
 *
 * The frame follows Settings. The card follows the conversation: someone who
 * never opened Settings and types in Hinglish is answered in Hinglish, and
 * the sentence above the phone numbers should not switch back to English.
 */
import type { Words } from "./core";

export interface ListenerWords {
  title: string;
  close: string;
  inputLabel: string;
  placeholder: string;
  /** The button on the phone. Not "Send": nothing is sent. */
  say: string;
  /** The button once AI replies are on, when it is. */
  send: string;
  person: string;
  /** What is promised, at the top of the conversation. */
  foot: string;
  /** What the group of ready first lines is called, for a screen reader. */
  startsLabel: string;
  /** Six first lines to tap, for a mind too full to find one. Tapping one is
      the same as writing it, so each has to be understood by lib/listener.ts
      in its own language; the last is a way to those numbers with no typing.
      Tested in scripts/test-listener.mjs. */
  starts: string[];

  /** After a plain statement of wanting to die or not feeling safe. */
  now: string;
  /** The same numbers, when it is somebody else who is in danger. */
  other: string;
  /** After "somebody is hurting me". */
  harm: string;
  /** Panic or a chest that hurts: the emergency number stands first. */
  body: string;
  /** After hopelessness, or when a person was asked for. */
  gentle: string;
  /** The same where there is no number to press, only directories. */
  nowFind: string;
  bodyFind: string;
  find: string;

  ronak: (ronak: string) => string;
  openRonak: (ronak: string) => string;
  minute: string;

  aiOffer: string;
  aiOn: string;
  aiOff: string;
  aiAsk: string;
  aiYes: string;
  aiNo: string;
  aiFailed: string;
}

export const LISTENER: Words<ListenerWords> = {
  en: {
    title: "Sit with me",
    close: "Close",
    inputLabel: "What is on your mind",
    placeholder: "Say it or type it…",
    say: "Say it",
    send: "Send",
    person: "Talk to a person instead",
    foot: "Replies are written in advance and chosen on this phone. Nobody reads this, and it is gone when you close it.",
    startsLabel: "Some ways to start",
    starts: ["I can't sleep", "I feel alone", "My mind won't stop", "I'm so tired", "I don't know what to do", "Someone is hurting me"],

    now: "Please talk to a person right now. These lines are free.",
    other: "You can call these about someone else, and ask what to do.",
    harm: "If someone is hurting you, these numbers are for exactly that.",
    body: "For an emergency, the first number. To talk, the others.",
    gentle: "Real people answer these, and they're free. You don't have to be in danger to call.",
    nowFind: "Please talk to a person right now. These sites list the helplines in your country.",
    bodyFind: "Call your local emergency number first. These sites list the helplines in your country.",
    find: "These sites list the helplines in your country. You don't have to be in danger to call one.",

    ronak: (ronak) =>
      `If this has been sitting with you for a while, ${ronak} can help you look at it more closely. It is private, free, and a proper check rather than a chat.`,
    openRonak: (ronak) => `Open ${ronak}`,
    minute: "Want to take one minute with this? Sort what's in your hands from what isn't, and leave with one small move.",

    aiOffer: "Talk to an AI listener instead",
    aiOn: "AI replies are on. What you write is sent through Arun's relay to Anthropic (Claude) to write a reply. Arun keeps none of it.",
    aiOff: "Switch back to on-phone replies",
    aiAsk:
      "An AI listener writes its replies live. To do that, what you write leaves this phone: it goes through Arun's relay, which stores nothing, to Anthropic, which processes it under its API privacy terms. It is not a therapist and it is not a person.",
    aiYes: "Turn on AI replies",
    aiNo: "Keep it on my phone",
    aiFailed: "The AI listener could not be reached, so this reply was chosen on your phone.",
  },
  hinglish: {
    title: "Mere saath baitho",
    close: "Band karo",
    inputLabel: "Mann mein kya hai",
    placeholder: "Bolo ya likho…",
    say: "Keh do",
    send: "Bhejo",
    person: "Kisi insaan se baat karo",
    foot: "Jawab pehle se likhe hue hain aur isi phone par chune jaate hain. Yeh koi nahi padhta, aur band karte hi sab mit jaata hai.",
    startsLabel: "Shuru karne ke liye kuch lines",
    starts: ["Neend nahi aati", "Akelapan lagta hai", "Dimaag nahi rukta", "Bahut thakaan hai", "Kuch samajh nahi aa raha", "Koi mujhe hurt kar raha hai"],

    now: "Please abhi kisi insaan se baat karo. Yeh lines free hain.",
    other: "In numbers par kisi aur ke liye bhi call karo, aur poochho ki kya karna hai.",
    harm: "Agar koi aapko hurt kar raha hai, toh yeh numbers isi ke liye hain.",
    body: "Emergency ho toh pehla number. Baat karni ho toh baaki.",
    gentle: "In numbers par asli log baat karte hain, aur yeh free hain. Call karne ke liye khatre mein hona zaroori nahi.",
    nowFind: "Please abhi kisi insaan se baat karo. In sites par aapke desh ki helplines milengi.",
    bodyFind: "Pehle apne desh ke emergency number par call karo. In sites par aapke desh ki helplines milengi.",
    find: "In sites par aapke desh ki helplines milengi. Call karne ke liye khatre mein hona zaroori nahi.",

    ronak: (ronak) =>
      `Agar yeh kaafi waqt se chal raha hai, toh ${ronak} ise gaur se dekhne mein madad karta hai. Yeh private aur free hai, aur chat nahi, ek proper check hai.`,
    openRonak: (ronak) => `${ronak} kholo`,
    minute: "Iske saath ek minute lena hai? Kya haath mein hai aur kya nahi, yeh alag karo, aur ek chhota kadam lekar niklo.",

    aiOffer: "Iski jagah AI listener se baat karo",
    aiOn: "AI ke jawab on hain. Aapka likha Arun ke relay se hokar Anthropic (Claude) ko jaata hai, jo jawab likhta hai. Arun usme se kuch nahi rakhta.",
    aiOff: "Wapas phone wale jawab par jao",
    aiAsk:
      "AI listener apne jawab usi waqt likhta hai. Iske liye aapka likha is phone se bahar jaata hai: pehle Arun ke relay se, jo kuch save nahi karta, phir Anthropic ko, jo use apni API privacy terms ke hisaab se process karta hai. Yeh therapist nahi hai, aur insaan bhi nahi hai.",
    aiYes: "AI ke jawab on karo",
    aiNo: "Isi phone par rehne do",
    aiFailed: "AI listener tak baat nahi pahunchi, isliye yeh jawab aapke phone par chuna gaya.",
  },
  hi: {
    title: "मेरे साथ बैठें",
    close: "बंद करें",
    inputLabel: "मन में क्या है",
    placeholder: "बोलें या लिखें…",
    say: "कह दें",
    send: "भेजें",
    person: "किसी इंसान से बात करें",
    foot: "जवाब पहले से लिखे हुए हैं और इसी फ़ोन पर चुने जाते हैं। यह कोई नहीं पढ़ता, और बंद करते ही सब मिट जाता है।",
    startsLabel: "शुरू करने के लिए कुछ वाक्य",
    starts: ["नींद नहीं आ रही", "अकेलापन लगता है", "दिमाग़ रुकता ही नहीं", "बहुत थकान है", "कुछ समझ नहीं आ रहा", "कोई मुझे चोट पहुँचा रहा है"],

    now: "कृपया अभी किसी इंसान से बात करें। ये लाइनें मुफ़्त हैं।",
    other: "इन नंबरों पर किसी और के लिए भी फ़ोन करें, और पूछें कि क्या करना है।",
    harm: "अगर कोई आपको चोट पहुँचा रहा है, तो ये नंबर इसी के लिए हैं।",
    body: "आपातकाल हो तो पहला नंबर। बात करनी हो तो बाकी नंबर।",
    gentle: "इन नंबरों पर असली लोग बात करते हैं, और ये मुफ़्त हैं। फ़ोन करने के लिए ख़तरे में होना ज़रूरी नहीं।",
    nowFind: "कृपया अभी किसी इंसान से बात करें। इन साइटों पर आपके देश की हेल्पलाइनें मिलेंगी।",
    bodyFind: "पहले अपने देश के आपातकालीन नंबर पर फ़ोन करें। इन साइटों पर आपके देश की हेल्पलाइनें मिलेंगी।",
    find: "इन साइटों पर आपके देश की हेल्पलाइनें मिलेंगी। फ़ोन करने के लिए ख़तरे में होना ज़रूरी नहीं।",

    ronak: (ronak) =>
      `अगर यह काफ़ी वक़्त से चल रहा है, तो ${ronak} इसे ग़ौर से देखने में मदद करता है। यह निजी और मुफ़्त है, और चैट नहीं, एक ठीक से की गई जाँच है।`,
    openRonak: (ronak) => `${ronak} खोलें`,
    minute: "इसके साथ एक मिनट लेना है? क्या हाथ में है और क्या नहीं, यह अलग करें, और एक छोटा क़दम लेकर निकलें।",

    aiOffer: "इसकी जगह AI श्रोता से बात करें",
    aiOn: "AI के जवाब चालू हैं। आपका लिखा Arun के रिले से होकर Anthropic (Claude) को जाता है, जो जवाब लिखता है। Arun उसमें से कुछ नहीं रखता।",
    aiOff: "वापस फ़ोन वाले जवाबों पर जाएँ",
    aiAsk:
      "AI श्रोता अपने जवाब उसी वक़्त लिखता है। इसके लिए आपका लिखा इस फ़ोन से बाहर जाता है: पहले Arun के रिले से, जो कुछ सहेजता नहीं, फिर Anthropic को, जो उसे अपनी API गोपनीयता शर्तों के तहत प्रोसेस करता है। यह थेरेपिस्ट नहीं है, और इंसान भी नहीं है।",
    aiYes: "AI के जवाब चालू करें",
    aiNo: "इसी फ़ोन पर रहने दें",
    aiFailed: "AI श्रोता तक बात नहीं पहुँची, इसलिए यह जवाब आपके फ़ोन पर चुना गया।",
  },
};
