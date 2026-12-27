/**
 * The words on Ooh's own buttons, most of them only heard. What Ooh says is
 * in lib/oohScript.ts.
 */
import type { Words } from "./core";

export interface OohWords {
  guide: string;
  narrating: string;
  putAway: string;
  hide: string;
  hear: string;
  closeBar: string;
  closeBubble: string;
  next: string;
  gotIt: string;
  says: (line: string) => string;
}

export const OOH: Words<OohWords> = {
  en: {
    guide: "Ooh, your guide",
    narrating: "Ooh, narrating this page",
    putAway: "Ooh, your guide. Put the narration away",
    hide: "Ooh, your guide. Hide what Ooh says",
    hear: "Ooh, your guide. Hear what Ooh says",
    closeBar: "Put Ooh's narration away",
    closeBubble: "Close what Ooh is saying",
    next: "Next",
    gotIt: "Got it",
    says: (line) => `Ooh says: ${line}`,
  },
  hinglish: {
    guide: "Ooh, aapka guide",
    narrating: "Ooh is page ke baare mein bata raha hai",
    putAway: "Ooh, aapka guide. Yeh baatein hatao",
    hide: "Ooh, aapka guide. Ooh ki baat chhupao",
    hear: "Ooh, aapka guide. Ooh ki baat suno",
    closeBar: "Ooh ki baatein hatao",
    closeBubble: "Ooh ki baat band karo",
    next: "Aage",
    gotIt: "Theek hai",
    says: (line) => `Ooh: ${line}`,
  },
  hi: {
    guide: "ऊह, आपका गाइड",
    narrating: "ऊह इस पेज के बारे में बता रहा है",
    putAway: "ऊह, आपका गाइड। ये बातें हटाएँ",
    hide: "ऊह, आपका गाइड। ऊह की बात छिपाएँ",
    hear: "ऊह, आपका गाइड। ऊह की बात सुनें",
    closeBar: "ऊह की बातें हटाएँ",
    closeBubble: "ऊह की बात बंद करें",
    next: "आगे",
    gotIt: "ठीक है",
    says: (line) => `ऊह: ${line}`,
  },
};
