/**
 * The words of Talk: the lines, a message to someone you know, the care
 * team, and Ronak.
 *
 * Two things here are promises and not copy, so they are the same promise in
 * every language, and changing one means changing the privacy page and the
 * terms with it (docs/CARE-INTEGRATION.md): the app sends nothing by itself,
 * and every word is seen before it is sent.
 *
 * The messages are the person's own voice, to somebody they know. In Hindi
 * that is where gender creeps in from both sides (the writer's and the
 * reader's), so "Could you check in on me later?" is "haal pooch lena", the
 * request form, and never "poochoge".
 */
import type { CareRole } from "../haven";
import type { Words } from "./core";

export interface TalkWords {
  room: string;
  lede: string;
  linesTitle: string;
  linesLede: string;
  where: string;
  more: string;

  msgTitle: string;
  msgLede: string;
  msgIdeas: string;
  /** Four openings to borrow. */
  msgs: [string, string, string, string];
  msgLabel: string;
  send: string;
  whatsapp: string;
  sms: string;
  copied: string;

  careTitle: string;
  roles: Record<CareRole, { mine: string; theirs: string }>;
  careWith: (name: string, theirs: string, day: string) => string;
  careSend: (name: string) => string;
  careHide: string;
  edit: string;
  remove: string;
  nudge: string;
  careNote: string;

  formLede: string;
  formName: string;
  formRole: string;
  formPhone: string;
  formEmail: string;
  optional: string;
  agree: string;
  save: string;
  cancel: string;

  noteLabel: string;
  noteExample: string;
  /** Under anything written to a person that sounds like danger. They may
      read it tomorrow, so it must never be waited for. */
  noteNow: (name: string) => string;
  exactly: (name: string) => string;
  /** Said only outside English: the summary itself is for a clinician. */
  inEnglish: string;
  preview: string;
  sendNow: string;
  text: (name: string) => string;
  email: (name: string) => string;
  saveFile: string;
  sent: string;
  copiedSummary: string;
  savedFile: string;

  ronakTitle: string;
  ronakBody: (ronak: string) => string;
  ronakOpen: (ronak: string) => string;
  planOpen: string;
  planMake: string;
}

export const TALK: Words<TalkWords> = {
  en: {
    room: "Talk",
    lede: "You don't have to explain yourself to anyone here. These are people who want to hear from you.",
    linesTitle: "Talk to someone now",
    linesLede: "Free, confidential, and there for any level of not okay.",
    where: "Where you are",
    more: "More places to find help",

    msgTitle: "Message someone you know",
    msgLede: "The first sentence is the hardest part, so here are some to borrow. Edit freely.",
    msgIdeas: "Message ideas",
    msgs: [
      "Hey, I'm having a really hard day. Could you check in on me later?",
      "I'm not doing great right now. Can we talk tonight?",
      "Could you stay on the phone with me for a bit? I don't want to be alone right now.",
      "No need to fix anything, I just wanted someone to know I'm struggling.",
    ],
    msgLabel: "Your message",
    send: "Send it",
    whatsapp: "WhatsApp",
    sms: "Text message",
    copied: "Copied. Paste it into any chat.",

    careTitle: "Your care team",
    roles: {
      therapist: { mine: "My therapist or counsellor", theirs: "your therapist or counsellor" },
      doctor: { mine: "My doctor or psychiatrist", theirs: "your doctor or psychiatrist" },
      trusted: { mine: "Someone I trust", theirs: "someone you trust" },
    },
    careWith: (name, theirs, day) => `${name}, ${theirs}. Agreed on ${day}.`,
    careSend: (name) => `Send ${name} my summary`,
    careHide: "Hide the summary",
    edit: "Edit",
    remove: "Remove",
    nudge: "Offer to send it when things have been heavy for a while",
    careNote:
      "Ronak is working toward connecting people with mental-health professionals directly. If that arrives, it will ask you here first and say exactly what it would share. Until then, and always, nothing leaves this phone unless you send it.",

    formLede:
      "If you see a counsellor or a doctor, or have someone you trust, you can add them here. Then, whenever you choose, the app writes a short summary of your check-ins for you to send them: how the days have been, how the future's looked, and whether you've had thoughts of suicide. You see every word first.",
    formName: "Their name",
    formRole: "Who they are",
    formPhone: "Phone, for a text",
    formEmail: "Email",
    optional: "(optional)",
    agree: "I understand the app never sends anything by itself. It prepares a summary, and I decide whether to send it.",
    save: "Save",
    cancel: "Cancel",

    noteLabel: "Anything you want to add?",
    noteExample: "e.g. Exams start next week and I’m not sleeping…",
    noteNow: (name) => `${name || "They"} may not read this today. If you're thinking about ending your life, please don't wait for a reply. Use one of these now.`,
    exactly: (name) => `Exactly what ${name} will see`,
    inEnglish: "",
    preview: "Summary preview",
    sendNow: "Send",
    text: (name) => `Text ${name}`,
    email: (name) => `Email ${name}`,
    saveFile: "Save as a file",
    sent: "Sent from your share sheet.",
    copiedSummary: "Copied. Paste it into a message to them.",
    savedFile: "Saved to your downloads.",

    ronakTitle: "A proper check, when you want one",
    ronakBody: (ronak) =>
      `${ronak} runs the questionnaires doctors use for mood and anxiety, privately on your phone, in six languages, and tells you what a score means and what to do next. It's a separate app; nothing you wrote here goes with you.`,
    ronakOpen: (ronak) => `Open ${ronak}`,
    planOpen: "Open my safety plan",
    planMake: "Make a safety plan",
  },
  hinglish: {
    room: "Baat karo",
    lede: "Yahan kisi ko safai dene ki zaroorat nahi. Yeh woh log hain jo aapse sunna chahte hain.",
    linesTitle: "Abhi kisi se baat karo",
    linesLede: "Free aur confidential. Thoda sa bhi theek na lage, toh call kiya ja sakta hai.",
    where: "Aapka desh",
    more: "Madad dhoondhne ki aur jagahein",

    msgTitle: "Kisi apne ko message karo",
    msgLede: "Pehla vaakya sabse mushkil hota hai, isliye kuch yahan taiyaar hain. Jaise chaho badlo.",
    msgIdeas: "Message ke ideas",
    msgs: [
      "Hey, aaj ka din bahut mushkil hai. Baad mein ek baar haal pooch lena?",
      "Abhi theek nahi lag raha. Aaj raat baat ho sakti hai?",
      "Thodi der phone par ruk jao? Abhi akele nahi rehna.",
      "Kuch fix nahi karna hai. Bas kisi ko batana tha ki abhi mushkil chal rahi hai.",
    ],
    msgLabel: "Aapka message",
    send: "Bhejo",
    whatsapp: "WhatsApp",
    sms: "SMS",
    copied: "Copy ho gaya. Kisi bhi chat mein paste karo.",

    careTitle: "Aapki care team",
    roles: {
      therapist: { mine: "Therapist ya counsellor", theirs: "therapist ya counsellor" },
      doctor: { mine: "Doctor ya psychiatrist", theirs: "doctor ya psychiatrist" },
      trusted: { mine: "Koi jis par bharosa hai", theirs: "jin par aapko bharosa hai" },
    },
    careWith: (name, theirs, day) => `${name}, ${theirs}. ${day} ko tay hua.`,
    careSend: (name) => `${name} ko meri summary bhejo`,
    careHide: "Summary chhupao",
    edit: "Badlo",
    remove: "Hatao",
    nudge: "Jab kaafi time se bhaari chal raha ho, toh bhejne ke liye mujhse poocho",
    careNote:
      "Ronak logon ko seedhe mental health professionals se jodne par kaam kar raha hai. Jab yeh aayega, toh pehle yahin poocha jayega aur saaf bataya jayega ki kya share hoga. Tab tak, aur hamesha, is phone se kuch bhi tabhi jaata hai jab aap bhejo.",

    formLede:
      "Agar koi counsellor, doctor ya bharose ka insaan hai, toh unhe yahan jodo. Phir jab chaho, app aapke check-ins ki ek chhoti summary likh deta hai, unhe bhejne ke liye: din kaise rahe, aage ka kaisa laga, aur suicide ke khayal aaye ya nahi. Bhejne se pehle har shabd aapke saamne hota hai.",
    formName: "Unka naam",
    formRole: "Woh kaun hain",
    formPhone: "Phone, SMS ke liye",
    formEmail: "Email",
    optional: "(zaroori nahi)",
    agree: "Mujhe pata hai ki app khud se kabhi kuch nahi bhejta. Woh summary banata hai, aur use bhejna ya na bhejna mere haath mein hai.",
    save: "Save karo",
    cancel: "Rehne do",

    noteLabel: "Kuch aur jodna hai?",
    noteExample: "jaise: Agle hafte exams hain aur neend nahi aa rahi…",
    noteNow: (name) => `Ho sakta hai ${name || "woh"} yeh aaj na padh payein. Agar apni zindagi khatam karne ke khayal aa rahe hain, toh jawab ka intezaar mat karo. Abhi inme se kisi ek se madad lo.`,
    exactly: (name) => `${name} ko bilkul yahi dikhega`,
    inEnglish: "Summary English mein hai, taaki koi bhi doctor ise padh sake.",
    preview: "Summary ka preview",
    sendNow: "Bhejo",
    text: (name) => `${name} ko SMS karo`,
    email: (name) => `${name} ko email karo`,
    saveFile: "File bana kar save karo",
    sent: "Share menu se bhej diya.",
    copiedSummary: "Copy ho gaya. Unke message mein paste karo.",
    savedFile: "Downloads mein save ho gaya.",

    ronakTitle: "Ek proper check, jab mann ho",
    ronakBody: (ronak) =>
      `${ronak} mein woh sawaal hain jo doctors mood aur anxiety ke liye poochte hain. Sab kuch aapke phone par private rehta hai, chhe bhashaon mein, aur woh batata hai ki score ka matlab kya hai aur aage kya karna hai. Yeh alag app hai; yahan likha kuch bhi saath nahi jaata.`,
    ronakOpen: (ronak) => `${ronak} kholo`,
    planOpen: "Mera safety plan kholo",
    planMake: "Safety plan banao",
  },
  hi: {
    room: "बात करें",
    lede: "यहाँ किसी को सफ़ाई देने की ज़रूरत नहीं। ये वे लोग हैं जो आपसे सुनना चाहते हैं।",
    linesTitle: "अभी किसी से बात करें",
    linesLede: "मुफ़्त और गोपनीय। थोड़ा भी ठीक न लगे, तो फ़ोन किया जा सकता है।",
    where: "आपका देश",
    more: "मदद ढूँढने की और जगहें",

    msgTitle: "किसी अपने को मैसेज करें",
    msgLede: "पहला वाक्य सबसे मुश्किल होता है, इसलिए कुछ यहाँ तैयार हैं। जैसे चाहें बदलें।",
    msgIdeas: "मैसेज के सुझाव",
    msgs: [
      "सुनो, आज का दिन बहुत मुश्किल है। बाद में एक बार हाल पूछ लेना?",
      "अभी ठीक नहीं लग रहा। आज रात बात हो सकती है?",
      "थोड़ी देर फ़ोन पर रुक जाओ? अभी अकेले नहीं रहना है।",
      "कुछ ठीक नहीं करना है। बस किसी को बताना था कि अभी मुश्किल चल रही है।",
    ],
    msgLabel: "आपका मैसेज",
    send: "भेजें",
    whatsapp: "वॉट्सऐप",
    sms: "एसएमएस",
    copied: "कॉपी हो गया। किसी भी चैट में चिपकाएँ।",

    careTitle: "आपकी देखभाल टीम",
    roles: {
      therapist: { mine: "थेरेपिस्ट या काउंसलर", theirs: "थेरेपिस्ट या काउंसलर" },
      doctor: { mine: "डॉक्टर या मनोचिकित्सक", theirs: "डॉक्टर या मनोचिकित्सक" },
      trusted: { mine: "कोई जिस पर भरोसा है", theirs: "जिन पर आपको भरोसा है" },
    },
    careWith: (name, theirs, day) => `${name}, ${theirs}। ${day} को तय हुआ।`,
    careSend: (name) => `${name} को मेरा सारांश भेजें`,
    careHide: "सारांश छिपाएँ",
    edit: "बदलें",
    remove: "हटाएँ",
    nudge: "जब काफ़ी समय से भारी चल रहा हो, तो भेजने के लिए मुझसे पूछें",
    careNote:
      "Ronak लोगों को सीधे मानसिक स्वास्थ्य विशेषज्ञों से जोड़ने पर काम कर रहा है। जब यह आएगा, तो पहले यहीं पूछा जाएगा और साफ़ बताया जाएगा कि क्या साझा होगा। तब तक, और हमेशा, इस फ़ोन से कुछ भी तभी जाता है जब आप भेजें।",

    formLede:
      "अगर कोई काउंसलर, डॉक्टर या भरोसे का इंसान है, तो उन्हें यहाँ जोड़ें। फिर जब चाहें, ऐप आपके चेक-इन का एक छोटा सारांश लिख देता है, उन्हें भेजने के लिए: दिन कैसे रहे, आगे का कैसा लगा, और आत्महत्या के ख़याल आए या नहीं। भेजने से पहले हर शब्द आपके सामने होता है।",
    formName: "उनका नाम",
    formRole: "वे कौन हैं",
    formPhone: "फ़ोन, एसएमएस के लिए",
    formEmail: "ईमेल",
    optional: "(ज़रूरी नहीं)",
    agree: "मुझे पता है कि ऐप ख़ुद से कभी कुछ नहीं भेजता। वह सारांश बनाता है, और उसे भेजना या न भेजना मेरे हाथ में है।",
    save: "सहेजें",
    cancel: "रहने दें",

    noteLabel: "कुछ और जोड़ना है?",
    noteExample: "जैसे: अगले हफ़्ते परीक्षा है और नींद नहीं आ रही…",
    noteNow: (name) => `हो सकता है ${name || "वे"} यह आज न पढ़ पाएँ। अगर अपनी ज़िंदगी ख़त्म करने के ख़याल आ रहे हैं, तो जवाब का इंतज़ार न करें। अभी इनमें से किसी एक से मदद लें।`,
    exactly: (name) => `${name} को ठीक यही दिखेगा`,
    inEnglish: "सारांश अंग्रेज़ी में है, ताकि कोई भी डॉक्टर इसे पढ़ सके।",
    preview: "सारांश की झलक",
    sendNow: "भेजें",
    text: (name) => `${name} को एसएमएस करें`,
    email: (name) => `${name} को ईमेल करें`,
    saveFile: "फ़ाइल बनाकर सहेजें",
    sent: "शेयर मेन्यू से भेज दिया।",
    copiedSummary: "कॉपी हो गया। उनके मैसेज में चिपकाएँ।",
    savedFile: "डाउनलोड में सहेज लिया गया।",

    ronakTitle: "एक पूरी जाँच, जब मन हो",
    ronakBody: (ronak) =>
      `${ronak} में वे सवाल हैं जो डॉक्टर मनोदशा और चिंता के लिए पूछते हैं। सब कुछ आपके फ़ोन पर निजी रहता है, छह भाषाओं में, और वह बताता है कि स्कोर का मतलब क्या है और आगे क्या करना है। यह अलग ऐप है; यहाँ लिखा कुछ भी साथ नहीं जाता।`,
    ronakOpen: (ronak) => `${ronak} खोलें`,
    planOpen: "मेरा सुरक्षा प्लान खोलें",
    planMake: "सुरक्षा प्लान बनाएँ",
  },
};
