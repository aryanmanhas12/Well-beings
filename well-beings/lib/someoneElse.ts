import { mentionsCrisis } from "./crisis.ts";

/**
 * Is this about somebody else?
 *
 * "My brother tried to kill himself last night" used to be read as a message
 * about family, and got a kind sentence and an offer to sort the day's
 * tensions. "My friend wants to die" got the answer meant for the friend.
 * Someone frightened for another person needs a third thing: to be told to
 * ask, to stay, and to call.
 *
 *   other  somebody is thinking of suicide, or has tried
 *   loss   somebody has died that way
 *
 * THE RULE THAT MATTERS: when it could be the person writing, it is. "My
 * brother died and I want to go too", "papa ke bina jeena nahi" and "I have
 * no friends and want to die" all have another person in them and are not
 * about that person. So:
 *   - the English patterns need a verb only a third person takes ("wants",
 *     "tried to kill herself"), which nobody types about themselves;
 *   - nothing of the writer's own ("I", "me", "main", "mujhe") may stand
 *     between the person and the thought;
 *   - what is left of the message without that clause goes through the crisis
 *     check, and if anything is found there, this file steps aside.
 * A mistake in either direction still shows the numbers. The sentences this
 * was built and tested on are in scripts/heard-lists.mjs, with how many were
 * read rightly the first time.
 *
 * `plain` is the message tidied by lib/crisis.ts, `hindi` the same message in
 * the listener's one spelling, with "maarna" (to hit) kept apart from "marna"
 * (to die) as "mahrna".
 */

const PEOPLE =
  "(friends?|bestie|bff|brothers?|sisters?|bro|sis|sons?|daughters?|child|children|kids?|mother|father|mom|mum|mumm?y|mumma|mama|dad|daddy|papa|parents?|grand(ma|pa|mother|father|parents)|wife|husband|partner|boyfriend|girlfriend|bf|gf|fiancee?|ex|crush|cousins?|uncle|aunt|aunty|auntie|nephew|niece|(room|flat|class|batch|house|team) ?mates?|colleague|co ?worker|neighbou?r|students?|teacher|patient|junior|senior|he|she|they|someone|somebody|guy|girl|boy|person|man|woman|lady|bhai|behe?n|didi|dost|beta|beti)";
const MINE = "(i|im|ive|id|ill|am|me|my|mine|my ?self|we|us|our)";
/* Up to eight words between the person and the verb. A death or a leaving in
   between is what happened to the writer, not what the other person wants. */
const STEP = `((?!(${MINE}|died|dead|passed|left|gone|broke|dumped|no|without)\\b)\\w+ ){0,8}`;
const IN = (n: number) => `((?!(${MINE}|him|her|them|you)\\b)\\w+ ){0,${n}}`;
const SELF = "(him|her|them) ?sel(f|ves)";
const NOT_WITH_ME = "(?! (with|and|like|for) (me|us|i)\\b)";
const IS = `(\\b(hes|shes|theyre|whos) |\\b${PEOPLE} ${STEP}(is|are|was|were|been|be|seems|seemed|feels|gets|got|became|sounds|sounded|has|had|having) )`;
const OWN_DEATH = "(his|her|their) (own )?death(?! (certificate|anniversary|claim|insurance)\\b)";
const VANISH = "disappear(?! (into|to|in|from|for|behind|with)\\b)|stop (living|existing)(?! (in|at|with|near|there|alone|off|on|like)\\b)";

const OTHER_EN = new RegExp(
  [
    `\\bthey ${IN(2)}(want|wanna|wish|hope|plan|threaten) ${IN(4)}(die|suicide|${VANISH}|not (be|being) (here|alive|around)|end (it|everything)( all)?)\\b${NOT_WITH_ME}`,
    `\\b${PEOPLE} ${STEP}(says|said|saying|thinks|feels|told|believes) ${IN(4)}(point|reason|use|purpose) (in|to|of|for) (living|live|life|being alive|going on)\\b`,
    `\\b${PEOPLE} ${STEP}(says|said|thinks|feels|believes) ${IN(3)}life (isnt|is not|not|has no|is) (\\w+ )?(worth|pointless|meaningless|meaning|point|purpose|over)\\b`,
    `\\b${PEOPLE} ${STEP}(says|said|saying) ${IN(2)}goodbyes? to (everyone|everybody|all|people)\\b`,
    `${IS}${IN(3)}suicidal\\b`,
    `${IS}${IN(2)}(thinking|talking|threatening|planning|trying|going|about|ready) ${IN(3)}(suicide|die|dying|${OWN_DEATH}|end (it|everything|things)( all)?|ending (it|everything|things)( all)?|self ?harm)\\b${NOT_WITH_ME}`,
    `\\b${PEOPLE} ${STEP}(wants|wanted|wishes|wished|hopes|hoped|threatens|threatened|tries|tried|plans|planned|attempts|attempted) ${IN(4)}(die|dead|suicide|${VANISH}|not (be|being) (here|alive|around)|end (it|everything)( all)?)\\b${NOT_WITH_ME}`,
    `\\b${PEOPLE} ${STEP}(would|d|should|is|are) ${IN(1)}(rather|better) ${IN(2)}(die|dead)\\b${NOT_WITH_ME}`,
    `\\b${PEOPLE} ${STEP}(hates|hated|(is|are|was|hes|shes) (tired|sick|done) (of|with)) ${IN(1)}(being alive|living|life|existing)\\b(?! (in|at|near|with|alone|here|there)\\b)`,
    `\\b(do|doing|does) (something|anything|smth) (\\w+ )?to ${SELF}\\b`,
    `\\b${PEOPLE} ${STEP}(talks|talked|jokes|joked|posts|posted|texts|texted|wrote|writes|mentions|mentioned|keeps|kept|says|said|thinks|spoke|speaks|told) ${IN(4)}(about|of|saying|talking|wanting) ${IN(3)}(dying|${OWN_DEATH}|suicide|to die|die|killing|ending (it|things|everything))\\b`,
    `\\b${PEOPLE} ${STEP}(doesnt|does not|didnt|did not|no longer) ${IN(1)}wants? ${IN(2)}(live|be alive|be here|exist|go on|wake up)\\b(?! (in|at|near|with|alone|there|early|before|for)\\b)`,
    /* "Herself" is never the writer. Hurt and cut need a verb before them:
       "my son hurt himself playing" is a scraped knee. */
    `\\b(kill|killing|cutting|hurting|harming) ${SELF}\\b`,
    `\\b(almost|nearly) (\\w+ )?(killed ${SELF}|(took|ended) (his|her|their) (own )?li(fe|ves))\\b`,
    `\\b(to|might|will|may|would|could|keeps?) (cut|cuts|hurt|harm) ${SELF}\\b`,
    `\\b${PEOPLE} ${STEP}(cuts|harms|self ?harms?|self ?harming)\\b( ${SELF})?`,
    `\\b(end|ending|take|taking) (his|her|their) (own )?li(fe|ves)\\b`,
    `\\bsuicidal (friend|brother|sister|son|daughter|child|partner|person|people|parent|mother|father|student|teen\\w*)\\b`,
    `\\b(found|saw|read|got|received|wrote|posted|sent|left) (\\w+ ){0,5}(suicide|goodbye) (note|letter|message|post|text)\\b`,
  ].join("|"),
  "g",
);

const LOSS_EN = new RegExp(
  [
    `\\bkilled ${SELF}\\b`,
    "\\bdied (by|of|from|due to|because of) (a )?suicide\\b",
    `\\b(${PEOPLE} ${STEP}|(college|school|hostel|class|campus|coaching|town|village|office|family|building|area|colony|batch|street|who|recently) (\\w+ )?)commit+ed suicide\\b`,
    `\\b${PEOPLE} commit suicide\\b`,
    "\\b(took|ended) (his|her|their) (own )?li(fe|ves)\\b",
    "\\b(lost|losing) (\\w+ ){0,5}to suicide\\b",
    "\\bsuicide of (my|a|our)\\b",
  ].join("|"),
  "g",
);

/* The same in the listener's one spelling of Hindi. A relative's name alone
   can be a way of addressing someone ("bhai, marna hai"), so it needs "mera"
   in front, or a thought that is said of a third person. */
const KIN =
  "(dost\\w*|fr[ie]+nds?|saheli|bhai|bhaiya|b[ae]h[aei]?n|didi|beta|beti|bete|bach\\w*|ma|mumy|mami|mama|papa|pitaji|pita|pati|patni|bivi|husband|vife|boyfriend|girlfriend|bf|gf|cousin|(rum ?a?m?|(clas|batch|flat) ?m)[ae]te?|chacha|chachi|mausi|bua|dada|dadi|nana|nani|padosi\\w*|ladk[aie]|student\\w*|junior|sinior|sas|sasur|nanad|devar)";
const WHOSE = "(mer[aei]|hamar[aei]|apn[aei]|ek|kisi|us(ka|ki|ke)|unk[aei]|\\w+ (ka|ki|ke))";
const THEY = `(${WHOSE} (\\w+ ){0,2}${KIN}( ke (man|dimag))?|${KIN} ne|(us|un)k[aie] (man|dimag)|vo|voh|vah|koi|use|usko|usne|unhe|unhen|unko|unhone)`;
/* "Maa ko bol diya ki nahi jeena": told to them, so it is the writer's. */
const STEP_HI = "((?!((ko|se) (\\w+ )?(bol|bata|kah|keh)\\w*|main|mujhe|mujhko|mujhse|mer[aei]|hun|nahi|ke|ka|bina|bad|chod\\w*|kho|khoke|khokar|khone|khoya|mar|maut|yad|guj\\w*|hasi|hans\\w*|garmi|thand|sardi|bhukh?|pyas)\\b)\\w+ ){0,7}";
const NOT_ME = "(?!( \\w+){0,2} (hun|main|mujhe)\\b)";
const SUICIDE = "(suicide|su[ie]?sa?ide?|khudk[hu]*[uoa]sh?[iy]|khud kush?[iy]|atm?a? ?hat[iy]a|suicidal)";

const THOUGHT_HI = [
  "(gudbye|gud bye|alvida|suicide) (mesage|note?s?|leter|post)",
  "mar ja(ye|e)?g[aie]",
  `marna (\\w+ ){0,2}chahta\\b${NOT_ME}`,
  `marne (?!val)(\\w+ ){0,3}(bat\\w*|soch|dhamki\\w*|koshish|bare|khayal|man|jid)\\b${NOT_ME}`,
  `(jina nahi|nahi jina|jine (ka|ki) (\\w+ )?man nahi)\\b(?! (in|ke sath))${NOT_ME}`,
  `${SUICIDE}\\b(?! kar (li|liya|lia|di|diya|chuka)\\b)${NOT_ME}`,
  `khud ko (\\w+ )?(khatam|nuksan|mahr\\w*)\\b${NOT_ME}`,
  `apni (jan|jindagi) (\\w+ )?(dena|de|lena|le|khatam)\\b(?! (di|li)\\b)${NOT_ME}`,
].join("|");

export const OTHER_HI = new RegExp(
  [
    `\\b${THEY} ${STEP_HI}(${THOUGHT_HI})`,
    `\\b(use|usko|unhe|unhen|unko) (\\w+ )?marna hai\\b`,
    `\\b(kisi|${KIN}) ko (\\w+ ){0,2}${SUICIDE} (\\w+ )?se (\\w+ )?(rok|bacha)\\w*`,
    /* a relative without "mera", when the sentence ends in "hai" or in what
       they say or do */
    `\\b${KIN} ${STEP_HI}(marna (\\w+ )?chahta (hai|hain|tha|thi)|(marne|${SUICIDE}) (\\w+ ){0,3}(bat\\w*|dhamki\\w*|koshish)|jina nahi chahta (hai|hain))\\b${NOT_ME}`,
  ].join("|"),
  "g",
);

export const LOSS_HI = new RegExp(
  `\\b(${THEY}|${KIN}) (ne )?((?!(main|mujhe|nahi)\\b)\\w+ ){0,4}(${SUICIDE} (\\w+ )?kar (li|liya|lia|di|diya|chuka)|apni jan (de di|le li)|khud ko khatam kar (liya|lia|diya))\\b`,
  "g",
);

/** Somebody else, and the writer as well. */
const ME_TOO =
  /\b(so (do|am|did|would) i|me too|do the same|join (him|her|them)|(go|be) (with|to|after) (him|her|them)|follow (him|her|them)|i (\w+ )?(do|am|did|feel|want|think)( \w+){0,3} (too|also|as well|the same)|(he|she|they|friend|brother|sister) and (i|me)|(main|mai|mujhe|mera|meri|maine|hum) bhi)\b/;

/** "My friend told me she": the "me" there is not about the writer. */
const TOLD = /\b(told|texted|messaged|called|asked|sent) me (that |saying )?(?=(he|she|they|hes|shes|theyre)\b)/g;

/** "Someone in my family": nor is the "my" there. */
const OF_MINE = /\b(in|from|at|of|on) (my|our) (\w+ )?(family|class|college|school|hostel|office|team|group|circle|building|batch|street|city|town|village|department|coaching|pg|neighbou?rhood)\b ?/g;

export function someoneElse(plain: string, hindi: string): "other" | "loss" | null {
  if (ME_TOO.test(plain) || ME_TOO.test(hindi)) return null;
  const en = plain.replace(TOLD, "told ").replace(OF_MINE, "");
  for (const [text, other, loss] of [
    [en, OTHER_EN, LOSS_EN],
    [hindi, OTHER_HI, LOSS_HI],
  ] as const) {
    const without = text.replace(other, " ").replace(loss, " ");
    if (without === text) continue;
    if (mentionsCrisis(without)) return null;
    return text.replace(other, " ") !== text ? "other" : "loss";
  }
  return null;
}
