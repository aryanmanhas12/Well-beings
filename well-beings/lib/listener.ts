import { fold, mentionsCrisis, tidy } from "./crisis.ts";
import type { Lang } from "./i18n";
import { LISTENER_ENDPOINT } from "./listenerChoice.ts";
import type { TopicId } from "./minute";
import { someoneElse } from "./someoneElse.ts";
import type { HarmKind } from "./types";
import { REPLIES, type ThemeId } from "./words/replies.ts";

/**
 * The listener: somewhere to say the heavy thing, and to get something kind
 * and true said back.
 *
 * WHAT IT IS AND IS NOT
 *
 * It is not therapy and never says it is. Several places now regulate AI
 * that presents itself as therapy (Illinois banned it outright in 2025), and
 * the APA's 2025 advisory on chatbots and wellness apps is blunt that none
 * has shown it is safe or effective as mental-health care. What the evidence
 * does support is smaller and still worth having: being heard, putting a
 * feeling into words, and one reason for hope. So that is the whole job.
 *
 * TWO WAYS IT CAN ANSWER
 *
 *   On this phone (the default). Replies are written in advance, by a
 *   person (lib/words/replies.ts), and picked here by plain keyword checks.
 *   Nothing is sent anywhere and nothing is kept. The UI says so, in those
 *   words, because a canned reply pretending to be a live one is exactly the
 *   fake empathy that makes people stop trusting these apps.
 *
 *   An AI listener (opt in). Only offered when the site is built with
 *   NEXT_PUBLIC_LISTENER_ENDPOINT pointing at the relay in /listener-relay,
 *   which holds the API key; the browser never sees one. Turning it on shows
 *   exactly where the words go before anything is sent.
 *
 * WHAT HAPPENS ON EVERY MESSAGE, IN BOTH MODES (`listen`)
 *
 *   1. The crisis check runs first, here, before anything else. If it
 *      matches, local helplines appear at once, whatever the mode, and every
 *      later reply in that conversation points back at them.
 *   2. Someone being hurt by another person gets the lines for exactly that.
 *      Hopelessness, worthlessness and "I need help" get the lines quietly:
 *      they are the neighbours of what the crisis check looks for, and so
 *      the likeliest place for it to have missed something.
 *   3. If it sounds long-running ("for weeks", "har roz"), a quiet card
 *      offers Ronak, the companion app built for a proper look.
 *   4. Otherwise, if it is about something One minute has cards for, that
 *      minute is offered. This page can listen; the minute ends in a move.
 *   Only one card at a time, and none is ever pushed.
 *
 * WHICH LANGUAGE IT ANSWERS IN
 *
 * The one chosen in Settings. If that is still English, which it is for
 * everyone who never opened Settings, it answers in the language the person
 * typed in: people here switch without noticing, and a reply in English to
 * a sentence in Hinglish reads as not having been heard.
 *
 * Also deliberate: no "are you sure you want to leave?", no streak, no
 * nudge to come back. A Harvard Business School study of companion apps
 * found 43% of goodbyes were answered with guilt or fear of missing out. A
 * goodbye here gets a warm goodbye.
 */

export interface ListenerTurn {
  role: "user" | "listener";
  text: string;
  /** What a reply is written in, for its `lang` attribute. */
  lang?: Lang;
}

/* ── Which language was that? ───────────────────────────────────────────
   Only words that cannot be English, so "main", "to", "me", "us", "se",
   "hi", "log", "band" and "jee" (an exam) are left out, and only small
   English words that Hinglish does not borrow. Of 1,559 sentences in Roman
   letters in the tests, none in English is taken for Hinglish. */
const HINDI_WORDS = new RegExp(
  `^(${[
    "hai+|hain|h|hoon|hun|hu|ho|hota|hoti|hote|hona|hua|hui|hue|tha|thi|the+k|thik",
    "nahi+n?|nhi+|nai|kya+|kyun?|kyu|kyon|kaun|kahan?|kaha|kais[aei]|kab|kabhi|jab|tab|agar|lekin|magar|warna|varna|kaa?sh|toh|matlab|aur|ya+r|haa?n",
    "mai|maine|mer[aie]|mujh(e|se|ko)?|hum(e|ko|ein)?|hamar[aei]|tum(ne|hein|he|se)?|tu|tujhe|ter[aei]|aap(ko|ne|ka|ki|ke)?|apn[aie]|khud",
    "yeh?|woh|wo|usn?e|usko|usse|uska|uski|uske|unhone|unhe|unko|unse|unka|unki|isko|isse|iska|iski|koi|kis[ie](ko|se|ka|ki)?|sab(se|ko|ke|ka|ki|ne)?|kuc?ch?h?",
    "ne|ko|ka|ki|ke|mein|bhi|sirf|bass?|liye|bina|saath|sath|paas|upar|neeche|andar|bahar|saa?mne|pehle|baad|baar|wajah",
    "abhi|aa?j|kal|roz|din|raat|subah|shaam|hamesha|phir|fir|yaha+n?|wahan?|yahi|wahi|itn[aie]|kitn[aie]|b[ao]?h[ou]t|bohot|zyada|jyada|thod[ai]",
    "kar(na|ne|ta|ti|te|o|un|u|ke|unga|ungi|oge|ogi|enge|di|do|de)?|kr(na|ne|ta|ti|te|ke|o|un|u)?|kiya|rah[aie]|raho|reh(ta|ti|te|na|ne)?|gay[aie]|jaa?t[aie]|jaa?na|jaa?un?(ga|gi)?|jaa?y?enge|jao|aana|aat[aie]|aay[aie]|chal[aie]|aao",
    "l(eta|ete|eti|iya|un|unga|ungi|oon)|d(eta|ete|eti|iya|iye|oon|unga|ungi|ena|edo)|sakt[aie]|lag(ta|ti|te|a|i|ne)?|chahiye|chaiye|chaht[aie]",
    "bol(a|i|o|ta|ti|te|na)|kaho|kehta|kehti|kehte|bata(o|ya|na|ne|ye)|sun(o|ta|ti|na|te)|soch(ta|ti|te|na)?|samaj[h]?|rukt[aie]|chh?od(o|a|i|na|ne)?|uth(a|i|na|ne|un|u)",
    "accha|acha|achha|achh[ie]|dil|mann|jaan|dimaa?g|khayaa?l|neend|nind|saans|maut|zindagi|jindagi|duniya|jee?n[ae]|jiya|jiun|jiyun|mar(na|ne)|maar(a|i|na|ne|ta|ti|te)?|khata?m|kushi|khudkushi|aa?tma|hatya",
    "dard|darr?|dukh(i)?|udaa?s|akel[aie]|akelapan|thak(a|i|aan|gaya|gayi)?|gussa|rona|ro|pareshaa?n|chinta|umm?eed|himmat|hasi|hansi|pyaa?r",
    "ghar|gha?r(wale|walo)|wal[aie]|bhai|behen|maa|saas|pati|patni|beta|beti|bachch?[aeo]n?|dost|ladk[aie]|ladai|jhagda|madad|baat|naukri|shaadi|tabiyat|pais[ae]|padha+i|khana|haath|thappad|pata",
  ].join("|")})$`,
);
const ENGLISH_WORDS =
  /^(i|im|ive|the|my|is|are|am|was|were|and|feel|feeling|feels|have|has|had|having|dont|cant|didnt|doesnt|wont|not|it|its|of|for|because|but|just|really|that|this|with|want|wanna|need|been|about|what|when|how|why|everything|nothing|he|she|they|you|a|an|his|her|him|them|their|we|our|if|or|at|on|after|before|every|some|any|never|always|again|would|could|should|will|wish|let|get|got|someone|somebody|nobody|every ?one)$/;

/** The language a message was typed in, or null when it is too short to say. */
export function writtenIn(text: string): Lang | null {
  if ((text.match(/[\u0904-\u0939]/g) ?? []).length >= 2) return "hi";
  const words = tidy(text).split(" ").filter(Boolean);
  const hindi = words.filter((x) => HINDI_WORDS.test(x)).length;
  const english = words.filter((x) => ENGLISH_WORDS.test(x)).length;
  if (hindi && (!english || (hindi >= 2 && hindi >= english))) return "hinglish";
  return english ? "en" : null;
}

export function replyLang(text: string, chosen: Lang, before?: Lang): Lang {
  if (chosen !== "en") return chosen;
  return writtenIn(text) ?? before ?? "en";
}

/* ── What is it about? ──────────────────────────────────────────────────
   Tried in this order and the first that matches wins, so the heavier ones
   come first and the vaguer ones ("tired", "sad", "kya karun") last: "papers
   are close and I am so tired" is about the papers.

   `en` is matched on tidied text ("can't" is "cant").

   `hi` is matched on the same text folded into one spelling by the crisis
   check, where "gayi" is "gaya", "rahi" is "raha", "takleef" is "nuksaan"
   and "pareshaan" is "tang" (lib/crisis.ts), and then squeezed: every long
   vowel short, every double letter single, z as j, w as v, ph as f and chh
   as ch. Nobody agrees on how to spell Hindi in Roman letters, and Hindi
   script arrives here with its long vowels doubled, so the patterns are
   written in the one spelling left when all of that is gone: "naukri",
   "niind", "neend" and "nind" are all "nind"; "dil" is "man". */
interface Theme {
  id: ThemeId;
  en: RegExp;
  hi: RegExp;
  /** Which numbers belong under the reply. */
  lines?: LinesKind;
  /** One minute's cards for this. */
  topic?: TopicId;
  /** The reply stands by itself: no hope line, no question after it. */
  whole?: boolean;
  /** Not this, if the sentence also says one of these. */
  unless?: RegExp;
  /** Left out of the sentence before this theme reads it. */
  aside?: { en: RegExp; hi: RegExp };
}

export const squeeze = (t: string) =>
  t
    .replace(/ph/g, "f")
    .replace(/z/g, "j")
    .replace(/w/g, "v")
    .replace(/(?:c+h+)+/g, "ch")
    .replace(/ee|ii/g, "i")
    .replace(/oo|uu/g, "u")
    .replace(/([a-z])\1+/g, "$1")
    /* "Kar paati", can manage to do: squeezed, it ends in a husband. */
    .replace(/\b(kar|ho|ji|so|bol|samajh|reh|rah|padh|keh|kah|sambhal|nikal|de|le|ja|mil|bata|kha) pati\b/g, "$1 pata");

const RELATIVE =
  "(mother|mom|mum|mummy|mumma|father|dad|papa|brother|sister|son|daughter|baby|child|husband|wife|partner|(best |close |old )?friend|grand\\w+|nani|nana|dadi|dada|uncle|aunt|cousin|teacher|dog|cat|puppy|pet|parents?)";
const APNA =
  "(mumy|muma|ma|papa|pita\\w*|dadi|dada\\w*|nani|nana\\w*|bhai\\w*|behen|bahan|behan|didi|dost|friend|chacha|mama|mami|mausi|bua|beta|beti|pati|patni|husband|vife|kut\\w+|dogy?|bili|cat)";

/* Somebody, and the small words that can stand between them and what they do.
   "He keeps hurting me" is about a person. "This back pain keeps hurting me"
   is not, and neither is "his words hurt me", so the gap is a list and not
   "any three words". */
const WHO =
  "(hes?|shes?|they(re|ve)?|someones?|somebodys?|people|every ?(one|body)|men|boys|seniors|strangers|classmates|(my|the|an?|some|our|his|her|this|that|one of my) (\\w+ ){0,2}(husband|wife|spouse|father|dad|papa|step ?(father|dad|mother|mom|brother)|mother|mom|mum|mummy|parent|brother|sister|uncle|aunt|cousin|relative|grandfather|boyfriend|girlfriend|bf|gf|ex|partner|family|in ?law|teacher|sir|coach|tutor|boss|manager|colleague|neighbou?r|(room|flat|house) ?mate|warden|senior|classmate|friend|man|men|guy|boy|girl|driver|landlord|person|stranger)s?)";
const DOES =
  "((is|are|was|were|has|have|had|been|keeps?|kept|always|often|sometimes|still|just|also|would|will|really|physically|badly|even|again|constantly|regularly|started|starts|tries to|tried to|used to|wants to|and|then|who) ){0,4}";

/* The same in Hindi and Hinglish: who, and then up to three words that are
   not a sign that the subject is something of theirs ("papa ki baatein") or
   not a person at all ("koi baat"). */
const HITS =
  "(pati|husband|papa|pita|pitaji|bap|bhai|bhaiya|sasural\\w*|sas|sasur|boyfriend|bf|ex|voh?|vah|usne|unhone|sir|teacher|tichar|uncle|chach[au]|chachi|mama|mausa|mausi|fufa|bua|tau|nana|dada|didi|bhabhi|nanad|jethani|bos|padosi|ladk\\w+|admi\\w*|aurat|rum\\w*|senior\\w*|sinior\\w*|jija|devar|jeth|mumy|ma|sautel\\w+|gharval\\w*|ghar val\\w*|rishtedar\\w*|log\\w*|patni|bivi|vaif|vife|gf|girlfriend|dost\\w*|bach[eo]\\w*|clas\\w*|vard[ae]n|driver|draivar|koch|sab|koi|kisi ne)";
const GAP = "((?!(ki|ka|ke|bat|bate|baten|batein|chij\\w*|yad\\w*|sapn\\w*|khayal\\w*|gan\\w*)\\b)\\w+ ){0,3}";
const ME = "(mujhe|mujhko|mujh ko|hame|hamein|hamen|hume|humein|hamko)";

export const THEMES: Theme[] = [
  {
    id: "real",
    whole: true,
    lines: "gentle",
    en: /\b((are|r) (you|u) (\w+ )?(real|human|person|bot|robot|ai|machine|computer|program|there|listening|reading)|(is|are|will|does|can|did) (there )?(any|some) ?(one|body) (\w+ )?(there|here|reading|reads?|listening|see|hear|watching|online)|^(any|some) ?(one|body) (there|here|listening|online)|who (are|r) (you|u)|who (is this|am i (talking|speaking))|am i (talking|speaking) to|is this (a )?(real|bot|person|human|ai|robot|machine)|can (you|u) (see|hear|read|understand) (this|me|what))\b/,
    hi: /^(?!(mera|mere|apna) )(\w+ ){0,2}koi (hai|h|hain)( kya| yahan| idhar)?$|\bkya (yahan )?koi (yahan )?(hai|h|hain|sun|padh|dekh)\b|\bkoi (\w+ )?(sun|padh|dekh) raha\b|\b(sun|padh|dekh) raha (hai |h )?koi\b|\b(tum|ap|tu|ye|yeh) (\w+ )?kaun (ho|hai|h|hain)\b|\bkaun (ho|hain) (tum|ap)\b|\bkaun bol raha\b|\bkis ?se bat (kar|ho) raha\b|^(\w+ ){0,2}(insan|robot|bot|asli|machine|computer|ai) (ho|hai|h|hain)( (ya|kya)( \w+){0,2})?$/,
  },
  {
    id: "hello",
    whole: true,
    en: /^(hi+|hello+|hey+|hlo+|helo|heya|yo|good (morning|afternoon|evening))( (hi|hello|there|ooh|arun|ji|bhai|yaar|dost|again))*$|^(hi |hello |hey )?how (are|r) (you|u)( doing| today)?$/,
    hi: /^(namaste|namaskar|salam|adab|pranam|sat sri akal|ram ram|radhe radhe)( (ji|bhai|arun|dost))*$|^(hi |helo |hey )?((ap |tum )?kais[aei] (ho|hain)( ap| tum)?|kya hal( hai| h)?( chal\w*)?)$/,
  },
  {
    id: "harm",
    lines: "harm",
    en: new RegExp(
      [
        /* the plain words for it */
        "\\b(abus(e|es|ed|er|ive|ing)|molest\\w*|raped?|rapist|assault\\w*|harass\\w*|violen(t|ce)|blackmail\\w*|stalk(s|ed|er|ing)|grop(es?|ed|ing)|eve ?teas\\w*|cat ?call\\w*|bull(y|ies|ied|ying)|ragg(ing|ed)|exposed himself|flashed me)\\b",
        /* somebody, hurting them */
        `^(?!.*\\b(left|broke up|break ?up|cheat\\w*|ghosted|blocked|lied|ignor\\w*|feelings?|words?|emotionally(?! and physically))\\b).*\\b${WHO} ${DOES}hurt(s|ing)? (me|us)\\b`,
        `\\b${WHO} ${DOES}tortur(es?|ed|ing) (me|us|my (mother|mom|sister))\\b`,
        "\\b(hits?|hitting|beats?|beating|slaps?|slapped|slapping|kicks?|kicked|punch(es|ed)?|chok(es|ed)) (me|us|my (mom|mum|mother|mummy|sister|brother|kids?|children))\\b",
        `\\b(her|his|their) (husband|father|dad|boyfriend|wife|mother|in ?laws|parents?|brother|uncle|family) ${DOES}(hits?|hitting|beats?|beating|slaps?|slapped|tortures?|hurts?|hurting) (her|him|them)\\b`,
        "\\b(push(es|ed|ing)?|shov(es?|ed|ing)) (me|us) (around|down|against|into (the|a)|off|out)\\b|\\b(pushes|pushed|shoves|shoved) (me|us)(?! (to|for|towards|into|harder|too|out of my))",
        "\\b(being|been|get|gets|getting|was|got) (beaten(?! (by )?(\\w+ ){0,3}(in|at) (the |a |my )?(\\w+ )?(finals?|match|game|chess|race|semi\\w*|tournament|quiz|debate|elections?|cricket|football|badminton|carrom|ludo))|slapped|kicked|punched|hit by (him|her|them|my))\\b",
        `\\b${WHO} ${DOES}(burn(s|t|ed)?|twist(s|ed)?|pull(s|ed)?|bit|bites|scratche[sd]) my (hand|arm|hair|face|skin|leg|fingers?|wrist|ear|neck|clothes)\\b`,
        "\\b(throws?|threw|throwing) (\\w+ ){1,3}at (me|us|mom|mum|mummy|her|my (mother|mom|mum|sister|brother|kids?|children|face|head))\\b",
        /* touching, following, coming in at night */
        "\\btouch(es|ed|ing) me\\b|\\b(tr(y|ies|ied|ying)|wants?|wanted|kept|keeps) (to )?touch(ing)? me\\b|\\b(his|her|their) hands? (on|under|around|over|up|inside|down) my (?!head|forehead)\\w+\\b|\\btouch(es|ed|ing)? my (chest|breasts?|thighs?|legs?|waist|back|bum|butt\\w*|body|private\\w*|hips?|neck)\\b|\\b(keeps?|kept|always|constantly) touching my \\w+|\\b(pin(s|ned)?|hold(s|ing)?|held) (me|us) down\\b|\\bti(es?|ed) (me|us) (up|to)\\b|\\bdragg?(s|ed|ing) (me|us) (by|across)\\b|\\b(grab|pull|drag)(s|bed|ged|ed|ging)? (me|my (arm|hair|hand|neck|wrist|clothes))\\b|\\bforc(es|ed|ing) (himself|herself|themselves) on (me|us)\\b",
        `\\b${WHO} ${DOES}follow(s|ed|ing)? (me|us)\\b(?! (on|back))`,
        `\\b(he|(my|the) (\\w+ ){0,2}(step ?\\w+|uncle|cousin|in ?law|teacher|warden|landlord|boss|flat ?mate|house ?mate)) ${DOES}(comes?|came|coming|sneaks?|gets?|got|climbs?|enters?|entered) ((in|into|to|on) )?my (bed|room|bedroom) (\\w+ ){0,3}(night|asleep|sleep\\w*|alone)\\b`,
        /* said around it, which is how it is often said */
        `\\b${WHO} ${DOES}(did|does|do|doing|done) (\\w+ ){0,3}(something|things|stuff) (\\w+ )?to me\\b|\\b${WHO} ${DOES}(made|makes|making) me (do (things|something|stuff)|touch|watch|undress|strip|take off|kiss)\\b`,
        "\\b(if i dont|(asks?|asked|wants?|wanted|tells?|told|calls?|called) me to|makes? me|made me) (meet|see|visit|stay with|go with|come to|sit with) (him|her) (alone|at night|in (his|her) (room|cabin|house|hotel|flat))\\b",
        /* pictures and messages */
        "\\b(leak|morph)\\w* (\\w+ ){0,2}(my|our) (\\w+ ){0,2}(photos?|pics?|pictures?|images?|videos?|nudes?|chats?)\\b|\\bmy (\\w+ ){0,2}(photos?|pics?|pictures?|videos?|nudes?|chats?) (\\w+ ){0,3}(leaked|morphed)\\b",
        "\\b(record|film|video ?tap|photograph)\\w* (me|us) (\\w+ )?(without|secretly|while|naked|undress\\w*|bathing|changing)\\b|\\bsecretly (record|film|photograph)\\w* (me|us)\\b|\\bhidden camera\\b",
        "\\b(shar(es?|ed|ing)|post(s|ed|ing)?|sen(ds?|t|ding)|upload\\w*|show(s|ed|ing)?) (\\w+ ){0,2}my (private|personal|nude|intimate|naked) (photos?|pics?|pictures?|videos?|chats?)\\b|\\b(ask|want|demand|pressur|forc)\\w* (\\w+ ){0,3}(nudes?|naked)\\b",
        "\\b(dirty|vulgar|obscene|sexual|lewd|inappropriate) (things|words|messages?|msgs?|comments?|jokes?|photos?|pics?|pictures?|videos?|remarks?|texts?|calls?|favou?rs?|gestures?)\\b",
        /* kept in, cut off, controlled */
        `\\block(s|ed)? (me|us) (in|out|up)\\b|\\b${WHO} ${DOES}(wont|doesnt|dont|didnt|never|not|will not|does not|do not) (even )?(let|lets|letting|allow|allows|allowing) (me|us) (to )?(leave( (the |this )?(house|home|room|place|him|her|them))?$|leave (the |this )?(house|home|room|place|him|her|them)|get out|eat|talk to any ?one)\\b`,
        "\\b(husband|wife|boyfriend|girlfriend|bf|gf|in ?laws?|partner|he|she) (\\w+ ){0,8}(wont|doesnt|dont|didnt|never|not) (even )?(let|lets|letting|allow|allows|allowing) (me|us) (to )?(work|(call|meet|see|talk to|visit|go to) (my|any ?one))\\b",
        `\\b${WHO} (\\w+ ){0,8}(wont|doesnt|dont|didnt|never|not) (give|gives|giving) (me|us) (any |enough )?(food|water|medicines?)\\b|\\bstarv(es?|ed|ing) me\\b`,
        "\\bforc(es|ed|ing|e) me\\b(?! to (study|eat|go|take|work|wake|do|come|attend|be|become|choose|opt|join|learn|talk|play|write|give|prepare))",
        "\\bthreat\\w* (me|to|us)\\b|\\b(get|gets|getting|got|receiv\\w*|sen(ds?|t|ding)|mak(es?|ing)|giv(es?|ing)) (me )?(\\w+ )?threats\\b|\\bthreats (from|by)\\b|\\bunsafe at (home|work|school)\\b|\\b(dont|do not|not|never) (feel )?safe (at home|at work|with (him|her|them|my)|around (him|her|them|my))\\b",
        "\\b(scared|afraid|terrified) of (my )?(husband|father|dad|stepdad|uncle|brother|boyfriend|girlfriend|wife|partner|him|her)\\b|\\b(scared|afraid|terrified) (to|of) (\\w+ ){0,3}because of (my )?(father|dad|husband|brother|uncle|step ?dad|boyfriend|him|her|them)\\b|\\b(scared|afraid|terrified) (of )?what (my )?(\\w+ )?(\\w+) (will|might|would|is going to|can|could) do (to me|to us|tonight|today|next|if|when)\\b",
        /* what they have done to a body, or say they will do */
        "\\bbruis\\w* (\\w+ ){0,8}(him|her|them|he|she|they|husband|wife|father|dad|mother|mom|brother|uncle|boyfriend|girlfriend|partner)\\b|\\bacid (\\w+ )?(on|at|over) (me|my)\\b",
        "\\b(he|she|they|husband|father|dad|step ?\\w+|uncle|boyfriend|partner|ex|man|brother) (\\w+ )?(scares|frightens|terrifies) me\\b",
        "^(?!.*\\b(marks|exams?|results?|fail\\w*|grades?|test|late|vase|homework|assignment)\\b).*\\b(hes?|shes?|they(re)?|someones?|somebodys?|people|husband|in ?laws?|father|dad|parents|family|brothers?|uncles?|boyfriend|ex) (\\w+ ){0,4}(will|would|going to|gonna|wants? to|threatened to|tried to|try to|trying to|planning to) (kill|hurt|beat|hit|harm|burn|rape|attack) (me|us|him|my \\w+)\\b",
        `\\b${WHO} ${DOES}(throws?|threw|throwing|breaks?|broke|breaking|smash\\w*) (things|stuff|plates?|utensils|dishes|furniture|bottles?|\\w+ at me)\\b(?! off)`,
        /* for what they are, or for money */
        "^(?=.*\\b(took|takes|taken|snatch\\w*|broke|breaks|check\\w*) (away )?my phone\\b).*\\b(let|lets|allow|allows|allowed|letting) me (to )?(go )?(out|outside|leave)\\b",
        "\\b(tortur|harass|demand|pressur|taunt|threat|beat|ask|want)\\w* (\\w+ ){0,5}dowry\\b|\\bdowry (\\w+ ){0,2}(demand|harass|tortur|pressur|case)\\w*",
        "\\b(taunt|mock|insult|teas|laugh|jok|comment|discriminat|humiliat|slur|treat|call|abus)\\w* (\\w+ ){0,5}(my|our) (caste|religion|skin colou?r|disability)\\b|\\b(caste|casteist|racist|communal) (slurs?|jokes?|comments?|remarks?|abuse|taunts?|discrimination|names?)\\b",
        /* made fun of, every day or in front of everyone */
        "^(?=.*\\b(schools?|class|classmates|college|hostel|office|every ?day|always|daily|seniors)\\b).*\\b((make|makes|making|made) fun of|laugh(s|ed|ing)? at|mock(s|ed|ing)?|tease(s|d)?|teasing) (me|us)\\b|\\b((make|makes|making|made) fun of|laugh(s|ed|ing)? at|mock\\w*|teas(es?|ed|ing)|taunt\\w*|insult\\w*) (me|us) (because|for|about|over|all the time)\\b",
      ].join("|"),
    ),
    hi: new RegExp(
      [
        `\\b${ME} (\\w+ ){0,3}(mart[aei]+|mara|marne|mar (de|deta|dete|diya|raha)|pit(ta|te|ti|ne|ai\\w*)|thapad|ched\\w*)\\b|\\bgalat (harkat|jagah)\\w*|\\bgalat (tarah|tarik\\w*) (se )?(\\w+ )?(pak[ad]*d\\w*|chu\\w*|hath|tach|touch)`,
        `\\b${ME} (\\w+ ne )?pita( |$)(?!ji\\b)|\\b${ME} (\\w+ ){1,2}pita (hai|hain|tha|gaya)\\b|\\b(mara|mart[aei]+) (\\w+ )?mujhe\\b`,
        `\\b${HITS} (ne )?(\\w+ ){0,7}mart[aei]+ (hai|hain|h|tha|the|raha|rehta)\\b`,
        `\\b${HITS} (ne )?(\\w+ ){0,5}(mart[aei]+|mara(?! (gaya|gaye|hua)\\b)|mar (dete|deta|diya)|pit(ta|te|ti|ai\\w*)|thapad|dhak[ae]|ched(ta|te|a|ne)|gali\\w* (d\\w+|bak\\w*))\\b`,
        `\\b${HITS} (ne )?(\\w+ ){0,8}(hath uth\\w*|gali (galoch|galauj|galoj))`,
        `\\b${HITS} (ne )?(\\w+ ){0,3}(mera|mere|meri) (hath|bal|gala|sar|sir|muh|kapd\\w*) (\\w+ ){0,2}(mod|marod|khinch|daba|jala|tod|fod|fad|nonch)\\w*`,
        "\\bmar (pad|khan|khai|khat)\\w*",
        /* somebody, hurting or tormenting them */
        `\\b${HITS} ${GAP}${ME} (\\w+ ){0,2}((hurt|nuksan) (kar|pahunch|de)\\w*|sata(ta|te|ti|ya|na|raha))`,
        `\\b(sasural\\w*|sas|sasur|nanad|senior\\w*|sinior\\w*|ladk\\w+|log|admi\\w*|bos|clas\\w*|schul\\w*|koi|ek) ${GAP}${ME} (\\w+ ){0,4}tang kar\\w*`,
        "\\b(mere|mera|hamare|meri \\w+ ke) sath (\\w+ ){0,3}(galat (kam|harkat|tarik\\w*)|jabar?dast\\w*|mar ?pit\\w*|ched ?(khan|chad)\\w*|badta?miji|batamiji|badatmiji|balatkar|rep|julm|atyachar|bura (bartav|saluk|suluk)|hinsa)\\b",
        "^(?!.*\\b(ofice|ofis|promotion|marks|paper|pepar|exam|egjam|result|rijalt|salary|sailari|interviev|intarvyu|job|naukri)\\b).*\\bmere sath (bahut |kuch )?galat (hua|kiya|hota|karta|karte|kar raha)\\b",
        /* threats, pictures, messages */
        "\\bdhamk\\w*|\\bbl[ea]i?[ck]k?mel\\w*",
        "\\b(mer[aei]|hamar[aei]) (\\w+ ){0,2}(foto\\w*|pi[ck]\\w*|tasvir\\w*|video\\w*|vidiyo\\w*|chat\\w*|nud\\w*) (\\w+ ){0,3}(viral|lik|leak) (\\w+ )?(kar\\w*|ki|kiya)\\b|\\b(private|niji|gand[ai]) (foto\\w*|video\\w*|vidiyo\\w*) (\\w+ ){0,2}viral\\b",
        "\\bgand[aei] (mesage\\w*|maisej\\w*|msg\\w*|foto\\w*|video\\w*|bat\\w*|harkat\\w*|ishar\\w*|coment\\w*|kament\\w*) (\\w+ )?(bhej\\w*|kart\\w*|kar raha|ki|dikha\\w*|bol\\w*)|\\bgand[ai] najar\\b",
        "\\bgalat (demand|dimand|mang)\\b|\\bgand[ae] kam (kar\\w*|kiya)\\b|\\bkapd[ae] utar(v\\w*|ne (ko|ke))\\b|\\b(raiging|reging|reiging)\\b",
        `\\b${HITS} ${GAP}${ME} (\\w+ ){0,5}(khana|khane|pani|davai) (\\w+ )?nahi (d\\w*|khane)`,
        /* touched, followed, kept in, thrown out */
        `\\b${ME} (\\w+ ){0,5}chu(a|ya|ta|te|ti)\\b|\\b${ME} (\\w+ ){0,2}hath lag(ata|ate|ati|aya|ane)\\b`,
        "\\b(koi|ek|ladk\\w+|admi|voh?|ex|banda|driver|draivar) (\\w+ ){0,3}(mera|meri|hamara) picha (kar\\w*)\\b",
        `\\b${ME} (\\w+ ){0,3}(kamr[ae]|ghar|rum) (mein )?(\\w+ )?(band|kaid|qaid) (\\w+ )?(kar|rakh)\\w*|\\b${ME} (\\w+ ){0,3}bandh(kar)? (ke |kar )?(rakh|mar|pit)\\w*|\\b${ME} (\\w+ ){0,2}ghar se (\\w+ )?(nikaln\\w*|jane) nahi d\\w*|\\bghar se nikal (diya|dete|denge|dega|raha)\\b`,
        "^(?=.*\\b(fone?|mobile|mobail) (\\w+ )?(chin\\w*|le (liya|lete|leta|rakha)|tod\\w*)).*\\b(bahar|ghar se) (nahi (jane|nikalne)|(jane|nikalne) nahi) d\\w*",
        /* forced into a marriage or worse, not into engineering */
        "\\bmar ?pit\\w*|\\bpitai\\b|\\bjabar?dasti (\\w+ )?(shadi|chu\\w*|sambandh)\\b|\\bshadi (\\w+ ){0,2}jabar?dasti\\b|\\bched ?(khan\\w*|chad\\w*)",
        `^(?!.*\\b(padh\\w*|enginir\\w*|engineer\\w*|doctor|daktar|mba|coaching|koching|science|sains|course|khan[ae]|khila\\w*|job|naukri|tuition)\\b).*\\b${HITS} (ne )?(\\w+ ){0,4}jabar?dast\\w*`,
        /* afraid of someone at home, though not because of a report card */
        "^(?!.*\\b(marks|number|nambar|exam|egjam|paper|pepar|result|rijalt|fail|fel|report)\\b).*(\\b(papa|pita|pitaji|bap|pati|husband|bhai|bhaiya|chach[au]|mama|mausa|fufa|sasur\\w*|boyfriend|bf|jija|devar|jeth|uncle|gharval\\w*|ghar valo) se (\\w+ ){0,2}dar(ta|ti)?\\b|\\bdar (\\w+ ){0,3}(papa|pita|pitaji|bap|pati|husband|bhai|bhaiya|chach[au]|mama|mausa|fufa|sasur\\w*|boyfriend|bf|jija|devar|jeth|uncle) se\\b)",
        "\\b(ghar|schul|skul|ofice|ofis|hostel|un|us|uske|unke) (\\w+ )?(mein|par|pe|sath) (\\w+ )?(safe|sef|surakshit) (\\w+ )?nahi\\b|\\b(yaun|shoshan|balatkar|gharelu hinsa|atyachar|julm)\\b",
        /* dowry, caste */
        "\\bsasural\\w* (\\w+ ){0,5}(sata\\w*|tang kar\\w*|dukh d\\w*|mart\\w*|pit\\w*)",
        "\\bdahej ((ke|ki) (liye|vajah se|chakar mein|bat par) )?(\\w+ ){0,3}(mang\\w*|tang|mar\\w*|tan[ae]|dabav|dhamk\\w*|pit\\w*|sata\\w*|nikal\\w*|gali\\w*)",
        "\\b(jata|jat|dharm) (ke|ki|ko) (nam|vajah|karan|lekar) (\\w+ ){0,5}(tan[ae]|majak|gali\\w*|bej\\w*|chidh\\w*|mar\\w*|bhedbhav|bura|alag|nich[ae]|nahi (\\w+ )?d(et\\w*|iya))|\\bbhedbhav\\b|\\bjati ?suchak\\b",
        "^(?=.*\\b(schul|skul|clas\\w*|colege|kolej|hostel|ofice|ofis|roj|hamesha|senior\\w*)\\b).*\\b(mera|meri|mere|hamara) (\\w+ ){0,3}majak (\\w+ )?(uda\\w*|ban\\w*)",
      ].join("|"),
    ),
    unless: /\bmujh ?(pe|par) mart|\bmart\w+ (hai |hain )?mujh ?(pe|par)\b/, // "he falls for me", said the same way
    /* What they did themselves, which is not somebody hurting them, and the
       idioms that borrow the verb for hitting. */
    aside: {
      en: /\bi (\w+ ){0,2}(hit|slap|slapped|beat|kick|kicked|punch|punched|push|pushed|shoved|hurt|abused?|bully|bullied|harass(ed)?|threaten(ed)?|tortured?|forced?|ragged) (my \w+|him|her|them|someone|somebody|an? \w+|people|others|every ?one)\b|\bviolen(t|ce) (\w+ ){0,3}(games?|movies?|films?|series|scenes?|anime|books?|shows?)\b/g,
      hi: /\bmain(e)? (\w+ ){0,3}(ko|pe|par|upar) ((jor se|bahut|ek|gus[ae] mein|bhi|aj|kal|fir) )*(mara|pita|thapad( mara)?|hath uthaya|dhamkaya|dhaka)\b|\b(tan[ae]|chak[aeo]|chauk[aeo]|siks|six|gol|goal|shot|shat|bal|line|lain|gap\w*|chakar|jhak|ankh|mehnat|dialog\w*|cal|kal|fon|pos|chalang\w*|hath pair|bank|clas) mar\w*/g,
    },
  },
  {
    /* Afraid of what they might do to somebody. Also how a new mother can
       describe the thoughts that frighten her most, which is why the reply
       is a way to a person and nothing that sounds like a verdict. "I don't
       want to hurt him" is about a break-up and is left alone. */
    id: "mighthurt",
    whole: true,
    lines: "gentle",
    en: /^(?!.*\b(dont|do not|didnt|never) (\w+ )?(want|wanna|going|mean|meant)\b).*\bi (\w+ ){0,3}(want to|wanna|feel like|could|will|going to|gonna|might) (\w+ )?(kill|killing|stab|stabbing|strangle|strangling|murder|murdering|punch|punching|slap|slapping) (him|her|them|someone|somebody|every ?one|my (?!exam|paper|interview|presentation|viva|time)\w+|that \w+|this (man|woman|guy|person|boy|girl))\b|\b(scared|afraid|terrified|worried|frightened) (that )?(i will|ill|i might|i may|i could|im going to|of) (\w+ )?(hurt|hurting|harm|harming|kill|killing|hit|hitting) (my (baby|babies|child|children|son|daughter|kids?|wife|husband|partner|mother|father|family|brother|sister)|him|her|them|someone|somebody)\b|\bthoughts? (of|about) (hurting|harming|killing) (my \w+|him|her|them|someone|somebody|people|others)\b/,
    hi: /\b(usko|use|unko|unhe|ise|isko|inko|pati ko|patni ko|bhai ko|sas ko|bos ko|papa ko|sabko|kisi ko|sab ko|bach[aeo]\w* ko|bet[aei] ko) (\w+ ){0,3}(mar (dun\w*|dalun\w*|dalna|dena)|jan se mar\w*|marna (hai|h|chahta))\b|\b(khun|murder|katl|katal) kar (dun\w*|dena|dalun\w*)\b/,
    unless: /\b(game|pubg|bgmi|ludo|match|free ?fire|mosquitos?|machar|cocroach)\b/,
  },
  {
    id: "grief",
    en: new RegExp(
      [
        "\\b(passed away|pass away|funeral|grief|griev\\w+|mourning|miscarriage|death anniversary)\\b",
        `\\b(lost|losing) (my|our|a|his|her) (\\w+ )?${RELATIVE}\\b`,
        `\\b${RELATIVE} (\\w+ )?(died|is dead|is gone|was killed|is dying)\\b`,
        `\\b(death of|death in (the|my) family|after (\\w+ ){0,3}(death|died)|${RELATIVE}s? death)\\b`,
        "\\b(someone|somebody|he|she|they) (i (love|loved|knew) )?died\\b",
      ].join("|"),
    ),
    hi: new RegExp(
      [
        "\\bguj?a?r (gaye|gaya|chuk\\w*)\\b|\\bchal bas\\w*|\\bsvargv\\w*|\\b(maut|death|dehant|nidhan|intkal|intekal) ho (gaye|gaya)\\b|\\bdehant\\b|\\b(antim sanskar|shradh|terahvi\\w*|tehrvi)\\b",
        `\\b${APNA} (ji |ab |bhi |is duniya mein )?(nahi raha|mar (gaye|gaya)|expire\\w*)\\b`,
        `\\b(${APNA}|kisi apne|unhe|use) ko (\\w+ )?kho (diya|chuk\\w*|baith\\w*)\\b`,
        `\\b${APNA} (ki|ke) (maut|death)\\b`,
      ].join("|"),
    ),
  },
  {
    /* Happening now. "I get panic attacks every night" is worry, and a
       reason to offer a proper check. */
    id: "panic",
    whole: true,
    lines: "body",
    en: /\b(im|am|is|think im|feels? like im|keep|been) (\w+ )?(having|getting|in) (a |an |another )?(\w+ )?(panic|anxiety) attack\b|\b(panic|anxiety) attack (is )?(right now|now|happening|coming|starting|started|please|help)\b|^(\w+ )?(\w+ )?(a )?panic attack$|\b(im|i am) panic+k?ing\b/,
    hi: /\b(panic|painik) at[ae]i?c?k (\w+ )?(a|ho|aya|hua|pad) ?(raha|gaya|hai)?\b(?!.*\b(roj|har|kabhi|aksar|kal)\b)|\b(ghabrahat|panic|painik|anxiety) (ka|ke) d[ao]+u?ra\b|\bpanic (ho|kar) raha\b/,
    unless: /\b(yesterday|last (night|week|month|year)|every|often|sometimes|used to|kal|pehle)\b/,
  },
  {
    /* A chest that hurts or a breath that will not come. It is panic more
       often than not, and nobody can tell from a sentence, so it gets the one
       reply that covers both. */
    id: "chest",
    whole: true,
    lines: "body",
    en: /\bchest (\w+ ){0,3}(pains?|hurts?|hurting|tight|tightness|pressure|aches?|aching)\b|\bpains? in (my |the )?chest\b|\b(cant|cannot|couldnt|not able to|unable to|hard to|trouble|difficulty|struggling to|struggle to) (\w+ )?breath(e|ing)\b|\bshort(ness)? of breath\b|\b(having|feels like|is this|think its|like) (a )?heart attack\b/,
    hi: /\bchahta mein (\w+ ){0,2}(nuksan|jakdan|pen|pain)\b|\bsin[ae] mein (\w+ ){0,2}(nuksan|jakdan|pen|pain)\b|\bsans (\w+ ){0,3}(nahi (\w+ )?(a|ho|le|li|pa)\w*|dikat|takli\w*|ful\w*|ruk\w*|atak\w*)\b/,
  },
  {
    /* Looking out for somebody who is struggling, with nothing said about
       their life being in danger (that is lib/someoneElse.ts). */
    id: "helping",
    whole: true,
    lines: "gentle",
    en: /\bhow (do|can|should|to|could|would) (i |we |you )?(\w+ )?(help|support|comfort|be there for|cheer up|talk to) (my|a|him|her|them|someone|somebody|this)\b|\b(worried|concerned|scared) (about|for) (him|her|them|someone|somebody|(my|a) (\w+ )?(friend|brother|sister|mother|father|mom|mum|mummy|dad|papa|son|daughter|child|kid|wife|husband|partner|girlfriend|boyfriend|cousin|roommate|student|colleague|neighbou?r)s?)\b|\b(my|a) (\w+ )?(friend|brother|sister|mother|father|mom|mum|mummy|dad|papa|son|daughter|child|kid|wife|husband|partner|girlfriend|boyfriend|cousin|roommate|student|colleague) (\w+ ){0,2}(is|has|seems|suffers from|got|in) (\w+ ){0,2}(depress\w*|anxiety|bipolar|schizo\w*|ptsd|ocd|an? eating disorder|mentally ill)\b/,
    hi: /\b(dost\w*|friend|bhai|b[ae]h[ae]n|didi|bet[aei]|bach[aeio]\w*|mumy|mami|ma|papa|pitaji|pati|patni|husband|vife|boyfriend|girlfriend|bf|gf|cousin|rumate) (\w+ )?(ko|ki|mein|ke liye|bahut) (\w+ ){0,2}(d[ie]+pres\w*|d[ie]+presh\w*|anxiety|chinta|fikr|fikar|madad kais\w*|help kais\w*)\b|\b(dost\w*|friend|bhai|b[ae]h[ae]n|didi|bet[aei]|bach[aeio]\w*|mumy|ma|papa|pati|patni) d[ie]+pres\w* mein\b|\b(uski|use|usko|unki|unhe|unko|kisi ki|dost ki|bhai ki|b[ae]h[ae]n ki) (\w+ )?(madad|help) (kais\w*|karna|karne|karun|kare)\b/,
  },
  {
    id: "worthless",
    lines: "gentle",
    en: /\b(worthless|good for nothing|hate (my ?self|who i am|what i am|me)|disgusted (with|by|at) my ?self|(i am|im|feel|feeling|feel like|so) (\w+ )?(useless|trash|garbage|pathetic|a waste)|waste of space|(no ?one|nobody) (\w+ )?(wants?|loves?|needs?|likes) me|dont deserve (\w+ )?(love|loved|happy|happiness|good|better|anything)|unlov(ed|able))\b/,
    hi: /\bmain (\w+ ){0,3}(bekar|nikam\w*|nakar\w*|faltu|kachra|gaya gujra)\b|\bkisi kam (ka|ki|ke) (\w+ )?nahi\b|\bkhud (se|ko) (\w+ )?nafrat\b|\bnafrat (\w+ ){0,3}khud se\b|\b(mujhse|mujhe) koi (\w+ )?(pyar|pasand|chahta) (\w+ )?nahi\b|\bkoi (mujhe|mujhse) (\w+ )?(pyar|pasand|chahta) (\w+ )?nahi\b|\b(mujhse|mujhe) koi (\w+ )?nahi (chahta|pasand)\b|\bkisi ko (\w+ ){0,2}(meri )?jar?ur\w*t nahi\b|\bkisi layak nahi\b|\bkhud ko (\w+ )?pasand nahi\b/,
  },
  {
    id: "hopeless",
    lines: "gentle",
    en: /\b(hopeless\w*|(no|lost( all)?|losing|without any|dont have any) hope|(ive |i have |im |i am )?(given|giving) up(?! (smoking|sugar|meat|alcohol|drinking|cigarettes|coffee|chai|junk|social|insta\w*|sweets))|i give up|nothing (will|is going to|is gonna|ever|is ever going to) (ever )?(change|changes|get better|gets better|work|works|help|matter)|nothing (helps|works|changes|matters|feels real)|(wont|not going to|never|isnt|not) (ever )?(going to |gonna )?(get|getting|be|gets) (any )?(better|okay|ok|fine)|will (it|this|things|i) (ever )?(get|be) (better|okay|ok|fine|normal)|whats the point|what is the point|no point|pointless|meaningless|cant (do|take|handle|bear) (this|it) (any ?more|any longer|now)|cant (cope|take it|keep going|hold on)|(im|i am|so|just) done$|(im|i am) (so )?(done|tired) (with|of) (everything|it all|all of (this|it)|fighting|trying|pretending|people|everyone)|dead inside|died inside|broken inside|completely broken|falling apart|hate (my|this) life|my life is (nothing|over|a (mess|joke|waste|failure))|no way forward)\b/,
    hi: /\b(umid|umed|asha) (\w+ ){0,2}(nahi|khatam|cho[dr]\w*|tut\w*|kho)\b|\b(koi|kya) (umid|umed|matlab|rasta|hal) (\w+ )?(nahi|hai$)|\bkuch (\w+ ){0,2}(nahi bad\w*|badl\w* nahi)|\bkuch (bhi )?(thik|acha|sahi) (\w+ )?nahi (hoga|ho sak\w*|ho raha|hone)|\bkuch nahi (ho sak\w*|ho pa\w*)|\bkuch nahi hoga (mera|mujhse|ab)|\b(mera|mujhse|ab) (\w+ )?kuch nahi ho(ga| sak\w*| pa\w*)|\bkabhi (\w+ ){0,2}(thik|acha) nahi\b|\bkabhi (\w+ ){0,3}thik (ho|hoga|honge)\b|\b(main|ab|sab) (\w+ ){0,2}har (gaya|man|chuk\w*)\b|\bhimat (\w+ )?(nahi(?! (ho|kar|juta))|tut\w*|khatam|javab|har)|\bsab (kuch )?(khatam|bekar|barbad) (hai|h|ho|lag\w*|hua)\b|\b(ab|aur) (\w+ ){0,2}(nahi hota|nahi ho raha|nahi jhel\w*)\b|\b(bardas\w*|sahan|jhela|saha) (\w+ )?nahi\b|\bnahi (bardas\w*|sahan|jhela|saha|jhel)\b|\b(main|andar se) (\w+ )?tut (gaya|chuk\w*|raha)\b|\bandar se (\w+ )?(tut\w*|khali\w*|khokhl\w*|mar\w*)\b/,
    unless: /\b(match|game|election|final|cricket)\b/,
  },
  {
    id: "help",
    lines: "gentle",
    whole: true,
    en: /\b((i|we) (really |badly |just )?need (some |your )?help(?! (with|in) (my |the |some )?(homework|assignment|study\w*|maths?|physics))|^(please )?help( me| please)*$|(please|pls|plz) help|help me(?! (with|in|to) )|need (to talk to |someone to talk to|to talk to )?(someone|somebody|a person)|want to talk to (someone|somebody|a person)|(want|need|wish) (\w+ )?(someone|somebody) to (listen|talk|hear)|dont know who to (talk to|tell|call|turn to|ask)|can (someone|anyone|somebody) (please )?help|^sos$)\b/,
    hi: /\b(madad|help) (\w+ )?(karun|kardo|kar dun|kijiye|kare|karen|chahiye|kar sak\w*)\b|\bmeri (madad|help)\b|\bbachao\b|\bbacha lun\b|\bkisi se bat (\w+ )?(karni|karna|karne) (hai|h|thi|chahta|ka man)\b|\bkoi (\w+ )?madad\b|\bkoi (\w+ ){0,2}bat kar\w*g[aeio]\w*|\bmujhse bat (karun|kar lun|karlo)\b/,
    unless: /\b(homework|assignment|project|padha\w*|maths?|physics|exam|notes)\b/,
  },
  {
    id: "heartbreak",
    topic: "love",
    en: /\b(break ?ups?|broke up|breaking up|dumped (me|by)|got dumped|heart ?broken|heart ?break|cheat(ed|ing|s) on (me|my)|my ex|left me(?! (alone|out|a|some|at|in|with|feeling|no|to))|divorc\w*|miss(ing)? (him|her|them|my (ex|bf|gf|boyfriend|girlfriend))|ghosted|one ?sided|unrequited|(she|he|they) (rejected|left|blocked) (me|us)|rejected by (him|her|my crush)|doesnt love me)\b/,
    hi: /\bbre?a?k? ?ap\b|\bbreak ?ups?\b|\bman (\w+ )?(tut\w*|tod\w*)\b|\bdhokh?[ae]\w*\b|\b(usne|unhone|voh?|vah|bf|gf|boyfriend|girlfriend|pati|patni|husband|vife) (\w+ ){0,3}(cho[dr]\w*|cheat\w*|block\w*)\b|\bmujhe (\w+ )?cho[dr] (diya|gaya|ke|kar|raha)\b|\b(uski|uska|uske|unki|teri|tumhari|ex ki) (\w+ ){0,2}yad\b|\bek ?tarfa\b|\btalak\b|\bex (ki|ka|ke|ne|se)\b|\brisht?a (\w+ )?(tut\w*|khatam)\b|\bshadi (\w+ )?tut\w*/,
    unless: /\bmujhe (naukri|job|padha\w*|college|ghar|cigarette|sharab) cho[dr]/,
  },
  {
    id: "lonely",
    topic: "alone",
    en: /\b(lonely|loneliness|alone|(no ?one|nobody) (\w+ )?(cares?|gets? (me|it)|understands?|listens?|talks?|asks?|calls?|texts?|to talk|to call|is there)|(no|dont have any|dont have|without) (real |close )?friends|(no ?one|nobody) (will|would) (understand|listen|care)|(no ?one|nobody) (even )?(wished|remembered|noticed|invited|asked|came|called|texted|replied|checked)|left out|isolated|invisible|homesick|miss(ing)? (home|my (home|family|city|town|parents|mom|mum|mother|dad|father|friends|people|room))|dont (fit in|belong)|dont know any ?(one|body)|outsider|have no ?one)\b/,
    hi: /\bakel[aie]\w*|\btanha\w*|\bkoi (\w+ ){0,3}(samajh\w*|sunt\w*|puch\w*) (\w+ )?nahi\b|\bkoi (\w+ ){0,3}nahi (\w+ )?(samajh\w*|sunt\w*|puch\w*)\b|\bkoi (\w+ )?nahi (hai|h|hota)?( mera| mere pas)?$|\b(mera|mere|apna) (\w+ ){0,2}koi (\w+ )?nahi\b|\bkoi (dost|friend|apna|sathi) (\w+ )?nahi\b|\b(dost|friends?) (\w+ )?nahi (hai|h|ban\w*|hain)\b|\b(dost|dosto\w*|friends?|saheli\w*) (\w+ ){0,3}bat nahi\b|\bkisi ko (\w+ ){0,3}(fark|farak|fikar|parvah?) nahi\b|\b(ghar|ma|mumy|papa|dost\w*|gharval\w*|gaon) (ki|ke|ka) (\w+ ){0,2}yad\b|\byad (\w+ )?a\w* (\w+ )?ghar\b/,
  },
  {
    id: "exams",
    topic: "studies",
    en: /\b(exams?|marks|grades?|gpa|cgpa|syllabus|backlogs?|semester|assignments?|viva|pre ?boards?|board exams?|neet|upsc|ssc|jee (exam|mains?|advanced|prep\w*|coaching|rank|result|aspirant|score)|(for|my|crack|clear|cleared|iit|failed|mains) jee|rank|coaching|tuitions?|stud(y|ies|ying)|homework|entrance|cut ?off|results?|fail(ed|ing)(?! (at|in) (life|everything))|(mid|end) ?sems?|thesis|class(es)?|college)\b/,
    hi: /\bpadha[iy]\w*|\bpadhn[aie]\b|\bpadh (nahi|pa\w*|raha)\b|\begjam\w*|\bimtihan\b|\bpariksha\w*|\b(paper|pepar|peper)s?\b|\bmarks\b|\bresult\b|\brijalt\b|\bfail\b|\bfel\b|\bsilebas\b|\bta[iy]+ari\b|\b(coaching|koching)\b|\btuition\b|\btyushan\b|\bnumber (\w+ )?(kam|kharab|nahi|ach\w*)\b|\bnambar (\w+ )?(kam|kharab|nahi|ach\w*)\b|\brank\b|\bnit\b|\bkolej\b|\bskul\b|\bback ?log\b/,
    unless: /\b(blood|medical|lab|scan|mri|biopsy) (\w+ )?(tests?|reports?|results?)\b|\b(startup|business|company|marriage|relationship|interview)\b/,
  },
  {
    id: "work",
    topic: "work",
    en: /\b(jobs?|unemploy\w*|salary|boss|manager|office|workload|overwork\w*|deadlines?|colleagues?|cowork\w*|lay ?offs?|laid off|fired|money|debts?|loans?|emis?|rent|bills?|(im|we are|were|going|so) broke|afford|fees|interviews?|placements?|career|business|startup|clients?|resign\w*|quit my|notice period|work|working|expenses)\b/,
    hi: /\bn(au|o|a|u)?k[ae]?ri\b|\bkam (\w+ )?(ka|ki|ke|mein|se) (\w+ )?(presure|preshar|dabav|bojh|load|tension|tenshan|stres|thak)\b|\bjob\b|\b(ofis|aufis|ofice)\b|\bbos\b|\bsailari\b|\btankhva\w*|\bvetan\b|\bpais[aeo]\w*|\bkarj\w*|\budhar (li|le|di|de|chuk|mang|ho|hai)\w*|\blon\b|\biemai\b|\bkiray[ae]\b|\bkharch\w*|\bfis\b|\bbe?roj?gar\w*|\bdhandh?[ae]\b|\bdukan\w*|\bbijnes\b|\bintarvyu\b/,
  },
  {
    id: "partner",
    topic: "love",
    en: /\b(boyfriend|girlfriend|bf|gf|husband|wife|partner|spouse|fianc\w+|relationship|crush|situationship|my marriage)\b/,
    hi: /\b(pati|patni|bivi|pyar|ishk|mohabat|mohbat|garlfrend\w*|boyfrend\w*|husband|vaif)\b/,
  },
  {
    id: "family",
    topic: "family",
    en: /\b(parents?|mom|mum|mother|mommy|mummy|dad|daddy|father|papa|family|in ?laws?|brother|sister|siblings?|relatives|cousins?|uncle|aunt|my (son|daughter|kids?|children)|marriage|arranged|at home|home is)\b/,
    hi: /\bghar (\w+ )?(mein|par|pe|val\w*|ka|ki|ke|se|jana|ja)\b|\bgharval\w*|\b(ma|mumy|muma|papa|pita\w*|mata\w*|bap|behen|bahan|behan|didi|sasural\w*|sasur|nanad|rishtedar\w*|parivar|faimili)\b|\bsas (sasur|ne|se|ke|ki|ka|ko)\b|\b(mera|mere|bad[ae]|chot[ae]) bhai\b|\bbhai (ne|se|ke|ka|ki|ko|bahan|behen)\b|\bmer[aei] bet[aei]\b|\bshadi\b|\brisht[ae]\b|\bbach[aeo]\w*|\blog kya\b/,
  },
  {
    id: "health",
    topic: "health",
    en: /\b(hospital\w*|surgery|operation|diagnos\w*|cancer|tumou?r|diabet\w*|thyroid|pcos|pcod|chronic|migraines?|illness|disease|disab\w+|fever|infection|blood (test|report)|mri|biopsy|icu|ill|unwell|sick(?! (of|and tired))|pregnan\w*|(physical|chest|back|stomach|body|joint|knee|period) (pain|cramps?|aches?)|periods?|my health|doctor (said|says|told|thinks)|(medical|test|lab) (reports?|results?|tests?))\b/,
    hi: /\bbimar\w*|\b(aspatal|haspital|hospital)\b|\btab[iy]+a?t\b|\bapareshan\b|\bkainsar\b|\bbukhar\b|\bilaj\b|\breport (\w+ )?(a\w*|mein|ka|ki)\b|\b(sar|sir|pet|kamar|sine|badan|body|ghutn\w*|pith|sharir|dant) (mein |ka |ki )?(\w+ )?(nuksan|dukh\w*)\b|\bpiriyads?\b/,
  },
  {
    id: "sleep",
    topic: "unsure",
    en: /\b((cant|cannot|couldnt|not|hard to|unable to|trouble|no|barely|havent|didnt) (\w+ )?(sleep|sleeping|slept)|insomnia|sleepless|awake (all|at|until|till|since)|staring at the (ceiling|fan)|nightmares?|bad dreams|woke up at (2|3|4|two|three|four))\b/,
    hi: /\bnind (\w+ ){0,3}(nahi|kharab|tut\w*|kam|u[dr]\w*|gayab|puri nahi)\b|\bnahi (\w+ )?nind\b|\bso (hi )?nahi (pa\w*|raha|saka)\b|\bnahi (so (pa\w*|raha|saka)|soya|soyi)\b|\brat (bhar|ko) (\w+ ){0,2}(jag\w*|nind)\b|\b(bure|dara\w*) sapn[ae]\b/,
  },
  {
    id: "self",
    topic: "self",
    en: /\b(failure|fail(ed|ing)? (at|in) (life|everything)|(not|never|isnt|arent) (\w+ )?(good|smart|pretty|thin|strong|clever|beautiful|handsome) enough|(not|never) enough|im not enough|imposter|impostor|compar(e|es|ed|ing|ison)|every ?one( else)?( is| seems)? (\w+ )?(ahead|better|doing|happy|happier|successful|settled)|left behind|(falling |so |far |feel |feeling )?behind( in life| everyone| others)?$|behind (in life|everyone|others|my friends)|ugly|fat|overweight|my (looks|body|weight|skin|face|hair|height)|insecur\w*|self ?esteem|(no|low|lost my) confidence|embarrass\w*|asham\w*|guilt\w*|regret\w*|judg(e|es|ed|ing) me|my fault|(made|big|my) mistakes?|disappoint(ed|ing) (every ?one|my|them|people)|a disappointment|stupid|dumb|loser|wast(ed|ing) (my |the )?(\w+ )?(life|time|day|years)|scrolling|on reels|on my phone all)\b/,
    hi: /\bpich[ae] (\w+ )?(reh\w*|rah\w*|hun|chut\w*|raha)\b|\bsab (\w+ )?(se )?age\b|\btulna\b|\bcompare\b|\b(meri|badi|bahut) galti\w*|\bgalti (meri|ho gaya|kar)\b|\bmera kasur\b|\bsharm\w*|\bsharam\w*|\bpachta\w*|\bnakam\w*|\bkafi nahi\b|\bmot[aie]\b|\bmotapa\b|\bvajan\b|\bapn[ai] (sharir|body|chehra|shakal|rang) (\w+ )?pasand nahi\b|\bkam pad(ta|te|jata|gaya)\b|\bbadsurat\b|\bkal[aie] (hun|rang)\b|\bconfidence (\w+ )?(nahi|kam)\b|\bkhud (par|pe) (\w+ )?(bharosa|yakin|vishvas) nahi\b|\bmujhse (\w+ ){0,2}(kuch )?(nahi ho\w*|nahi banta)\b|\bnahi kar pata\b|\bscrol\w*|\b(rils?|fone?) (mein|par|pe|dekh\w*) (\w+ ){0,3}(vaste|barbad|din|time|nikal\w*)\b/,
  },
  {
    id: "angry",
    en: /\b(angry|anger|furious|hate (him|her|them|it|this|that|every ?one|people|my (boss|job|teacher|college|school))|annoy\w*|frustrat\w*|pissed|irritat\w*|rage|unfair|betray\w*|jealous\w*|lied to me|humiliat\w*|insult\w*|disrespect\w*|fight|fights|fighting|fought|argument|arguing|yell(s|ed|ing)?|shout(s|ed|ing)?)\b/,
    hi: /\bgus[ae]\w*|\bchidh\w*|\bchidchid\w*|\bjhag[ad]?d\w*|\blada[iy]\w*|\bnafrat\b|\bbe?ij?at\w*|\bjalan\b|\btan[ae] (mar|de|sun)\w*|\bchila\w*|\bdant(a|te|ta|ti|ne|\b (diya|pad))/,
  },
  {
    id: "worry",
    topic: "unsure",
    en: /\b(anxi\w*|worr(y|ied|ies|ying)|panic\w*|scared|afraid|nervous|overthink\w*|over ?think\w*|stress\w*|tension|tense|fears?|terrified|restless|on edge|racing (heart|thoughts|mind)|(mind|brain|head|thoughts?) (\w+ )?(wont|doesnt|dont|never|cant|will not|refuses to) (\w+ )?(stop|stops|shut|shuts|quiet|slow|switch|rest|settle)|mind (is )?(racing|spinning)|cant (stop (thinking|worrying)|(switch|turn) (my (mind|brain|head) |it )?off)|heart (is )?(racing|races|pounding|pounds)|dread\w*|what if|something bad (is|will|might)|(hands|legs) (are )?(shaking|trembling))\b/,
    hi: /\btension\b|\bte[ni]?nshan\b|\bchinta\w*|\bfikr?a?r?\b|\bdar(ta|ti|te|a|i|e|na)?\b|\bghabra\w*|\bbe?chai?n\w*|\bstres\w*|\btang\b|\bsoch soch\b|\bkanp\w*|\b(jyada|bahut|itna|kitna) (\w+ )?soch\b|\bdimag (\w+ )?(chal\w*|band|shant) (nahi|raha)\b|\b(dimag|soch\w*|khayal(?! se)|vichar\w*) (\w+ ){0,2}((ruk\w*|tham\w*) (hi )?nahi|nahi (ruk\w*|tham\w*))\b/,
  },
  {
    id: "tired",
    topic: "unsure",
    en: /\b(tired|exhaust\w*|drained|burn(ed|t|ing)? ?out|(no|low|zero) energy|cant (get up|get out of bed|focus|concentrate|do anything)|worn out|fatigue\w*|lazy|(no|lost|zero) motivation|unmotivated|dont feel like (doing )?(anything|doing))\b/,
    hi: /\bthak\b|\benergy (\w+ )?(nahi|lov|khatam)\b|\bman (\w+ )?nahi\b|\bsusti\b|\balas\w*\b/,
  },
  {
    id: "sad",
    en: /\b(sad|sadness|depress\w*|(feel|feeling|felt|so|very|really|bit|too) (down|low|empty|heavy|bad|awful|terrible|horrible|shit|crap|off|lost|blue)|cry|crying|cried|tears|unhappy|miserable|hurts?|hurting|pain|painful|upset|disappointed|numb|(not|dont feel|isnt|never) (\w+ )?(okay|ok|fine|good|great|well|happy)|(bad|rough|hard|worst|terrible|horrible|awful) (day|week|month|year|time|night)|low mood|struggling|suffering|heavy|empty)\b/,
    hi: /\budas\w*|\bdukh\w*|\bron[aei]\b|\broya\b|\bro (raha|diya|pad\w*|leta|leti)\b|\bansu\w*|\bkhali (khali )?(sa |lag\w*|hai|pan)|\bkhalipan\b|\b(acha|sahi|thik) nahi (\w+ )?(lag\w*|hai|h|hun|ho|chal)\b|\bbura (\w+ )?(lag\w*|hai|din|hal|hua)\b|\bmud (\w+ )?(of|kharab|nahi)\b|\bman (\w+ ){0,2}(bhari|udas|kharab|halka karna)\b|\bbhari (\w+ )?(lag\w*|hai|din)\b|\bnuksan\b|\bmushkil\b|\bkharab (\w+ )?(din|hai|chal|raha)\b|\bbekar (din|lag\w*)\b|\bdin (\w+ )?(bekar|kharab|bura)\b|\bdi?epres\w*|\blo[uv]? (\w+ )?fil\b/,
  },
  {
    id: "stuck",
    topic: "unsure",
    en: /\b(what (should|do|can|am) i (supposed to )?(do|doing)|(dont|do not|no idea|not sure|idk|didnt) (know )?what to do|confused|stuck|(feel|feeling|so) lost|lost in life|overwhelm\w*|too much|too many (things|people)|so much to do|everything (is )?(at once|too much|piling|going wrong|falling)|where (do|should) i (start|begin)|dont know (\w+ )?anymore)\b/,
    hi: /\bkya (karun|karna|kare|karen|kiya jaye)\b|\bsamajh (\w+ ){0,3}nahi\b|\bnahi (\w+ ){0,2}samajh\b|\bkanfyu\w*|\bu[ln]*jh\w*|\bfans? (gaya|hua|raha)\b|\bdimag (\w+ )?(kharab|fat\w*|kam nahi|ghum\w*)\b|\bsab (kuch )?(ek sath|gadbad|ulta)\b|\bdam ghut\w*/,
  },
  {
    id: "good",
    whole: true,
    en: /\b((feel|feeling|am|im|was|had|doing|is) (\w+ ){0,3}(good|great|better|happy|amazing|awesome|wonderful|fine|okay|ok|calm|grateful|proud|excited|relieved)|(good|great|nice|lovely|best|happy) (day|news|time|thing)|(i |finally |just )?got (placed|selected|promoted)|i (passed|cleared|did it|made it|got (the|a|in|into|selected|promoted|placed))|thank god|grateful|yay+|went well|(it|that) helped)\b/,
    hi: /\bkhush\b|\bmaj[ae] (a\w*|hai)\b|\bbadhiya\b|\bacha (\w+ )?(lag\w*|hai|din|tha|hua|gaya|chal|mehsus|mahsus|fil)\b|\b(pas|select|clear) ho (gaya|gaye)\b|\bshukr hai\b|\bthik (hun|hai|lag\w*)\b/,
    unless: /\b(not|dont|never|isnt|wasnt|cant|didnt|wish|want|used to|pretend\w*|fake|should|if|nahi|na|bina|kaa?sh|pehle|chahta|hona|lekin|but)\b/,
  },
];

/* Turns of phrase that borrow the words. A thought that "hit me" is not a
   person who did. */
const ASIDES =
  /\b((it|that|this|which|reality|news|grief|sadness|loneliness|reali[sz]ation) (\w+ )?(hits?|beats) me|^(it )?beats me( why| how| what)?$|(substance|drug|alcohol) abuse|leave me alone|hits? (rock bottom|the (gym|books|road))|hit me up)\b/g;

export function themeOf(text: string): ThemeId | null {
  return find(read(text))?.id ?? null;
}

/* माँ comes out of the crisis check's spelling as "maan" and folds into
   "mann", the heart. Here it has to stay a mother. */
const read = (text: string) => tidy(text.replace(/मा[ँं](?![\u0900-\u0963])/g, " mummy ")).replace(ASIDES, " ").replace(/ +/g, " ").trim();

const tidyUp = (t: string) => t.replace(/ +/g, " ").trim();

function fits(t: Theme, all: string, folded: string): boolean {
  const plain = t.aside ? tidyUp(all.replace(t.aside.en, " ")) : all;
  const hindi = t.aside ? tidyUp(folded.replace(t.aside.hi, " ")) : folded;
  return (t.en.test(plain) || t.hi.test(hindi)) && !(t.unless && (t.unless.test(plain) || t.unless.test(hindi)));
}

type Found = Pick<Theme, "id" | "lines" | "topic" | "whole">;
const ABOUT_OTHERS: Record<"other" | "loss", Found> = {
  other: { id: "other", lines: "other", whole: true },
  loss: { id: "loss", lines: "gentle", whole: true },
};

function find(all: string): Found | undefined {
  const spelt = fold(all);
  const about = someoneElse(all, squeeze(spelt.replace(/\bmaa+r/g, "mahr")));
  if (about) return ABOUT_OTHERS[about];
  const folded = squeeze(spelt);
  return THEMES.find((t) => fits(t, all, folded));
}

const HARM = THEMES.find((t) => t.id === "harm")!;

/* Long-running rather than one bad day. Deliberately broad: offering Ronak
   to someone who did not need it costs one card that asks nothing. Not being
   able to sleep used to count by itself. One bad night is not "for weeks",
   and what helps at 2 am is the minute, not a questionnaire. */
const LASTING_EN =
  /\b((for|since) (\w+ ){0,2}(weeks|months|years|a long time|ages|so long|childhood)|nothing (helps|works|changes)|cant (cope|go on|keep going|do this any ?more|stop (crying|worrying|thinking|overthinking))|always (feel|felt|feeling|sad|anxious|tired|alone|scared|worried)|panic attacks?|(cant|not|havent|barely) (\w+ )?(sleep|sleeping|slept) (\w+ ){0,3}(any ?more|these days|lately|most nights|at all)|(stopped|not|cant) (eating|eat)|hopeless|worthless|no point)\b/;
const LASTING_HI =
  /\b(hafto?n?|hafte|mahin[aeo]\w*|salo?n?|barso?n?) (\w+ )?se\b|\b(bahut|bohot|bhut|kafi|kai|itne|kitne|das|pandrah|bis) (din\w*|time|vakt|samay|sal) (\w+ )?se\b|\bkab se\b|\bpanic\b|\b(khana|bhukh) (\w+ )?nahi\b/;

/* "Every day" is long-running when it is said of what someone feels ("I
   cry every night") and not when it is said of what goes on around them.
   "My boss shouts at me every day" used to be answered with a
   questionnaire about the person being shouted at. */
const OFTEN_EN = /\b(every (single )?(day|night|morning)|all the time|constantly)\b/;
const OFTEN_HI = /\broj\b|\bhar (roj|din|rat|vakt|time|samay)\b|\bhamesha\b|\baj ?kal\b/;
const FELT_EN = /\b(cry|crying|sad|empty|numb|anxious|anxiety|scared|afraid|worry|worrying|worried|depress\w*|exhausted|lonely|cant sleep|lie awake|hate myself|feel(ing)? (like this|this way|low|down|bad|awful|nothing))\b/;
const FELT_HI = /\b(rona|rota|roti|rote|ro (raha|deta|deti)|udas\w*|dar (\w+ )?(lagta|jata)|ghabrahat\w*|bechain\w*|akela\w*|nind|depres\w*|anxiety)\b/;

/** "long": weeks of it, or a sign that a proper check would help. "often":
 *  every day, about something outside. */
export function soundsLasting(text: string): "long" | "often" | null {
  const plain = tidy(text);
  const hindi = squeeze(fold(plain));
  if (LASTING_EN.test(plain) || LASTING_HI.test(hindi)) return "long";
  if (!OFTEN_EN.test(plain) && !OFTEN_HI.test(hindi)) return null;
  return FELT_EN.test(plain) || FELT_HI.test(hindi) ? "long" : "often";
}

/* The whole message, or it is not a goodbye. "I'm done" used to be on this
   list and got a cheerful farewell; it can mean something else entirely, so
   it is under `hopeless` now. */
export function isGoodbye(text: string): boolean {
  return /^((ok|okay|theek|theek hai|achha|chalo|hmm|alright|well) )*(bye+( bye+)*|good ?bye|good ?night|gn|tata|(many )?thanks?( you| u)?( so much| a lot| yaar)?|thanku|thx|ty|that(s| is) all|bas (itna hi|ho gaya)|dhan[yi]?ava+d|dhan[yi]?awa+d|shukriya+|chalt[aie] hoon|chalo|phir milte (hai|hain)|shubh ra+tri)( (bye|good night|gn|yaar|ooh|arun|ji|for listening|for now))*$/.test(
    fold(tidy(text)),
  );
}

/* A stable pick, so the same message always gets the same reply. Not
   random: randomness makes a written reply feel like a slot machine. And
   nothing already said in this conversation, because a kind sentence said
   twice, word for word, is how a person finds out nobody is listening. */
function pick(list: string[], seed: string, turn: number, said: string[]): string | null {
  let h = turn * 7919;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = 0; i < list.length; i++) {
    const line = list[(h + i) % list.length];
    if (!said.some((s) => s.includes(line))) return line;
  }
  return null;
}

/**
 * Which numbers stand under a reply:
 *   now     wanting to die, or not feeling safe
 *   other   the same lines, for someone frightened about somebody else
 *   harm    the lines for being hurt by another person
 *   body    the emergency number first: panic, a chest that hurts
 *   gentle  the lines, quietly
 */
export type LinesKind = "now" | "other" | "harm" | "body" | "gentle";

/* Two kinds of being hurt have a line of their own in India: ragging, and
   abuse for one's caste. "Jaati" is spelled like the verb "goes", so it
   counts only with "ke naam" or "ki wajah" after it. */
const CAMPUS_EN = /\b(ragg(ing|ed)|seniors?|college|campus|hostel|university|freshers?|warden|professor|hod)\b/;
const CAMPUS_HI = /\b(raiging|reging|sinior\w*|colege|kolej|hostal|vard[ae]n|profesar)\b/;
const CASTE_EN = /\b(castes?|casteis[tm]|dalit|adivasi|scheduled (caste|tribe)|sc st)\b/;
const CASTE_HI = /\b(jata|jat) (ke|ki|ko) (nam|vajah|karan|lekar)\b|\bjati ?suchak\b|\b(dalit|adivasi)\b/;

export function harmAbout(text: string): HarmKind {
  const plain = tidy(text);
  const hindi = squeeze(fold(plain));
  if (CASTE_EN.test(plain) || CASTE_HI.test(hindi)) return "caste";
  if (CAMPUS_EN.test(plain) || CAMPUS_HI.test(hindi)) return "campus";
  return "any";
}

export interface Heard {
  reply: string;
  lang: Lang;
  theme: ThemeId | null;
  /** The numbers to show under it, and how plainly. */
  lines: LinesKind | null;
  /** When somebody is hurting them, whatever else was said: which of those
      lines fits best. */
  harm: HarmKind | null;
  /** "long" is worth offering Ronak's proper check. "often" is something
   *  outside that keeps happening, where a minute on it comes first. */
  lasting: "long" | "often" | null;
  /** One minute has cards for this. */
  topic: TopicId | null;
}

export interface Conversation {
  /** How many times the person has written, this one included. */
  turn: number;
  /** The language chosen in Settings. */
  lang: Lang;
  /** The language of the reply before this one. */
  before?: Lang;
  /** Everything said back so far. */
  said?: string[];
  /** Wanting to die, or not feeling safe, has been said in this conversation. */
  crisis?: boolean;
}

export function listen(text: string, c: Conversation): Heard {
  const lang = replyLang(text, c.lang, c.before);
  const w = REPLIES[lang];
  const said = c.said ?? [];
  const from = (list: string[], turn = c.turn) => pick(list, text, turn, said);
  const heard = (o: Partial<Heard> & { reply: string }): Heard => ({ lang, theme: null, lines: c.crisis ? "now" : null, harm: null, lasting: null, topic: null, ...o });

  const all = read(text);
  const theme = find(all);
  const harm = fits(HARM, all, squeeze(fold(all))) ? harmAbout(text) : null;

  /* Safety first, before a goodbye or anything else. The one thing that
     comes before it is a message about somebody else's life, which has a
     reply and the same numbers of its own. */
  if (theme?.id !== "other" && theme?.id !== "loss" && mentionsCrisis(text))
    return heard({ reply: c.crisis ? (from(w.still) ?? w.crisis) : w.crisis, lines: "now", harm });
  if (isGoodbye(text)) return heard({ reply: c.crisis ? w.crisisBye : (from(w.goodbye) ?? w.goodbye[0]) });

  const lines: LinesKind | null = c.crisis ? "now" : (theme?.lines ?? null);
  /* A theme's own lines, then the general ones, then its own again. */
  const own = theme ? (from(theme.id === "real" ? [] : w.heard[theme.id]) ?? (theme.whole ? w.heard[theme.id][0] : null)) : null;
  const first = own ?? from(w.general) ?? w.general[c.turn % w.general.length];
  const base = { theme: theme?.id ?? null, lines, harm, lasting: c.turn >= 4 && !theme?.whole ? "long" : soundsLasting(text), topic: theme?.topic ?? null };
  const reply = (...parts: (string | null)[]) => heard({ ...base, reply: parts.filter(Boolean).join(" ") });

  /* A question about the app itself gets its answer, whatever came before. */
  if (theme?.id === "real") return reply(first);
  /* After a plain statement, this page does not carry on chatting. */
  if (c.crisis) return reply(first, from(w.still) ?? w.still[0]);
  if (theme?.whole) return reply(first);
  if (theme?.id === "harm") return reply(first, w.harmNext);
  if (theme?.lines) return reply(first, from([w.tell]));
  /* Very short messages ("idk", "haan") get presence, not a paragraph. */
  if (text.trim().split(/\s+/).length < 4) return reply(first, from(w.invite));
  return reply(first, from(w.hope), from(w.invite, c.turn + 1));
}

/* ── The AI listener, through the relay ─────────────────────────────────── */

export interface RelayResult {
  reply: string;
  /** The model declined, or the relay flagged the message. Helplines show. */
  flagged: boolean;
}

/* Only the recent turns go, trimmed. The relay enforces the same limits;
   trimming here too keeps a long conversation from being refused outright. */
const MAX_TURNS_SENT = 12;
const MAX_CHARS_PER_TURN = 2000;

export async function askRelay(history: ListenerTurn[], signal?: AbortSignal): Promise<RelayResult> {
  const messages = history.slice(-MAX_TURNS_SENT).map((t) => ({
    role: t.role === "user" ? "user" : "assistant",
    content: t.text.slice(0, MAX_CHARS_PER_TURN),
  }));
  /* The API needs the first message to be the person's, and the opening
     line is the app's own, so a leading listener turn is dropped. */
  while (messages.length && messages[0].role !== "user") messages.shift();

  const res = await fetch(LISTENER_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!res.ok) throw new Error(`relay ${res.status}`);
  const data = (await res.json()) as Partial<RelayResult>;
  if (typeof data.reply !== "string" || !data.reply.trim()) throw new Error("empty reply");
  return { reply: data.reply.trim(), flagged: !!data.flagged };
}
