/**
 * The words of the frame: the three tabs, the way back, the header, the
 * footer's links, the message for someone arriving from Ronak, and what is
 * said when a part cannot be fetched.
 *
 * "Mera" and not "Main": the tab is what is mine, and "main" in Roman
 * letters reads as the English word. The logo, "arun", is never translated.
 */
import type { Words } from "./core";

export interface ShellWords {
  nav: string;
  home: string;
  me: string;
  talk: string;
  goHome: string;
  settings: string;
  music: string;
  musicOn: string;
  musicOff: string;

  siteNav: string;
  guides: string;
  lines: string;
  about: string;
  privacy: string;
  terms: string;

  fromRonak: (ronak: string) => string;
  /** By the band Ronak passed: nothing, a little, something, a lot. */
  bands: [string, string, string, string];
  bandTalk: string;
  bandCheck: string;
  close: string;
  dismiss: string;

  loading: string;
  loadingCity: string;
  offlineTitle: string;
  offlineBody: string;
  retry: string;
  backToWatch: string;
  backToHome: string;
}

export const SHELL: Words<ShellWords> = {
  en: {
    nav: "Safe place",
    home: "Home",
    me: "Me",
    talk: "Talk",
    goHome: "Arun, go to your safe place",
    settings: "Settings",
    music: "Music",
    musicOn: "Music is on. Tap to turn it off.",
    musicOff: "Music is off. Tap to turn it on.",

    siteNav: "Arun site",
    guides: "Guides",
    lines: "Support lines",
    about: "About",
    privacy: "Privacy",
    terms: "Terms",

    fromRonak: (ronak) => `Welcome over from ${ronak}`,
    bands: [
      "Nothing flagged there. This is a good place to keep a little of today.",
      "A little worth watching. Checking in here for a few days can show you how it moves.",
      "That screen showed something worth paying attention to. A safety plan and a few people to call are good things to have ready.",
      "That result is worth taking seriously, and you don't have to act on it alone. Support is one tap away, whenever you want it.",
    ],
    bandTalk: "Talk to someone",
    bandCheck: "Check in here",
    close: "Close",
    dismiss: "Dismiss this message",

    loading: "Loading…",
    loadingCity: "Loading the city…",
    offlineTitle: "This part needs a connection the first time",
    offlineBody:
      "You're offline, and this part of Arun hasn't been saved to your phone yet. Your safety plan, your people and the helpline numbers work offline.",
    retry: "Try again",
    backToWatch: "Back to Watch",
    backToHome: "Back to Home",
  },
  hinglish: {
    nav: "Safe jagah",
    home: "Home",
    me: "Mera",
    talk: "Baat karo",
    goHome: "Arun, apni safe jagah par jao",
    settings: "Settings",
    music: "Music",
    musicOn: "Music chal raha hai. Band karne ke liye tap karo.",
    musicOff: "Music band hai. Chalane ke liye tap karo.",

    siteNav: "Arun ke page",
    guides: "Guides",
    lines: "Helplines",
    about: "Arun ke baare mein",
    privacy: "Privacy",
    terms: "Terms",

    fromRonak: (ronak) => `${ronak} se yahan swagat hai`,
    bands: [
      "Wahan kuch khaas nahi dikha. Aaj ka thoda sa yahan sambhal kar rakho.",
      "Thoda dhyaan dene layak hai. Kuch din yahan check in karne se dikhega ki yeh kaise badalta hai.",
      "Us check mein kuch aisa dikha jis par dhyaan dena chahiye. Ek safety plan, aur kuch log jinhe call kiya ja sake, taiyaar rakhna achha hai.",
      "Us result ko halke mein nahi lena chahiye, aur yeh akele nahi karna hai. Madad ek tap door hai, jab bhi chaho.",
    ],
    bandTalk: "Kisi se baat karo",
    bandCheck: "Yahan check in karo",
    close: "Band karo",
    dismiss: "Yeh message hatao",

    loading: "Aa raha hai…",
    loadingCity: "Sheher aa raha hai…",
    offlineTitle: "Is hisse ko pehli baar internet chahiye",
    offlineBody:
      "Abhi internet nahi hai, aur Arun ka yeh hissa is phone par save nahi hua hai. Aapka safety plan, aapke log aur helpline numbers bina internet ke bhi khulte hain.",
    retry: "Phir se try karo",
    backToWatch: "Wapas Dekho par",
    backToHome: "Wapas Home par",
  },
  hi: {
    nav: "सुरक्षित जगह",
    home: "होम",
    me: "मेरा",
    talk: "बात करें",
    goHome: "अरुण, अपनी सुरक्षित जगह पर जाएँ",
    settings: "सेटिंग",
    music: "संगीत",
    musicOn: "संगीत चल रहा है। बंद करने के लिए छुएँ।",
    musicOff: "संगीत बंद है। चलाने के लिए छुएँ।",

    siteNav: "अरुण के पेज",
    guides: "गाइड",
    lines: "हेल्पलाइन",
    about: "अरुण के बारे में",
    privacy: "निजता",
    terms: "शर्तें",

    fromRonak: (ronak) => `${ronak} से यहाँ स्वागत है`,
    bands: [
      "वहाँ कुछ ख़ास नहीं दिखा। आज का थोड़ा-सा यहाँ सँभालकर रखें।",
      "थोड़ा ध्यान देने लायक है। कुछ दिन यहाँ चेक-इन करने से दिखेगा कि यह कैसे बदलता है।",
      "उस जाँच में कुछ ऐसा दिखा जिस पर ध्यान देना चाहिए। एक सुरक्षा प्लान, और कुछ लोग जिन्हें फ़ोन किया जा सके, तैयार रखना अच्छा है।",
      "उस नतीजे को हल्के में नहीं लेना चाहिए, और यह अकेले नहीं करना है। मदद एक टैप दूर है, जब भी चाहें।",
    ],
    bandTalk: "किसी से बात करें",
    bandCheck: "यहाँ चेक-इन करें",
    close: "बंद करें",
    dismiss: "यह संदेश हटाएँ",

    loading: "आ रहा है…",
    loadingCity: "शहर आ रहा है…",
    offlineTitle: "इस हिस्से को पहली बार इंटरनेट चाहिए",
    offlineBody:
      "अभी इंटरनेट नहीं है, और अरुण का यह हिस्सा इस फ़ोन पर सहेजा नहीं गया है। आपका सुरक्षा प्लान, आपके लोग और हेल्पलाइन नंबर बिना इंटरनेट के भी खुलते हैं।",
    retry: "फिर से कोशिश करें",
    backToWatch: "वापस देखें पर",
    backToHome: "वापस होम पर",
  },
};
