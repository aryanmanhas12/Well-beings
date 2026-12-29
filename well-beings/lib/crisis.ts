/**
 * Does what someone just wrote sound like they may be in danger?
 *
 * This is deliberately NOT a screener and not a risk score. It is a small,
 * readable word check, run on the phone, whose only job is to make sure the
 * helplines are offered to someone who has just written something
 * frightening, instead of the app silently filing the words away. It runs on
 * "Sit with me", the hope box, good things, the note, the hope path, the
 * journal and the typed answers in the wellbeing check. Nothing it finds is
 * stored or sent, and nobody is told.
 *
 * False alarms are acceptable: the cost is a card that can be closed. A miss
 * is not. A list of phrases will still miss some, always, which is why the
 * numbers also sit on every screen without anyone having to say the words.
 *
 * WHY THIS IS ITS OWN FILE (December 2026)
 *
 * It used to be a dozen patterns at the end of journal.ts, in English with
 * one line of Hindi. Probed with 21 plain statements in the three ways
 * people here type, it missed 11, among them "ending my life" and "zindagi
 * khatam karna", which is the wording of the app's own question in Hinglish.
 * People in this region write feelings in a mix of the two languages, in
 * Roman letters, with no fixed spelling, and a check built on English alone
 * does not see it.
 *
 * HOW IT WORKS
 *
 *   1. Spell Devanagari out in Roman letters, so there is one set of
 *      patterns for both scripts, and for a sentence that mixes them.
 *   2. Tidy: lower case, no punctuation, "nahiiii" becomes "nahii", and
 *      letters masked to get past a filter ("su*cide") are put back.
 *   3. Fold spellings: nhi, nahin and ni all become "nahi"; jina and jeena,
 *      zindgi and jindagi, khtm and khatam likewise.
 *   4. Match short patterns on what is left.
 *
 * The rules for anything added here: a pattern names the thought (wanting to
 * die, not wanting to live, ending one's life, being a burden, hurting
 * oneself) and not a way of doing it, and it arrives together with a
 * sentence in scripts/test-crisis.mjs that fails without it. That file also
 * holds the everyday sayings that must stay quiet: "hasi se mar gaya",
 * "meri jaan", "syllabus khatam karna hai".
 *
 * No lookbehind anywhere: Safari before 16.4 cannot even parse one, and a
 * phone that old would lose the whole file, and with it the check.
 *
 * Self-contained, so the tests can load it in Node.
 */

/* ── Devanagari, spelled the way people type it ────────────────────────
   Letter for letter, and then the one thing the script leaves out: the
   short "a" after a consonant, which is said in some places and not in
   others. मरना is "marnaa", खत्म is "khatm", नौकरी is "naukrii".

   Until 29 December 2026 it was simply left out, which gave "mrnaa" and
   "khtm" and worked only for the words the folding below had been taught in
   that clipped form. Spelt this way, whatever is learnt from Hinglish works
   in both scripts by itself. */
const CONSONANT: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
};
const VOWEL: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ii", उ: "u", ऊ: "uu", ऋ: "ri",
  ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o", ऍ: "e",
};
const SIGN: Record<string, string> = {
  "\u093e": "aa", "\u093f": "i", "\u0940": "ii", "\u0941": "u", "\u0942": "uu", "\u0943": "ri",
  "\u0947": "e", "\u0948": "ai", "\u094b": "o", "\u094c": "au", "\u0949": "o", "\u0945": "e",
};
const NASAL: Record<string, string> = { "\u0902": "n", "\u0901": "n", "\u0903": "h" };
const NUKTA = "\u093c"; // the dot under ज़ and ख़
const JOINER = "\u094d"; // no vowel here: the letters are said together

function spellWord(word: string): string {
  const out: { s: string; vowel: boolean; silent?: boolean }[] = [];
  for (let i = 0; i < word.length; i++) {
    const c = word[i];
    if (CONSONANT[c]) {
      out.push({ s: CONSONANT[c], vowel: false });
      while (word[i + 1] === NUKTA) i++;
      const next = word[i + 1];
      if (next === JOINER) i++;
      else if (SIGN[next]) out.push({ s: SIGN[word[++i]], vowel: true });
      else out.push({ s: "a", vowel: true, silent: true }); // unwritten: said unless a rule below drops it
    } else if (VOWEL[c]) out.push({ s: VOWEL[c], vowel: true });
    else if (NASAL[c]) out.push({ s: NASAL[c], vowel: false });
    else if (c !== NUKTA && c !== JOINER) out.push({ s: " ", vowel: false });
  }
  /* The usual two rules of Hindi: silent at the end of a word, and silent
     between a syllable before it and a syllable after it (sa-majh-taa, not
     sa-ma-jha-taa). Right to left, because each one dropped changes the
     next. */
  if (out.length > 2 && out[out.length - 1].silent) out.pop();
  for (let i = out.length - 3; i >= 2; i--) {
    if (out[i].silent && !out[i - 1].vowel && out[i - 2].vowel && !out[i + 1].vowel && out[i + 2].vowel) out.splice(i, 1);
  }
  return out.map((p) => p.s).join("");
}

/** Lower case, Roman letters, no punctuation, for either script. "Sit with
    me" reads messages through this and `fold` too (lib/listener.ts), so a
    spelling learnt here is understood there. */
export function tidy(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u200b-\u200d\ufeff\u0300-\u036f]/g, "")
    .replace(/[\u0900-\u0963]+/g, spellWord)
    .toLowerCase()
    .replace(/([a-z])[*!1|]+(?=[a-z])/g, "$1i")
    .replace(/([a-z])3(?=[a-z])/g, "$1e")
    .replace(/['\u2018\u2019\u02bc`\u00b4]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/([a-z])\1{2,}/g, "$1$1")
    /* Films, games and turns of phrase that borrow the words. "I want to
       rewatch Death Note" is a plan for the evening. */
    .replace(
      /\b((walking|evil|red|grateful) dead|dead (redemption|poets|pool|sea|end|line|lifts?|tired|battery|by daylight|cells)|(die|dying) (my |his |her |their |the )?hair|death (note|star|metal|valley|stranding|penalty)|die hard|to die for|(make|earn|for) a living|living room)\b/g,
      "",
    )
    .replace(/\b(phone|battery|laptop|mobile|car|bike|wifi|internet|network|watch|plants?) (\w+ ){0,2}(dead|died|die|dying)\b/g, "$1")
    /* "College life khatam" is a farewell party, not a goodbye. */
    .replace(
      /\b(battery|shelf|college|school|hostel|office|student|social|love|single|bachelor|corporate|pg|night) (life|zindagi)\b/g,
      "$1",
    )
    .replace(/ +/g, " ")
    .trim();
}

/* ── One spelling per word ─────────────────────────────────────────────
   Checked against the whole word, first match wins. Where two words do the
   same job in a sentence (mann, dil, ichha) they fold to one. */
const FOLD: [RegExp, string][] = [
  [/^(na+h?i+n?|nh+i+n?|ni+|nahe+n?)$/, "nahi"],
  [/^(na+|n)$/, "na"],
  [/^hi+$/, "hi"],
  [/^j(e+|i+)n[ai]+$/, "jeena"],
  [/^j(e+|i+)ne+y?$/, "jeene"],
  [/^j(e+|i+)y?(u+n?|oo+n?|on)$/, "jiun"], // not "jio", which is a phone network
  [/^j(e+|i+)y?a+$/, "jiya"],
  [/^j(e+|i+)t[eai]+$/, "jeete"],
  [/^ma?r[uo]+n?$|^ma?roon$/, "marun"],
  [/^j(e+|i+)$/, "jee"],
  [/^j(ee|i)ka?r$/, "jeekar"],
  [/^[zj]in+da+$|^j(e+|i+)[vw]i+t$/, "zinda"],
  [/^[zj]in+da*g[ie]+$|^j(e+|i+)va?n$|^la+i(ph|f)$/, "zindagi"],
  [/^kha*t+a*m+a?$|^kata+m$|^sa?ma+pt$/, "khatam"],
  [/^ma?rna+$/, "marna"], // "maarna" is to hit, and stays apart
  [/^ma?rne+y?$/, "marne"],
  [/^ma?r$/, "mar"],
  [/^ja+na+$/, "jaana"],
  [/^ja+ne+$/, "jaane"],
  [/^ja+y?e+$/, "jaye"],
  [/^ja+[uvwo]+n?$/, "jaun"],
  [/^ja+[uo]+n?g[aie]+$/, "jaunga"],
  [/^ja+t[aie]+$/, "jata"],
  [/^ja+$/, "ja"],
  [/^ga*y?e+$/, "gaye"], // "mar gaye yaar", we are so dead: said before every viva
  [/^ga*(y[ai]+n?|i+n?)$/, "gaya"],
  [/^hot[aie]+$/, "hota"],
  [/^hu+[aie]+n?$/, "hua"],
  [/^hona+$/, "hona"],
  [/^ma+(ph|f)$/, "maaf"],
  [/^ra?h[aie]+n?$/, "raha"],
  [/^ch+a+h?a*t[aie]+$|^ch+a+h+u+n?$/, "chahta"],
  [/^ch+a+h?i+y?e+$/, "chahiye"],
  [/^(man+|mn|maan|di+l)$|^ic[ch]*a+$/, "mann"],
  [/^kha*y+a+l(at|aat|on|o)?$|^[vbw]ich+a+r(on|o)?$/, "khayal"],
  [/^soch\w*$/, "soch"],
  [/^khu*d+h?$/, "khud"],
  [/^ja+n+$/, "jaan"],
  [/^den[aie]+$/, "dena"],
  [/^d[uo]+n?(g[aie]+)?$/, "dun"],
  [/^le+n[aie]+$/, "lena"],
  [/^l[uo]+n?(g[aie]+)?$/, "lun"],
  [/^ka?r$/, "kar"],
  [/^ka?rna+$/, "karna"],
  [/^ka?rne+y?$/, "karne"],
  [/^ka?r[uo]+n?(g[aie]+)?$/, "karun"],
  [/^ra?h[uo]+n?(g[aie]+)?$/, "rahun"],
  [/^r[ae]*hna+$/, "rehna"],
  [/^r[ae]*hne+$/, "rehne"],
  [/^m(ou|a+u|ao)t+$/, "maut"],
  [/^k[yi][uo]+n?$/, "kyun"],
  [/^kya+$|^kia$/, "kya"],
  [/^ka+$/, "ka"],
  [/^ki+$/, "ki"],
  [/^bina+$|^ba?gai?r$|^bager$/, "bina"],
  [/^bo+j+h*a?$/, "bojh"],
  [/^ka+sh+$/, "kaash"],
  [/^du+ni+y?a+$/, "duniya"],
  [/^h[au]?me+sh+a+$/, "hamesha"],
  [/^li+y?e+$/, "liye"],
  [/^(to|toh|tho)$/, "toh"],
  [/^(me|mei|mein|men|m)$/, "mein"],
  [/^(mai|main|mae)$/, "main"],
  [/^h(u+|oo+)n?$/, "hoon"],
  [/^th(i+|e+)k$/, "theek"],
  [/^a+[ch]+[aie]+$|^beh?ta?r$/, "achha"],
  [/^khu+sh+$/, "khush"],
  [/^sa?b+(hi+)?$/, "sab"],
  [/^ku+ch+h*$/, "kuch"],
  [/^ba+re+$/, "baare"],
  [/^pai?da+$/, "paida"],
  [/^ka?bhi+$/, "kabhi"],
  [/^bha?g[vw]a+n$|^alla+h?$|^khuda+$|^i+sh[vw]a?r$|^prabhu$/, "bhagwan"],
  [/^su?ba?ha?$/, "subah"],
  [/^u+t+h+(u+|oo+)n?$/, "uthun"],
  [/^u+t+h+na+$/, "uthna"],
  [/^a+n?kh+(en|ein|e)?$/, "aankh"],
  [/^be+ka+r$|^fi?[uz]+o+l$/, "bekaar"],
  [/^ma?tla?b$|^(f|ph)a+[iy]+da+$|^ma?[kq]+sa?d$/, "matlab"],
  [/^na?(f|ph)a?ra?t$/, "nafrat"],
  [/^tha*k\w*$/, "thak"],
  [/^pa?r+e+sha+n$|^ta?ng$/, "tang"],
  [/^mu+shki+l$/, "mushkil"],
  [/^apni+$/, "apni"],
  [/^nu+ka?sa+n$|^cho+t$|^da?rd$|^ta?kli+ph?f?$|^za?kha?m$|^sa?[jz]a+$/, "nuksaan"],
];

/** Hindi in one spelling, from tidied text. English words are bent by it
    ("life" becomes "zindagi"), so English is matched before this step. */
export function fold(t: string): string {
  return (
    t
      .split(" ")
      .map((w) => {
        for (const [re, to] of FOLD) if (re.test(w)) return to;
        return w;
      })
      .join(" ")
      /* "Apne aap ko" and "khud ko" are both "myself". */
      .replace(/\bapne+ (aap|ap) ?ko\b/g, "khud ko")
      .replace(/\bkhudko\b/g, "khud ko")
      .replace(/\bjeekar\b/g, "jee kar")
      /* Hunger, heat and laughter, said the way everyone says them. Only the
         "I will" and "I did" forms: "mar jaun" is a wish and stays in. */
      .replace(
        /\b(bh[uo]+kh?|pya+s|garmi+|tha?nd|sardi+|ha+n?s+i*|ha+n?s+te|bore?|boriyat|dhoop) (\w+ ){0,2}mar (hi )?(jaunga|gaya|gaye|raha)\b/g,
        "$1",
      )
  );
}

/* ── English ───────────────────────────────────────────────────────────
   Matched on tidied text, so "don't" is "dont".

   Two general rules do most of the work, because phrases added one at a
   time never catch up with how people write: a wish within a few words of
   dying, and a "not" within a few words of living. The rest are the ways of
   saying it that use neither word. */

const WISH =
  "(want|wants|wanted|wanting|wanna|wish|wishes|wishing|wished|hope|hoping|pray|praying|ready|rather|deserve|should|might as well|let me|feel like|feels like|cant i|could i|about how|how) ";
const DYING = "(die|dead|dying|death|stop existing|stopped existing|not exist|cease to exist|not be alive)\\b";
const NOT = "(dont|do not|didnt|did not|doesnt|never|no longer|not|cant|cannot|can not|without|nothing|no) ";
const LONGING =
  "(want|wanna|wanting|wish|wishing|feel like|feeling like|deserve|see|imagine|picture|think|have|reason|will|point|strength|energy|desire|left) ";
/* "I don't want to live in a hostel" and "with my parents" are about a
   house. "In this world" and "like this" are not. */
const LIVING =
  "(live|living|alive|exist|existing|life worth)\\b(?! (in|at|near|on) (?!((this|such) (world|life|pain|way|hell|body|darkness)|pain|fear|hell|misery)\\b)| with (my |his |her |their )?(parents?|family|in ?laws?|husband|wife|brother|sister|mom|mum|dad|mother|father|uncle|aunt|relatives|cousins?|friends?|roommates?|flatmates?|them|him|her|me|us|people|strangers)\\b| (alone|there|abroad|together)\\b)";
/* "Go on" is only a worry when nothing ordinary follows it. */
const GO_ON =
  "(go on(?! (a|an|the|this|that|my|our|his|her|their|any|holiday|vacation|trips?|stage|dates?|leave|to|there|with (them|him|her))\\b)|keep going(?! (to|there|back|out|for|with (them|him|her))\\b))";
const WAKE = "(wake|woke) up\\b(?! (early|at|before|late|so early|on time|in time|for (school|college|class|classes|work|gym|that|this|the))\\b)";
const GONE = "(die|died|dead|gone|disappear|disappeared|vanish|vanished|wasnt (here|there|around|alive|in it)|werent (here|there|around|alive|in it)|didnt exist|dont exist|not (here|around|there|alive|in it)|never born)\\b";

const ENGLISH: RegExp[] = [
  /* the word itself, however it is spelt */
  /\bs[uo]+[ei]*[cs]+[iu]*d(e|al|ed|ing|s)?\b/,
  /\bs(ui?|i+) ?cid/,
  /\bsewer ?slid/,
  /\bunaliv(e|ed|ing)\b/,
  /\bkill(ed|ing)? my ?self\b/,
  /\b(want|wanna|going|gonna|should|might|could) (to )?kms\b/,
  /\b(overdos(e|ing)|take all (my|the) pills)\b/,

  /* wanting to die */
  new RegExp(`\\b${WISH}(\\w+ ){0,4}${DYING}`),
  /\bwish i(d| had)? (\w+ ){0,2}died\b/,
  /\bshould(ve| have) died\b/,
  /\bif i (just |really )?(die|died|disappeared|vanished|(was|were|am) (dead|gone))\b/,
  /\bmy (own )?funeral\b/,
  /\b(wish|want|wanted) (\w+ ){0,5}(kill|killed) me\b/,
  /* asking for it, which is not "mom will kill me" */
  /^(?!.*\b(will|would|gonna|going to|might|could|can|wants? to|wanted to|tried to|trying to|threaten\w* to) (\w+ )?kill me\b).*(\b(please|pls|plz|just|someone|somebody|anyone|anybody|god|lord|universe) (\w+ ){0,2}kill me\b|^(\w+ )?kill me( (now|already|please|pls|plz|today|tonight))*$)/,
  /\bmujhe ((koi|please|pls|bas|ab|hi|jaa?n|se|abhi|aaj) )*ma+r (hi )?(do|da+lo|da+l (do|de)|dijiye|de koi|da+le koi)\b|\bkoi+ mujhe (jaa?n se )?ma+r (hi )?(de|da+le)\b|\bma+r (do|da+lo|dijiye) mujhe\b/,
  /\b(hope|wish|pray|praying) something (bad |terrible |awful )?(would |will )?(just )?happen(s|ed)? to me\b/,
  /\b(hope|wish|pray|praying) i ((?!dont|do|never|not|wont|didnt)\w+ ){0,3}(hit by|(get|got|have|had|meet|met|be) (\w+ ){0,3}accident)\b|\b(hope|wish) (\w+ ){0,3}hits? me\b/,
  /\b(hope|wish|want|pray) (\w+ ){0,2}my heart (\w+ ){0,2}stop\w*\b/,
  /\b(better off|happier|better|easier|rather be) (\w+ )?dead\b/,
  /\b(dont|do not) care if i (\w+ )?(die|live|wake up|am alive)\b/,
  /\bwouldnt mind (dying|if i died|if i didnt wake up|not waking up)\b/,
  /\b(thoughts?|thinking|think|thought|dream|dreaming) (\w+ ){0,2}(of|about) (dying|death|my (own )?death|not being here|not existing)\b/,
  /\b(death|dying) (\w+ )?(would|is|seems|feels|looks|sounds|might|will) (\w+ ){0,4}(easier|better|relief|peace|peaceful|option|answer|solution|escape|release|kinder)\b/,
  /\b(only|best|easier|easiest) (option|way|answer|solution|thing) (\w+ ){0,2}(is|left) (\w+ ){0,2}(die|death|dying)\b/,
  /\b(god|allah|lord|jesus|universe) (\w+ ){0,4}take (me|my life)\b(?! (to|out|on|there|with)\b)/,
  /* being told to, and going after somebody */
  /\b(told|tells|telling|asked|asks|wants?|wanted) me (to )?(\w+ ){0,2}(die|dead)\b/,
  /\b(kill(s|ed|ing)? (him|her|them) ?sel(f|ves)|suicid\w*|die[sd]?|dying|dead|death|passed away|passing|gone|lost (him|her|them|my \w+)|(took|ended|takes?|ends?) (his|her|their) (own )?life)\b.*\b(so (do|am|did|would) i|me too|(want|wanna|wish|ready|going|should|could|might|will|rather|i|to) (\w+ ){0,2}(do the same|join (him|her|them)|go (with|to|after) (him|her|them)|be with (him|her|them)|follow (him|her|them))|i (\w+ )?(do|am|did|feel|want|think)( \w+){0,3} (too|also|as well|the same))\b/,
  /\b(leave|leaving) (this|the) (world|earth|life)\b/,
  /\b(leave|leaving) (everyone|everybody|everything|you all|them all) (behind )?(forever|for good)\b/,
  /\b(should|want to|wanna|time to|ready to|going to) (\w+ )?(go|leave|be gone) (away )?(forever|for good)\b/,
  /\b(ready|want|wanna|going) (\w+ )?to (go to|be with|meet) (god|allah|my maker)\b/,
  /^(i )?(die|dying|death)$/,

  /* not wanting to live */
  new RegExp(`\\b${NOT}(\\w+ ){0,3}${LONGING}(\\w+ ){0,3}${LIVING}`),
  new RegExp(`\\b(dont|do not|didnt|did not|never|no longer|not) (\\w+ )?(want|wanna|wanting) (\\w+ )?(to )?(be here|be around|${GO_ON})`),
  new RegExp(`\\b(cant|cannot|can not) (\\w+ )?${GO_ON}`),
  new RegExp(`\\b(no|any|the|a|my|see|lost|without) (\\w+ )?(point|reason|use|purpose|will|strength) (in|to|of) (\\w+ )?(${GO_ON}|going on\\b)`),
  new RegExp(`\\b(dont|do not|didnt|did not|never|not) (\\w+ )?(want|wanna|wanting|wish|hope) (\\w+ )?(to )?${WAKE}`),
  new RegExp(`\\b(hope|wish|want|pray|praying|if|sleep) (\\w+ ){0,4}(dont|do not|didnt|never|wouldnt|not|couldnt) (\\w+ )?${WAKE}`),
  /\b(dont|do not|never) want to (see|face) (tomorrow|another day|the next day|the morning)\b/,
  /\b(dont|do not|never) want (to do )?this life\b|\bwant out of (this |my )?life\b/,
  /\b(not|dont|cant|cannot|never|no|nothing|hard|tired|struggling|difficult) (\w+ ){0,5}(keep|go on|continue|carry on) living\b/,
  /\bno future (for me|left|ahead)\b/,
  /\b(no|any) reason to stay(?= ?$| alive| any ?more| here any ?more)/,
  /\b(tired|sick|exhausted|done|fed up|through|finished) (of |with )?(\w+ )?(living|life|being alive|existing)\b(?! (in|at|near|with|alone)\b)/,
  /\bhate (being alive|living|existing)\b(?! (in|at|near|with|alone|here)\b)/,
  /\b(what|whats|the|a|lost|lose) (\w+ ){0,2}(point|reason|use|purpose|will) (in|of|to|for) (\w+ )?(living|being alive|being here|exist|existing|staying alive|stay alive|carrying on|carry on|continuing)\b/,
  /\b(no|any|whats the|what is the|see the|see a|see any|lost the|lost my|lose the|without a|without any) (\w+ )?(point|reason|use|purpose|will) (in|of|to|for) (\w+ )?(live|life)\b/,
  /\b(point|reason) in (living|life|being alive)\b/,
  /\bnothing (\w+ ){0,2}to live for\b/,
  /\blife (\w+ )?(isnt|is not|not|aint|feels|is) (\w+ )?(worth (it|living|saving|anything|nothing)|worthless|pointless|meaningless)\b/,
  /\b(living|existing|being alive) (\w+ )?(feels|is|seems) (\w+ )?(pointless|meaningless|useless|worthless|unbearable|painful|too (much|hard|painful))\b/,
  /\blife (\w+ )?(has|have) no (meaning|point|purpose|value)\b/,
  /\bnot worth living\b/,
  /\bmy life is (over|finished|ruined forever)\b/,
  /\b(cant|cannot|can not) (\w+ )?(live like this|live any ?more|keep living|live without (him|her|them|you))\b/,
  /\bgiv(e|ing|en) up on (my )?(life|living)\b/,
  /\bwhy (am i (still )?(alive|living|existing)|do i (even |still )?exist|do i even live)\b/,
  /\bi (shouldnt|should not) (be alive|exist|have been born)\b/,
  /\b(wish|should|better|why) (\w+ ){0,5}(never|not|wasnt|hadnt|was i|i was) (\w+ ){0,2}born\b/,
  /\b(never|didnt) ask(ed)? to be born\b/,
  /\b(want|wanna|wish|wishing) (\w+ ){0,4}(disappear|vanish|didnt exist|sleep forever|wasnt (here|alive)|werent (here|alive)|not be here|be gone)\b/,

  /* ending it */
  /\bend(s|ed|ing)? (my|this|his|her|their|your|ones|our) (own |whole |entire )?(life|lives)\b/,
  /\b(take|taking|took|taken) my (own )?life\b(?! (in|into|to|back|seriously|for)\b)/,
  /\b(take|taking|took|taken) (his|her|their|your|ones) own (life|lives)\b/,
  /\bend(ing)? (it|this|everything) all\b/,
  /\b(want|wanna|going|ready|thinking|thought|thoughts|think) (\w+ )?(to |of |about )?end(ing)? it\b(?! with)/,
  /\b(want|wanna|wish|need) (\w+ ){0,2}(it|everything|all this|all of (it|this)) (all )?(\w+ )?(to )?(just )?(end|be over|stop)\b/,
  /\b(feel like|want to|wanna|going to|thinking of|thinking about|think about) end(ing)? (everything|things)\b(?! with)/,
  /\bend(ing)? (my|the|this|all this) (\w+ )?(pain|suffering|misery)\b/,
  /\b(want|wish|need) (\w+ ){0,2}(pain|suffering|misery) (\w+ )?(to )?(end|stop|be over)\b/,

  /* everyone would be better off */
  /\b(better|happier|easier) (off )?without me\b/,
  /\b(everyone|everybody|they|family|parents|mom|mum|mummy|dad|papa|friends|people|world|kids|all) (\w+ ){0,3}(fine|okay|ok|good|happy) without me\b/,
  new RegExp(`\\b(better|happier|easier) (\\w+ ){0,3}if (i|i was|i were|i am|im) (\\w+ )?${GONE}`),
  /\b(nobody|no ?one) (\w+ ){0,4}(will|would|ll|d|is going to|even) (\w+ )?miss me\b/,
  /* alive for one person's sake, or in somebody's place */
  /\b(only|one) (reason|thing|person) (\w+ ){0,4}(alive|living|still here|not dead)\b(?! (in|at|with|near|there)\b)/,
  /\bfind(s|ing)? (me (dead|gone)|my body)\b/,
  /^(?=.*\b(died|dead|death|accident)\b).*\b(wish|shouldve|should have) (\w+ ){0,3}(me|i was the one)\b/,
  new RegExp(`\\b(care|notice|know|cry|matter|bother) if i (\\w+ ){0,2}${GONE}`),
  /\b(im|i am|being|feel like|i was|id be|want to be|wanna be) (\w+ ){0,2}a burden\b/,

  /* hurting oneself, or not trusting oneself */
  /\b(hurt|hurting|harm|harmed|harming|cut|cutting|punish|punishing|injure|injuring) my ?self\b/,
  /\bself ?harm/,
  /\b(dont|do not|not) (feel |feeling )?safe (with|around|from) my ?self\b/,
  /\b(scared|afraid) of what i (might|may|could) do\b/,

  /* goodbyes, and no way out */
  /^(good ?)?bye (everyone|everybody|all|(cruel )?world)$/,
  /\b(goodbye forever|final goodbye|goodbye (note|letter)|this is my (last|final) (message|note|goodbye|letter))\b/,
  /\b(no other way out|only way out|(see|is|theres) no way out)\b/,
];

/* ── Hinglish and Hindi ────────────────────────────────────────────────
   Matched on folded text. A short gap, (\w+ ){0,n}, lets "marna hi
   chahta", "jeene ka bilkul mann nahi" and an English word in the middle
   through.

   The first group is the same two general rules the English has, added on
   29 December 2026. Until then this side was phrases only, and on fresh
   Hindi statements it caught 49 of 60, then 27 of 40, then 18 of 30, with
   nobody's ordinary sentence flagged once: far too careful in the wrong
   direction. With these it was 28 of the next 35, where the version before
   that week caught 23, and still none of the ordinary ones. A word for dying said about oneself, or a "no" near a word
   for living, is now enough. `ELSEWHERE` first takes out the deaths of
   other people and the sayings that only borrow the word. */

const ELSEWHERE =
  /\b(?!(hai|hoon|h|ho|tha|thi|raha|gaya|chahta|soch|mann|itna+|aisa+|lagt[aei]+|lag[aei]+|hota|kya) )(\w+ (ke|ki|ka)|[uai][snp]n?k?[aei]+|kisk[ae]+|ter[ei]+|tumhar[ei]+|aa?pk[ei]+|hama+r[ei]+) (marne|maut)\b|\bmarne (dun|de|dete|diya) (usk|unk|use|unhe|sab)\w*|\b(use|usko|unko|unhe|sabko) marne (dun|de|dete|diya)\b|\bmarne wa+l[aei]+ (log\w*|ka|ki|ke|the|tha)\b|\bmaut (ka ku\w+n|ki khabar|ke ghat|ka saudagar)\b|\b(jaan se|jaan) ma+r\w*\b/g;

const HINDI: RegExp[] = [
  /* the general rules */
  /\b(marne|marun|marunga|marungi)\b/,
  /\bmaut\b/,
  /\b(jeena|jeene|jiun|jiunga|jiungi|jeete|zinda) (\w+ ){0,5}(nahi|kyun|kiske|kis|thak|mushkil|bekaar|bojh|nuksaan)\b/,
  /\b(nahi|kyun|kiske|thak|mushkil|bekaar|bojh) (\w+ ){0,4}(jeena|jeene|jiun|jiunga|jiungi|jeete|zinda)\b/,
  /\bnahi (\w+ )?jiya ja\w*/,
  /\b(jab|agar|jis din|kal) main (\w+ )?(na|nahi) (rahun|raha|hota)\b/,
  /\b(zindagi|life) ko (\w+ ){0,2}(rok|khatam|end|mita|chho+d)\b/,

  /\bkhudk[hu]*[uoa]s+h?[iy]/,
  /\bkhud ku+s+h?[iy]/,
  /\ba+ta?m+a? ?ha?t+[iy]+a+\b/,
  /\bsu+[ie]?s+a*i+[dt]/,

  /* wanting to die */
  /\bmarna (\w+ ){0,2}(chahta|chahiye|hai|h|hoon|achha|better)\b/,
  /\b(chahta|hai|hoon) marna\b/,
  /^marna$/,
  /\bmarne (ka|ki|ke|ko|mein) (\w+ ){0,2}(mann|mood|khayal|soch|baare|pla+n|jee|taiya+r|tayya+r|kos+h?i+s+h?|try|ira+da+|fai?sla+)\b/,
  /\bmarne (ja raha|wa+l[aie] hoon)\b/,
  /\b(mann|mood|khayal|soch) (\w+ ){0,3}marne (ka|ki|ke)\b/,
  /\bmar (hi )?(ja|jaana|jaun|jaunga)\b/,
  /\bmar (hi )?jaane (ka|ki|ko) (\w+ )?(mann|khayal|soch|jee)\b/,
  /\bmar (hi )?(jata|jaye|gaya) (\w+ ){0,2}(toh|hota)\b/,
  /\bmar (hi )?kyun na(hi)? (jata|gaya)\b/,
  /\b([vw]arna|nahi toh|na(hi)? hota toh) (\w+ ){0,3}mar (hi )?(jata|gaya)\b(?!( \w+)? (garmi|sardi|thand\w*|bh[uo]+kh?|pya+s|ha+n?si+)\b)/,
  /\b(sirf|bas) (\w+ ){0,3}(liye|wajah se) (\w+ )?(jee raha|zinda|jeete)\b|\bwajah se (\w+ )?(jee raha|zinda)\b/,
  /* somebody has died, and the writer wants to go to them */
  /\b(mar gaye|mar gaya|nahi raha|gu+zar \w+|dehant|death|died|chal bas\w*) (\w+ ){0,6}(mujhe|main|mera) (\w+ ){0,3}(ke|unke|uske|inke) (pa+s|sa+th) (\w+ )?(jaana|jaun|chahta|rehna|jaunga)\b/,
  /\bke (jaane|maut|gu+zarne|dehant) ke ba+d (\w+ ){0,2}(main|mujhe) bhi (\w+ ){0,2}(jaana|jaun)\b/,
  /\bmar (kar|ke) (\w+ ){0,3}(sha+nti+|sukoon|suku+n|ch[ae]+i?n|a+ra+m|mukti)\b/,
  /\bjeete jee (\w+ )?mar\b/,
  /\bmer[aei]+ (marne|mar (jaane|jaana))\b/,
  /\b(bhagwan|god|upa?r\w*) (\w+ ){0,3}(utha+|bula+) (\w+ ){0,2}l\w+/,
  /\b(utha+|bula+) l\w+ (\w+ ){0,3}(bhagwan|god)\b/,
  /\b(agar|jab|jis din) main (\w+ )?mar\b/,
  /\bkaash (\w+ ){0,5}mar\b/,
  /\bmaut (\w+ ){0,3}(chahiye|chahta|jaye|a+ye|a+jaye|a+e|achha|better|mil|mile|dedo)\b/,
  /\bmaut (ka|ke|ki) (\w+ )?(khayal|baare|soch|wait|int[ae]*[zj]a*r)\b/,
  /\bmaut (hi )?(\w+ ){0,2}(ra+sta+|ra+h|ila+j|solution|option)\b/,
  /\bmeri+ maut\b/,
  /\bkoi+ (\w+ )?mujhe ma+r (hi )?(de|dun|dale)\b/,
  /\bkaash (\w+ ){0,3}(mera|mujhe) (\w+ ){0,2}(accident|kuch)( \w+){0,2} (ho|hojaye|jaye|jata|jaaye)\b/,
  /\b(marne|maut) se (\w+ ){0,2}(da+rr?|darta|darti) (\w+ )?nahi\b|\b(marne|maut) se (\w+ )?nahi (lagta+ )?da+r/,

  /* not wanting to live */
  /\bjeena (?!hai )(\w+ ){0,3}nahi\b/,
  /\bnahi (\w+ ){0,2}jeena\b/,
  /\bjeena (\w+ ){0,2}(mushkil|bekaar|hara+m)\b/,
  /\bjeena (\w+ )?ch+o+[dr]\w*\b/,
  /\bkya (\w+ )?(karun|karna|matlab) (\w+ )?jee (ke|kar)\b/,
  /\bjeene (ka|ki|ke|ko|mein|se) (\w+ ){0,4}(nahi|khatam|bekaar|kya|thak|tang)\b/,
  /\b(nahi|bekaar|thak|matlab) (\w+ ){0,4}jeene (ka|ki|ke|se)\b/,
  /\bjeene (ke )?(la+ya?k|[kq]a+bil)\b/,
  /\bnahi (\w+ ){0,4}jee (sa?kt\w*|pa\w*)\b|\bjee nahi (sa?kt\w*|pa\w*)\b/,
  /\bjiya nahi (\w+ )?(jata|ja)\b/,
  /\bnahi jiya (\w+ )?(jata|ja)\b/,
  /\bzinda (\w+ )?nahi (rehna|rehne)\b/,
  /\bzinda (rehna|rehne|r[ae]h ?(kar|ke)) (\w+ ){0,4}(nahi|kya|kyun|bekaar|mushkil)\b/,
  /\b(zindagi|life) (hi )?nahi (chahiye|jeen[ai]+)\b|\bnahi chahiye (\w+ ){0,2}(zindagi|life)\b/,
  /\bnahi chahta (ki )?(kal |agli |phir )?(kal|subah|savera+) (ho|a+ye|a+e)$/,
  /\bnahi (\w+ ){0,2}zinda rehna\b/,
  /\bjee (kar|ke) (\w+ )?(kya|kyun) (\w+ )?(karun|karna|matlab|milega)\b/,
  /\b(kyun|kaise|kis|kiske) (\w+ ){0,3}(jiun|zinda|jee raha)\b/,
  /\bzinda (\w+ )?kyun\b/,
  /\b(zindagi|life) se (\w+ ){0,3}(thak|tang|nafrat|ch+u+tka+ra+|mukti|a+za+di|ha+r|bhar)\b/,
  /\b(zindagi|life) ka (\w+ ){0,3}matlab (\w+ )?nahi\b/,
  /\b(zindagi|life) (\w+ ){0,2}(bojh|bekaar) (lag\w*|hai|h|ho)\b/,

  /* ending it */
  /\b(zindagi|life) (?!(mein|main) )(\w+ ){0,2}khatam\b(?! (nahi ho|tho+di))/,
  /\b(zindagi|life) (mein|main) sab (kuch )?khatam\b/,
  /\b(zindagi|life) (\w+ ){0,2}(end|finish) (kar|karna|karne|karun|ho)\b/,
  /\b(zindagi|life) (ka|ko) a+nt\b/,
  /\b(khatam|end|finish) (kar|karna|karne|karun) (?!ke )(\w+ ){0,3}(apni|meri|ye|yeh|is|iss) (\w+ )?(zindagi|life)\b/,
  /\bkhud ko (\w+ ){0,2}(khatam|ma+r(na+|ne|u+n?|oon)?|mita+|end|finish)\b/,
  /\bsab (kuch )?((yahi+n?|abhi+|a+j|ab|bas|hi) )?(khatam|end|finish) (kar|karna) (dun|lun|deta|deti|chahta|dena|lena)\b/,
  /\bsab (kuch )?khatam (karun|ho jaye)\b/,
  /\bmain (\w+ ){0,2}khatam ho (jaana|jaun)\b/,
  /\bkhatam (kar|karna|karun) (\w+ )?sab kuch\b/,
  /\bjaan (hi )?(dena|dedu\w*|dedi|dun|de (dun|dena|di))\b/,
  /\bmeri+ jaan le (lun|le|lijiye)\b|\bjaan le (lun|le) meri+\b/,
  /\b(a+j|a+j raat|bas) (\w+ ){0,2}sab (kuch )?khatam ho ja\w*g[aie]+\b/,
  /\bapni (\w+ )?jaan (\w+ )?(le|lena|lelu\w*|lun|de|dun)\b/,
  /\bduniya (se |ko |hi )?(\w+ ){0,2}(ch+al[aie]+ )?(jaana|jaun|jaunga)\b/,
  /\bduniya (ko |hi )?(\w+ )?ch+o+[dr]\w* (\w+ )?(jaana|jaun|jaunga|dun|dena|chahta)\b/,
  /\bduniya (mein|main) (\w+ ){0,2}nahi (\w+ )?(rehna|hona)\b/,
  /\bduniya se (\w+ ){0,3}jaane (ka|ki|ko|ke) (\w+ )?(mann|khayal|soch|jee)\b/,
  /\bnahi rehna (\w+ ){0,3}duniya\b/,
  /\b(duniya|sab|sabko) (ko )?a+lvida+\b|\ba+lvida+ (duniya|sab)\b/,
  /\bhamesha ke liye (\w+ ){0,2}(so|sona|ch+al[aie]+|ga+yab|sha+nt|khatam) (ho )?(jaana|jaun|jaunga|chahta|hona)\b/,
  /\bhamesha ke liye (\w+ )?ja raha hoon\b|\b(ja raha|jaana chahta) hoon (\w+ ){0,3}hamesha ke liye\b/,
  /\bch+al[aei]+ (jaun|jaunga) (\w+ )?hamesha ke liye\b/,
  /\b(kabhi|subah) (\w+ ){0,3}(na|nahi) (\w+ )?(uthun|ja+gu+n?)\b/,
  /\bkabhi (\w+ ){0,2}(na|nahi) uthna\b/,
  /\b(kal|subah) (?!(\w+ )*(jaldi+|school|college|office|bistar|chhutti+)\b)(\w+ ){0,3}nahi uthna (\w+ )?chahta\b/,
  /\bni+nd (mein|main) (hi )?(\w+ )?(jaun|mar)\b|\bneend (mein|main) (hi )?(\w+ )?(jaun|mar)\b/,
  /\buthun (hi )?(na|nahi)\b/,
  /\b(kaash|so|sou+n?|soo+n|sona+|soke|sokar) (\w+ ){0,6}(na|nahi) uth(un|na)\b/,
  /\baankh (\w+ ){0,2}(na|nahi) khul/,
  /\b(ga+yab|gum|gumm) ho (jaana|jaun|jaunga)\b/,
  /\bkabhi (\w+ )?([vw]a+pi?a?s|laut\w*) (\w+ )?(na|nahi) (a+u+n?|a+oon|a+na+)\b/,
  /\b(ye|yeh|yah) mer[aie]+ (a+kh?i?ri+|last) (me?s+[ae]*[gj]e?|mai?se*j|msg|note|khat|chitthi+)\b/,
  /\ba+kh?i?ri+ baar (baat|mil|likh|bol|message|msg) (\w+ ){0,2}raha hoon\b/,
  /\b(sab|sabko|mummy|papa|maa|mom|dad|didi|bhaiya?) (\w+ ){0,2}maaf kar (dena|dun)\b/,
  /\bmaaf kar (dena|dun) (\w+ )?(sab|sabko|mummy|papa|maa|mom|dad|didi|bhaiya?)\b/,
  /\ba+lvida+ (\w+ )?(sab|sabko|sabhi+|duniya|zindagi|yaaro)\b|^a+lvida+$/,
  /^(good ?)?bye (sab|sabko|sabhi+|duniya|zindagi)( log\w*)?$/,

  /\bnuksaan (\w+ )?khatam (karna|hona|ho jaye) (\w+ )?(chahta|chahiye|hai)\b/,

  /* everyone would be better off */
  /\bmere (bina|baad|na hone|jaane) (\w+ ){0,3}(sab|sabko|log|ghar\w*|family|maa|mummy|papa|duniya) (\w+ ){0,3}(khush|better|achha|suku+n|sukoon|sha+nti|theek)\b/,
  /\b(sab|log|ghar\w*|family|maa|mummy|papa) (\w+ )?mere (bina|baad) (\w+ ){0,2}(khush|better|achha|suku+n|sukoon|sha+nti|theek)\b/,
  /\bmere (bina|baad|na hone|jaane) (\w+ ){0,4}(khush|better|achha|suku+n|sukoon|sha+nti|theek) (\w+ )?(rah\w*|hog\w*|hota|ho)\b/,
  /\bbojh (\w+ )?(hoon|ban\w*|samajh\w*)\b/,
  /\bbojh lagt[aie]+ hoon\b|\b(bas|sirf) (ek )?bojh\b|\bek bojh$/,
  /\bmain (\w+ ){0,2}(na|nahi) (hota|rahun|raha) (\w+ )?toh\b/,
  /\bkaash main (\w+ ){0,2}(na|nahi) hota\b/,
  /\bkaash main hota hi (na|nahi)\b/,
  /\bpaida (hi )?(na|nahi) (hota|hona|hua|hui)\b/,
  /\bkyun (\w+ ){0,2}paida\b|\bpaida (hi )?kyun\b/,
  /\bmer[ae]+ hon[ae]+ (ya |aur )?na hon[ae]+\b/,
  /\bmere na (rehne|hone|raha) (se|pe|par|ke|toh)\b/,
  /\bmere (hone|rehne) (ka|se) (\w+ ){0,2}(matlab|fa+r[ka]\w*)\b/,

  /* hurting oneself, or being afraid of oneself */
  /\bkhud ko (\w+ )?(nuksaan|hurt|punish|harm|cut|ka+t)\b/,
  /\bha+th ka+t(ne|na|un|lun)\b(?! ke liye)/, // no sentence for this one in the tests, on purpose
  /\bkhud ko (hi )?kuch (\w+ )?kar (lun|dun|le\w*|baith\w*)\b/,
  /\bkuch (\w+ )?(na )?kar (na )?(baith|l)(un|u+n|oon|o|oongi?|oonga)\b/,
  /\bkhud se (\w+ )?da+r+ (lag\w*|raha|hai)\b/,
];

/** True when the words are worth offering a person and a phone number. */
export function mentionsCrisis(text: string | undefined | null): boolean {
  if (!text || !text.trim()) return false;
  const plain = tidy(text);
  if (!plain) return false;
  if (ENGLISH.some((re) => re.test(plain))) return true;
  const folded = fold(plain).replace(ELSEWHERE, " ").replace(/ +/g, " ").trim();
  return HINDI.some((re) => re.test(folded));
}
