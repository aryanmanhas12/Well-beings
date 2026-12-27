/**
 * The words of the opening sunrise, and of keeping Arun on a home screen.
 *
 * The waiting sky says only what the owner asked for: nothing you write
 * leaves your phone, it is free, and a little surprise is coming. It never
 * describes the sunrise, in any language, because the sunrise is the
 * surprise. The line the sun leaves behind is in lib/introLines.ts.
 *
 * `OPEN` has to be complete in all three languages: the page carries every
 * one of them and shows the reader's from the first paint, before any
 * script has run (Say in components/haven/IntroDawn.tsx).
 */
import type { Words } from "./core";

export interface OpenWords {
  label: string;
  help: string;
  skip: string;
  gate: string;
  gateFree: string;
  gateHint: string;
  wake: string;
  quiet: string;
  back: string;
  first: string;
  backLine: string;
  firstLine: string;
  small: string;
  smallQuiet: string;
  comeIn: string;
}

export const OPEN: Words<OpenWords> & { hi: OpenWords } = {
  en: {
    label: "Welcome to Arun",
    help: "Need help now",
    skip: "Skip",
    gate: "Nothing you write leaves your phone.",
    gateFree: "And it's free. No account, nothing to sign up for.",
    gateHint: "Tap below, then wait for a little surprise.",
    wake: "Wake the sun",
    quiet: "Without music",
    back: "Welcome back.",
    first: "You made it here.",
    backLine: "The sun came up for you again.",
    firstLine: "That counts for something.",
    small: "This is a quiet place. Nothing here is a test.",
    smallQuiet: "Nothing here is a test. Nothing you write leaves your phone, and it's free.",
    comeIn: "Come in",
  },
  hinglish: {
    label: "Arun mein swagat hai",
    help: "Abhi help chahiye",
    skip: "Skip",
    gate: "Aapka likha kuch bhi is phone se bahar nahi jaata.",
    gateFree: "Aur yeh free hai. Na account, na sign up.",
    gateHint: "Neeche tap karo, phir ek chhota sa surprise.",
    wake: "Suraj ko jagao",
    quiet: "Bina music ke",
    back: "Phir se swagat hai.",
    first: "Yahan tak aana hi badi baat hai.",
    backLine: "Suraj aapke liye phir se uga.",
    firstLine: "Itna bhi bahut hai.",
    small: "Yeh ek shaant jagah hai. Yahan kuch bhi test nahi hai.",
    smallQuiet: "Yahan kuch bhi test nahi hai. Aapka likha phone se bahar nahi jaata, aur yeh free hai.",
    comeIn: "Andar aao",
  },
  hi: {
    label: "अरुण में स्वागत है",
    help: "अभी मदद चाहिए",
    skip: "छोड़ें",
    gate: "आपका लिखा कुछ भी इस फ़ोन से बाहर नहीं जाता।",
    gateFree: "और यह मुफ़्त है। न खाता, न साइन अप।",
    gateHint: "नीचे छुएँ, फिर एक छोटा-सा सरप्राइज़।",
    wake: "सूरज को जगाएँ",
    quiet: "बिना संगीत के",
    back: "फिर से स्वागत है।",
    first: "यहाँ तक आना ही बड़ी बात है।",
    backLine: "सूरज आपके लिए फिर से उगा।",
    firstLine: "इतना भी बहुत है।",
    small: "यह एक शांत जगह है। यहाँ कोई परीक्षा नहीं है।",
    smallQuiet: "यहाँ कोई परीक्षा नहीं है। आपका लिखा फ़ोन से बाहर नहीं जाता, और यह मुफ़्त है।",
    comeIn: "अंदर आएँ",
  },
};

/**
 * The steps name buttons on somebody's phone, so the button's own name stays
 * in English inside a Hinglish sentence, the way it is printed there.
 * *Stars* are bold, {share} is the drawing of iOS's Share button.
 */
export interface InstallWords {
  title: string;
  lede: string;
  install: string;
  notNow: string;
  doneTitle: string;
  done: string;
  row: string;
  rowOn: string;
  rowOff: string;
  ios: [string, string, string];
  inApp: [string, string, string];
  brave: string;
  firefox: string;
  edge: string;
  chrome: string;
  other: string;
}

export const INSTALL: Words<InstallWords> = {
  en: {
    title: "Keep Arun on your home screen",
    lede: "One tap away on a hard day, in its own quiet window. It works with no signal, and installing changes nothing about what it keeps: everything still stays on this phone.",
    install: "Install Arun",
    notNow: "Not now",
    doneTitle: "Arun is on your home screen",
    done: "Open it from there any time. Everything you keep stays on this phone, as before.",
    row: "Install Arun as an app",
    rowOn: "Installed. You're using the app right now.",
    rowOff: "Home screen, its own window, works offline.",
    ios: [
      "Tap *Share* {share} at the bottom of Safari (top right on iPad).",
      "Scroll down and choose *Add to Home Screen*.",
      "Tap *Add*. Arun appears on your home screen with the sunrise icon.",
    ],
    inApp: [
      "This page is open inside another app, which can't install anything.",
      "Tap the *⋯* menu and choose *Open in browser* (Chrome or Safari).",
      "Come back to this card there, and install from it.",
    ],
    brave: "In Brave: open the ☰ menu, then “Install Arun”. On Android it's ⋮ → “Add to Home screen”.",
    firefox: "Firefox on a computer can't install web apps; Chrome, Edge or Brave can. On Android: ⋮ → “Install”.",
    edge: "In Edge: ⋯ menu → Apps → “Install this site as an app”.",
    chrome: "In Chrome: the install icon at the right of the address bar, or ⋮ menu → “Add to Home screen” / “Install”.",
    other: "Look for “Install” or “Add to Home Screen” in your browser's menu.",
  },
  hinglish: {
    title: "Arun ko home screen par rakho",
    lede: "Mushkil din mein ek tap door, apni shaant window mein. Bina network ke bhi chalta hai, aur install karne se yeh nahi badalta ki kya kahan rehta hai: sab isi phone par.",
    install: "Arun install karo",
    notNow: "Abhi nahi",
    doneTitle: "Arun aapki home screen par hai",
    done: "Jab chaho wahin se kholo. Jo kuch aap rakho, pehle ki tarah isi phone par rehta hai.",
    row: "Arun ko app ki tarah install karo",
    rowOn: "Install ho chuka hai. Abhi app hi khuli hai.",
    rowOff: "Home screen par, apni window mein, offline bhi.",
    ios: [
      "Safari mein neeche *Share* {share} par tap karo (iPad par upar, daayin taraf).",
      "Neeche scroll karke *Add to Home Screen* chuno.",
      "*Add* par tap karo. Arun sunrise wale icon ke saath home screen par aa jaata hai.",
    ],
    inApp: [
      "Yeh page kisi doosri app ke andar khula hai, jahan se kuch install nahi hota.",
      "*⋯* menu par tap karo aur *Open in browser* chuno (Chrome ya Safari).",
      "Wahan isi card par wapas aao, aur wahin se install karo.",
    ],
    brave: "Brave mein: ☰ menu kholo, phir “Install Arun”. Android par ⋮ → “Add to Home screen”.",
    firefox: "Computer par Firefox se web app install nahi hota; Chrome, Edge ya Brave se hota hai. Android par: ⋮ → “Install”.",
    edge: "Edge mein: ⋯ menu → Apps → “Install this site as an app”.",
    chrome: "Chrome mein: address bar ke daayin taraf install wala icon, ya ⋮ menu → “Add to Home screen” / “Install”.",
    other: "Apne browser ke menu mein “Install” ya “Add to Home Screen” dhoondho.",
  },
};
