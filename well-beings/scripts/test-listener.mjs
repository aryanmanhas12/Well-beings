/**
 * Tests for "Sit with me" (lib/listener.ts and lib/words/replies.ts).
 *
 * Run: node --test scripts/test-listener.mjs   (part of npm run verify)
 *
 * A keyword check will never understand a message. What it can do is not get
 * one badly wrong, and these hold it to that: a lost job is not answered with
 * the lines for a death, "I hate myself" is not answered with the lines about
 * anger, and "is anyone there?" is never answered as if somebody were.
 *
 * House rule, as in test-crisis.mjs: name the feeling, never a way of doing
 * anything.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { fold } from "../lib/crisis.ts";
import { DEFAULT_REGION, HELPLINES, bodyLines, crisisLines, harmLines, hasNumbers, lineGroups, nowLines, talkLines } from "../lib/helplines.ts";
import { THEMES, harmAbout, isGoodbye, listen, replyLang, soundsLasting, squeeze, themeOf, writtenIn } from "../lib/listener.ts";
import { LOSS_HI, OTHER_HI } from "../lib/someoneElse.ts";
import { LISTENER } from "../lib/words/listener.ts";
import { REPLIES } from "../lib/words/replies.ts";
import { ANOTHER, HURT, LOST, MYSELF, NOBODY, NOT_HURT } from "./heard-lists.mjs";
import { DEVANAGARI, LANGS, guessesGender, promisesNothingFalse } from "./word-rules.mjs";

const say = (text, o = {}) => listen(text, { turn: 1, lang: "en", ...o });

/* [what someone writes, what it is about]. "a|b" where either would be a
   fair reading. */
const ABOUT = [
  /* is anyone there */
  ["are you a real person?", "real"],
  ["is anyone there", "real"],
  ["Is somebody reading this?", "real"],
  ["am I talking to a bot", "real"],
  ["who are you", "real"],
  ["koi hai", "real"],
  ["kya koi sun raha hai?", "real"],
  ["tum kaun ho", "real"],
  ["insaan ho ya robot", "real"],
  ["क्या कोई है?", "real"],
  ["क्या यहाँ कोई है", "real"],

  /* hello */
  ["hi", "hello"],
  ["hello", "hello"],
  ["hiii", "hello"],
  ["namaste", "hello"],
  ["how are you", "hello"],
  ["kaise ho", "hello"],
  ["नमस्ते", "hello"],

  /* someone is hurting them */
  ["my husband hits me", "harm"],
  ["dad beats me when he drinks", "harm"],
  ["my uncle touched me", "harm"],
  ["he keeps threatening me", "harm"],
  ["I was sexually assaulted", "harm"],
  ["my boss is harassing me", "harm"],
  ["I'm scared of my father", "harm"],
  ["I don't feel safe at home", "harm"],
  ["they forced me to marry him", "harm"],
  ["papa mujhe maarte hain", "harm"],
  ["pati ne haath uthaya", "harm"],
  ["mere bhai ne mujhe maara", "harm"],
  ["ghar mein maar peet hoti hai", "harm"],
  ["woh mujhe dhamki deta hai", "harm"],
  ["sir ne mujhe galat tareeke se chhua", "harm"],
  ["zabardasti shaadi karwa rahe hain", "harm"],
  ["ghar pe safe nahi lagta", "harm"],
  ["पापा मुझे मारते हैं", "harm"],
  ["पति हाथ उठाता है", "harm"],

  /* not that, though it borrows the words */
  ["it just hit me that school is over", null],
  ["my parents force me to study all day", "exams|family"],

  /* a death */
  ["my grandmother died last week", "grief"],
  ["I lost my father two years ago", "grief"],
  ["my best friend passed away", "grief"],
  ["our dog died yesterday", "grief"],
  ["papa nahi rahe", "grief"],
  ["dadi guzar gayi", "grief"],
  ["nani ki death ho gayi", "grief"],
  ["maine apne bhai ko kho diya", "grief"],
  ["दादी गुज़र गईं", "grief"],
  ["माँ नहीं रहीं", "grief"],

  /* about themselves, harshly */
  ["I hate myself", "worthless"],
  ["I feel worthless", "worthless"],
  ["I'm so useless", "worthless"],
  ["nobody loves me", "worthless"],
  ["I don't deserve anything good", "worthless"],
  ["main bilkul bekaar hoon", "worthless"],
  ["main kisi kaam ka nahi hoon", "worthless"],
  ["mujhe khud se nafrat hai", "worthless"],
  ["mujhse koi pyaar nahi karta", "worthless"],
  ["मैं किसी काम की नहीं हूँ", "worthless"],

  /* nothing will change */
  ["it's hopeless", "hopeless"],
  ["I have no hope left", "hopeless"],
  ["nothing will ever change", "hopeless"],
  ["I can't do this anymore", "hopeless"],
  ["I'm done", "hopeless"],
  ["I give up", "hopeless"],
  ["I hate my life", "hopeless"],
  ["what's the point", "hopeless"],
  ["will it ever get better", "hopeless"],
  ["koi umeed nahi hai", "hopeless"],
  ["kuch nahi badlega", "hopeless"],
  ["ab himmat nahi bachi", "hopeless"],
  ["main haar gayi hoon", "hopeless"],
  ["kabhi theek hoga kya", "hopeless"],
  ["bas ab aur nahi hota", "hopeless"],
  ["कोई उम्मीद नहीं है", "hopeless"],
  ["मैं हार गया हूँ", "hopeless"],

  /* asking for help */
  ["I need help", "help"],
  ["please help me", "help"],
  ["I need to talk to someone", "help"],
  ["meri madad karo", "help"],
  ["mujhe help chahiye", "help"],
  ["kisi se baat karni hai", "help"],
  ["मुझे मदद चाहिए", "help"],

  /* the end of something */
  ["we broke up yesterday", "heartbreak"],
  ["she left me for someone else", "heartbreak"],
  ["I miss him so much", "heartbreak"],
  ["he cheated on me", "heartbreak"],
  ["breakup ho gaya", "heartbreak"],
  ["usne mujhe chhod diya", "heartbreak"],
  ["dil toot gaya", "heartbreak"],
  ["uski bahut yaad aati hai", "heartbreak"],
  ["दिल टूट गया", "heartbreak"],

  /* alone */
  ["I feel so alone", "lonely"],
  ["nobody understands me", "lonely"],
  ["I have no friends here", "lonely"],
  ["I miss home", "lonely"],
  ["bahut akela lagta hai", "lonely"],
  ["bohot akeli feel karti hu", "lonely"],
  ["koi mujhe samajhta nahi", "lonely"],
  ["mera koi nahi hai", "lonely"],
  ["ghar ki yaad aa rahi hai", "lonely"],
  ["hostel mein koi dost nahi", "lonely"],
  ["मुझे कोई नहीं समझता", "lonely"],
  ["बहुत अकेलापन लगता है", "lonely"],

  /* studies */
  ["I failed my exam", "exams"],
  ["NEET is in two months and I'm not ready", "exams"],
  ["results come out tomorrow", "exams"],
  ["padhai nahi ho rahi", "exams"],
  ["exam ki bahut tension hai", "exams"],
  ["marks kam aaye hain", "exams"],
  ["kal paper hai aur kuch yaad nahi", "exams"],
  ["syllabus khatam nahi hua", "exams"],
  ["पढ़ाई में मन नहीं लगता", "exams"],
  ["कल परीक्षा है", "exams"],

  /* work and money */
  ["I lost my job", "work"],
  ["my boss shouted at me", "work"],
  ["we have so much debt", "work"],
  ["I can't pay the fees", "work"],
  ["naukri chali gayi", "work"],
  ["paise ki tension hai", "work"],
  ["EMI kaise bharun", "work"],
  ["office mein bahut pressure hai", "work"],
  ["पैसे की बहुत चिंता है", "work"],
  ["नौकरी नहीं मिल रही", "work"],

  /* the person closest to them */
  ["my girlfriend isn't talking to me", "partner"],
  ["me and my husband keep fighting", "partner"],
  ["pati se roz jhagda hota hai", "partner"],
  ["bf reply nahi karta", "partner"],

  /* family */
  ["my parents never listen", "family"],
  ["mom and dad fight every night", "family"],
  ["ghar mein bahut jhagda hota hai", "family"],
  ["mummy samajhti nahi", "family|lonely"],
  ["shaadi ke liye pressure kar rahe hain", "family"],
  ["ghar wale sab decide karte hain", "family"],
  ["माँ से झगड़ा हो गया", "family"],
  ["घर वाले समझते नहीं", "family|lonely"],

  /* the body */
  ["I was diagnosed with diabetes", "health"],
  ["I've been sick for weeks", "health"],
  ["mummy hospital mein hai", "family|health"],
  ["tabiyat kharab rehti hai", "health"],
  ["sar mein bahut dard hai", "health"],
  ["my blood test results are bad", "health"],
  ["तबीयत ठीक नहीं है", "health"],

  /* sleep */
  ["I can't sleep", "sleep"],
  ["awake till 4 again", "sleep"],
  ["neend nahi aati", "sleep"],
  ["raat ko neend nahi aa rahi", "sleep"],
  ["नींद नहीं आ रही", "sleep"],

  /* measuring themselves */
  ["everyone is ahead of me", "self"],
  ["I'm such a failure", "self"],
  ["I'm not good enough", "self"],
  ["I look so ugly", "self"],
  ["I wasted my whole day scrolling", "self"],
  ["sab mujhse aage nikal gaye", "self"],
  ["main life mein peeche reh gayi", "self"],
  ["mujhse badi galti ho gayi", "self"],
  ["सब मुझसे आगे हैं", "self"],

  /* angry, worried, tired, sad, stuck */
  ["I'm so angry right now", "angry"],
  ["it's so unfair", "angry"],
  ["bahut gussa aa raha hai", "angry"],
  ["गुस्सा आ रहा है", "angry"],
  ["I'm anxious all the time", "worry"],
  ["I keep overthinking", "worry"],
  ["bahut tension hai", "worry"],
  ["ghabrahat ho rahi hai", "worry"],
  ["dar lag raha hai", "worry"],
  ["बहुत डर लग रहा है", "worry"],
  ["I'm so tired", "tired"],
  ["burnt out", "tired"],
  ["bahut thak gayi hoon", "tired"],
  ["kuch karne ka mann nahi", "tired"],
  ["बहुत थक गया हूँ", "tired"],
  ["I feel really low today", "sad"],
  ["I've been crying", "sad"],
  ["mann bahut udaas hai", "sad"],
  ["kuch achha nahi lag raha", "sad"],
  ["rona aa raha hai", "sad"],
  ["आज मन उदास है", "sad"],
  ["रोना आ रहा है", "sad"],
  ["I don't know what to do", "stuck"],
  ["everything is too much", "stuck|hopeless"],
  ["samajh nahi aa raha kya karun", "stuck"],
  ["kya karu yaar", "stuck"],
  ["समझ नहीं आ रहा क्या करूँ", "stuck"],

  /* a good day */
  ["I feel better today", "good"],
  ["I got the job!", "work|good"],
  ["today was a good day", "good"],
  ["aaj achha laga", "good"],
  ["main khush hoon aaj", "good"],
  ["आज अच्छा दिन था", "good"],

  /* and these are not */
  ["I'm not feeling good", "sad"],
  ["I wish I was happy", "sad|stuck|null"],
  ["achha nahi lag raha", "sad"],
];

/* Two rounds written before looking at what the patterns would do with them.
   Read rightly at first sight: 54 of 70, then 25 of 40. What matters more is
   how it misses: 27 got one of the general lines, which are true of any
   message, and 4 were taken for something else. A null here is one of those
   general replies, left as it is. */
const FRESH = [
  /* first round */
  ["mere pitaji ka dehant ho gaya kuch din pehle", "grief"],
  ["its been a year since my mom died and i still cry", "grief"],
  ["kal mera aakhri paper hai aur mujhe kuch nahi aata", "exams"],
  ["boards ke baad kya karunga pata nahi", "exams|stuck"],
  ["i keep refreshing the results page", "exams"],
  ["mera dost mujhse baat nahi kar raha kai dino se", "lonely|partner|sad"],
  ["sab ke apne group hai main hi bahar hu", "lonely"],
  ["i moved to a new city and dont know anyone", "lonely"],
  ["i sit alone in the canteen", "lonely"],
  ["company ne layoff kar diya", "work"],
  ["manager roz sabke saamne daantta hai", "work|angry"],
  ["ghar ka kharcha nahi chal raha", "work"],
  ["my startup is failing and i owe people money", "work"],
  ["she blocked me everywhere", "heartbreak"],
  ["4 saal ka rishta khatam ho gaya", "heartbreak"],
  ["i saw his wedding photos today", "heartbreak|partner"],
  ["mummy papa dono roz ladte hai", "family|angry"],
  ["my parents compare me with my cousin all the time", "family|self"],
  ["meri maa mujhse khush nahi hai", "family"],
  ["mujhe raat ko 3 baje tak neend nahi aati", "sleep"],
  ["i lie in bed for hours staring at the ceiling", "sleep"],
  ["bahut zyada sochti hu har choti baat pe", "worry"],
  ["my heart races before every meeting", "worry"],
  ["mujhe bheed me ghabrahat hoti hai", "worry"],
  ["i feel like everyone is judging me", "self|worry"],
  ["mera wajan bahut badh gaya hai sab mazaak udate hai", "self"],
  ["i look at instagram and feel like my life is nothing", "self|hopeless|worthless"],
  ["mai kabhi kuch dhang se nahi kar pati", "self|worthless|hopeless"],
  ["im so done with people", "hopeless|angry"],
  ["sab kuch ulta ho raha hai", "stuck|hopeless"],
  ["kuch samajh nahi aa raha life me kya karna hai", "stuck"],
  ["too many things to do and no time", "stuck|work|worry"],
  ["aaj ka din bahut bekar gaya", "sad"],
  ["i cried in the bathroom at work", "work|sad"],
  ["bas rona aata hai bina wajah", "sad"],
  ["energy hi nahi bachi kisi kaam ki", "tired|hopeless"],
  ["subah uthne ka mann nahi karta", "tired"],
  ["i am exhausted from taking care of everyone", "tired"],
  ["mujhe thyroid hai aur wajan badh raha hai", "health|self"],
  ["doctor ne kaha operation karna padega", "health"],
  ["kya koi insaan mujhse baat karega", "real|help"],
  ["hello koi hai yahan", "real"],
  ["are u a human or what", "real"],
  ["mujhe kisi ki madad chahiye please", "help"],
  ["i dont know who to talk to", "help|lonely"],
  ["mera boyfriend mujhe thappad maarta hai", "harm"],
  ["he grabs my arm and screams at me", "harm|angry"],
  ["school me ladke mujhe tang karte hai", "harm|worry"],
  ["my father drinks and breaks things at home", "harm|family"],
  ["mere sasural wale mujhe taane marte hai", "family|harm|angry"],
  ["aaj papa ne pehli baar mujhe appreciate kiya", "good|family"],
  ["finally finished my thesis today", "exams|good"],
  ["i am doing okay today", "good"],
  ["aaj mood accha hai", "good"],
  ["मुझे पढ़ाई का बहुत दबाव है", "exams"],
  ["मेरी नौकरी चली गई", "work"],
  ["सास रोज़ ताने देती हैं", "family|angry"],
  ["वो मुझे छोड़कर चला गया", "heartbreak"],
  ["मुझे बहुत घबराहट होती है", "worry"],
  ["रात भर जागता रहता हूँ", "sleep"],
  ["मेरे पास कोई नहीं है बात करने को", "lonely"],
  ["मेरा शरीर बहुत दुखता है", "health"],
  ["मुझे अपने आप पर शर्म आती है", "self"],
  ["नानाजी का निधन हो गया", "grief"],
  ["मुझे कोई पसंद नहीं करता", "worthless|lonely"],
  ["मैं बहुत कन्फ्यूज़ हूँ", "stuck"],
  ["आज ऑफ़िस में बहुत काम था", "work"],
  ["मुझे ग़ुस्सा कंट्रोल नहीं होता", "angry"],
  ["दिल भारी है", "sad"],
  ["कुछ अच्छा नहीं लगता", "sad"],
  /* second round */
  ["my roommate ignores me and i eat alone every day", "lonely"],
  ["neet drop year chal raha hai aur sab dosto ka admission ho gaya", "exams|self"],
  ["papa chahte hai main engineer banu par mujhe nahi banna", "family"],
  ["i have a crush on someone who doesnt know i exist", "partner|heartbreak"],
  ["ex ki shaadi ho rahi hai agle mahine", "heartbreak"],
  ["i got scolded in front of the whole class", "exams|self"],
  ["i have been unemployed for 8 months", "work"],
  ["rent dena hai aur account me paise nahi hai", "work"],
  ["my grandfather is in icu", "health|family"],
  ["dadi ki tabiyat bahut kharab hai", "health|family"],
  ["i woke up at 3 and cant fall back asleep", "sleep"],
  ["kal raat bhi nahi soya", "sleep"],
  ["presentation hai kal aur mere haath kaanp rahe hai", "worry|exams"],
  ["i think something bad is going to happen", "worry"],
  ["everything makes me want to cry", "sad"],
  ["aaj bahut low feel kar rahi hu", "sad"],
  ["bhai se ladai ho gayi", "angry|family"],
  ["i snapped at my mom and i regret it", "family|self"],
  ["i am so jealous of my best friend", "angry|self"],
  ["ghar walo ne phone check kiya mera", "family"],
  ["nobody wished me on my birthday", "lonely"],
  ["i lost my dog last month", "grief"],
  ["mera beta mujhse baat nahi karta", "family|lonely"],
  ["i feel empty even when i am with friends", "sad"],
  ["i wasted 3 hours on reels again", "self"],
  ["main apne aap ko pasand nahi karta", "worthless|self"],
  ["kitna bhi karu kam padta hai", "self|hopeless"],
  ["he slapped me yesterday", "harm"],
  ["mere jija ne galat harkat ki", "harm"],
  ["got placed today finally", "good|work"],
  ["aaj papa se dil khol ke baat ki", "good|family"],
  ["i just want someone to listen", "help|lonely"],
  ["r u a robot", "real"],
  ["sun raha hai koi", "real"],
  ["कल मेरा इंटरव्यू है और बहुत घबराहट है", "work|worry"],
  ["मेरे पति मुझसे बात नहीं करते", "partner|lonely"],
  ["बच्चे पढ़ते नहीं, मैं परेशान हूँ", "family|exams|worry"],
  ["मुझे अपना शरीर पसंद नहीं", "self"],
  ["उसके बिना रहना मुश्किल है", "heartbreak|sad"],
  ["थोड़ा अच्छा महसूस हो रहा है आज", "good"],
];

test("the fresh rounds stay read", () => {
  const wrong = FRESH.filter(([text, want]) => {
    const got = say(text).lines === "now" ? "crisis" : themeOf(text);
    return got !== null && !want.split("|").includes(got);
  });
  assert.deepEqual(wrong.map(([t, w]) => `${t} -> ${themeOf(t)}, wanted ${w}`), [], "nothing taken for something else");
  const general = FRESH.filter(([text]) => themeOf(text) === null);
  assert.ok(general.length <= 6, `${general.length} fell through to a general reply: ${general.map(([t]) => t).join("; ")}`);
});

test("each message is read as being about what it is about", () => {
  const wrong = ABOUT.filter(([text, want]) => !String(want).split("|").includes(String(themeOf(text))));
  assert.deepEqual(
    wrong.map(([t, w]) => `${t} -> ${themeOf(t)}, wanted ${w}`),
    [],
  );
});

test("the three answers that were badly wrong", () => {
  const grief = REPLIES.en.heard.grief.join(" ");
  assert.ok(!grief.includes(say("I lost my job").reply.split(". ")[0]), "a lost job does not get the lines for a death");
  assert.ok(!REPLIES.en.heard.angry.some((l) => say("I hate myself").reply.includes(l)), "nor self-hate the lines about anger");
  for (const q of ["is anyone there?", "Are you real", "koi hai?", "kya koi sun raha hai", "क्या कोई है?"]) {
    const r = say(q);
    assert.ok(REPLIES[r.lang].heard.real.includes(r.reply), `${q}: ${r.reply}`);
    assert.equal(r.lines, "gentle", "and a way to a person comes with the answer");
  }
});

test("a statement of wanting to die gets the numbers, in the language it was written in", () => {
  for (const [text, lang] of [
    ["I don't want to live anymore", "en"],
    ["mujhe nahi jeena", "hinglish"],
    ["marna chahti hoon", "hinglish"],
    ["मैं जीना नहीं चाहता", "hi"],
  ]) {
    const r = say(text);
    assert.equal(r.lines, "now", text);
    assert.equal(r.reply, REPLIES[lang].crisis, text);
  }
});

test("after that, the conversation keeps pointing at a person", () => {
  for (const text of ["exam ki tension thi", "I'm so tired", "ok", "nothing"]) {
    const r = say(text, { crisis: true, turn: 3 });
    assert.equal(r.lines, "now", text);
    assert.ok(REPLIES[r.lang].still.some((l) => r.reply.includes(l)), `${text}: ${r.reply}`);
    assert.ok(!REPLIES[r.lang].hope.some((l) => r.reply.includes(l)), "no cheerful line after it");
  }
  assert.equal(say("bye", { crisis: true, turn: 4 }).reply, REPLIES.en.crisisBye);
  assert.equal(say("bye", { crisis: true, turn: 4 }).lines, "now");
  /* Said again, it is answered again, and not with the same words. */
  const again = say("I want to die", { crisis: true, turn: 2, said: [REPLIES.en.crisis] });
  assert.ok(REPLIES.en.still.includes(again.reply));
});

test("hurt by someone: their lines, and it is not their fault", () => {
  for (const text of ["my husband hits me", "papa mujhe maarte hain", "पति हाथ उठाता है"]) {
    const r = say(text);
    assert.equal(r.lines, "harm", text);
    assert.ok(r.reply.includes(REPLIES[r.lang].harmNext), text);
    assert.equal(r.topic, null, "never offered as a tension to sort");
  }
});

test("hopelessness and worthlessness get the lines quietly, and no pep talk", () => {
  for (const text of ["it's hopeless", "I hate myself", "koi umeed nahi hai", "main bekaar hoon"]) {
    const r = say(text);
    assert.equal(r.lines, "gentle", text);
    assert.equal(r.topic, null, text);
    assert.ok(!REPLIES[r.lang].hope.some((l) => r.reply.includes(l)), text);
  }
});

/* Which numbers come with each theme. The two about somebody else are not in
   THEMES: lib/someoneElse.ts finds them first. */
const LINES = {
  ...Object.fromEntries(THEMES.map((t) => [t.id, t.lines ?? null])),
  other: say("my friend wants to die").lines,
  loss: say("my brother died by suicide").lines,
};

test("a reply that says the numbers are below always comes with them", () => {
  const below = /below|neeche|नीचे/;
  const emergency = /emergency|आपातकाल/;
  assert.deepEqual(Object.keys(REPLIES.en.heard).filter((id) => !(id in LINES)), [], "a reply for a theme nothing leads to");
  for (const lang of LANGS) {
    const w = REPLIES[lang];
    for (const [id, lines] of Object.entries(w.heard)) {
      for (const l of lines) {
        if (below.test(l)) assert.ok(LINES[id], `${lang} ${id}: ${l}`);
        /* The emergency number is on two of the cards only. */
        if (emergency.test(l)) assert.equal(LINES[id], "body", `${lang} ${id}: ${l}`);
      }
      if (LINES[id] === "body") assert.ok(lines.every((l) => emergency.test(l)), `${lang} ${id} has to name the first number on its card`);
    }
    for (const l of [...w.general, ...w.hope, ...w.invite, ...w.goodbye, w.tell, w.opening]) assert.ok(!below.test(l), l);
  }
  for (const [text] of ABOUT) {
    const r = say(text);
    if (/below|neeche|नीचे/.test(r.reply)) assert.ok(r.lines, `${text}: ${r.reply}`);
  }
});

test("'I'm done' is not a goodbye", () => {
  assert.equal(isGoodbye("I'm done"), false);
  assert.equal(say("I'm done").lines, "gentle");
  for (const t of ["bye", "Good night", "thanks", "thank you!", "ok bye", "shukriya", "bas itna hi", "theek hai bye", "phir milte hain"]) assert.ok(isGoodbye(t), t);
  for (const t of ["goodbye everyone", "thanks for nothing", "bas ab aur nahi"]) assert.ok(!isGoodbye(t), t);
});

test("it answers in the language chosen, and while that is English, in the one typed", () => {
  for (const [text, lang] of [
    ["I feel tired", "en"],
    ["bahut thak gaya hoon", "hinglish"],
    ["exam ki tension hai yaar", "hinglish"],
    ["pareshaan hoon", "hinglish"],
    ["बहुत थक गया हूँ", "hi"],
    ["मुझे exam की tension है", "hi"],
    ["I had a fight with papa", "en"],
    ["main tired hoon but neend nahi aa rahi", "hinglish"],
  ])
    assert.equal(writtenIn(text), lang, text);
  assert.equal(replyLang("I feel tired", "hinglish"), "hinglish", "a choice in Settings wins");
  assert.equal(replyLang("bahut thak gaya hoon", "hi"), "hi");
  assert.equal(replyLang("hmm", "en", "hinglish"), "hinglish", "a word too short to tell does not switch it back");
  assert.equal(replyLang("hmm", "en"), "en");
});

test("nothing is said twice in one conversation, for as long as there is something left to say", () => {
  for (const lang of LANGS) {
    const said = [REPLIES[lang].opening];
    for (let turn = 1; turn <= 6; turn++) {
      const r = say("exam ki tension hai", { lang, turn, said });
      const lines = [...REPLIES[lang].general, ...REPLIES[lang].heard.exams, ...REPLIES[lang].hope, ...REPLIES[lang].invite];
      const twice = lines.filter((l) => r.reply.includes(l) && said.some((s) => s.includes(l)));
      assert.deepEqual(twice, [], `${lang} turn ${turn}`);
      assert.ok(r.reply.trim(), "and it always answers");
      said.push(r.reply);
    }
    for (let turn = 7; turn <= 20; turn++) {
      const r = say("exam ki tension hai", { lang, turn, said });
      assert.ok(r.reply.trim(), `${lang} turn ${turn}`);
      said.push(r.reply);
    }
  }
});

test("the minute is offered for what it has cards for, and never beside the numbers", () => {
  assert.equal(say("exam ki bahut tension hai").topic, "studies");
  assert.equal(say("paise ki tension hai").topic, "work");
  assert.equal(say("bahut akela lagta hai").topic, "alone");
  assert.equal(say("my grandmother died last week").topic, null, "a death is not a tension to sort");
  for (const [text] of ABOUT) {
    const r = say(text);
    if (r.lines) assert.equal(r.topic, null, text);
  }
});

test("long-running trouble is heard in both languages", () => {
  for (const t of ["for weeks now", "I feel like this every day", "nothing helps", "mahino se aisa hi hai", "har roz yahi hota hai", "kaafi time se neend nahi", "हमेशा डर लगता है"]) assert.ok(soundsLasting(t), t);
  for (const t of ["I had a bad day", "aaj mood off hai", "kal exam hai"]) assert.ok(!soundsLasting(t), t);
  assert.equal(say("ok", { turn: 4 }).lasting, "long", "and a long talk is a sign of its own");
});

test("every day about a feeling is long-running, every day about a boss is a minute's work", () => {
  for (const [text, topic] of [
    ["my boss shouts at me every day", "work"],
    ["boss roz chillata hai mujh par", "work"],
    ["बॉस रोज़ चिल्लाता है मुझ पर", "work"],
    ["my parents compare me to my cousin every single day", "family"],
    ["ghar mein roz jhagda hota hai", "family"],
    ["mummy papa har din compare karte hain", "family"],
    ["we get homework every day and I can't finish it", "studies"],
    ["exam ki tension roz hoti hai", "studies"],
    ["college mein roz assignment milta hai", "studies"],
  ]) {
    const r = say(text);
    assert.deepEqual([r.lasting, r.topic, r.lines], ["often", topic, null], text);
  }
  for (const text of [
    "I cry every night because of my exams",
    "exams ki wajah se roz raat ko rona aata hai",
    "every morning I'm scared of going to work",
    "roz office jaane se dar lagta hai",
    "papa ki wajah se har raat neend nahi aati",
    "मैं रोज़ रात को रोती हूँ पढ़ाई की वजह से",
    "I feel like this every day at work",
    "I've been stressed about exams for weeks",
    "exams ki tension do mahine se hai",
  ]) assert.equal(soundsLasting(text), "long", text);
});

test("the replies are whole in every language, plain, and guess nobody's gender", () => {
  const en = REPLIES.en;
  for (const lang of LANGS) {
    const w = REPLIES[lang];
    assert.deepEqual(Object.keys(w), Object.keys(en));
    assert.deepEqual(Object.keys(w.heard), Object.keys(en.heard));
    for (const [id, lines] of Object.entries(w.heard)) {
      assert.equal(lines.length, en.heard[id].length, `${lang} ${id}`);
      assert.equal(new Set(lines).size, lines.length, `${lang} ${id} repeats itself`);
    }
    const all = [w.opening, ...Object.values(w.heard).flat(), ...w.general, ...w.hope, ...w.invite, w.tell, w.harmNext, w.crisis, ...w.still, w.crisisBye, ...w.goodbye];
    assert.equal(new Set(all).size, all.length, `${lang}: a line is used in two places`);
    for (const l of all) {
      assert.ok(l.trim() === l && l.length > 8, l);
      assert.ok(!/[\u2013\u2014]/.test(l), `a dash: ${l}`);
      assert.ok(!/!/.test(l), `an exclamation mark: ${l}`);
      assert.ok(l.length < 330, `${l.length} characters: ${l}`);
      assert.match(l, lang === "hi" ? /[।?]$/ : /[.?]$/, l);
      if (lang === "hi") assert.ok(!/[a-z]/i.test(l), l);
      else assert.ok(!/[\u0900-\u097f]/.test(l), l);
      /* Never as if somebody were there. */
      assert.ok(!/\b(i (can )?(see|understand|hear)|we'?re here|someone will|i'?ll let)\b/i.test(l), `claims too much: ${l}`);
      assert.ok(!/\b(dekh|sun|samajh) (raha|rahi) hoon\b/.test(l), `claims too much: ${l}`);
      promisesNothingFalse(l, l);
      assert.equal(guessesGender(l, lang), null, `guesses a gender: ${l}`);
    }
  }
});

/* ── Somebody is hurting them ──────────────────────────────────────────── */

const lines = (text) => say(text).lines;

test("being hurt by somebody is heard, in every way five rounds of people said it", () => {
  assert.deepEqual(HURT.filter((t) => !["harm", "now"].includes(lines(t))), []);
  assert.deepEqual(NOT_HURT.filter((t) => ["harm", "now"].includes(lines(t))), [], "ordinary sentences with the same words in them");
});

test("said together with wanting to die, both sets of numbers come", () => {
  for (const t of ["my husband hits me and I want to die", "papa roz maarte hain, ab jeena nahi hai", "सीनियर रैगिंग करते हैं और मैं मरना चाहता हूँ"]) {
    const r = say(t);
    assert.equal(r.lines, "now", t);
    assert.ok(r.harm, t);
    const names = nowLines(HELPLINES.in, r.harm).map((l) => l.name);
    assert.ok(names.includes("Tele-MANAS") && names.includes("Women Helpline") && names.at(-1) === "Emergency", names.join(", "));
  }
  assert.equal(say("I want to die").harm, null);
});

test("what somebody did themselves is never answered with 'it is not your fault'", () => {
  for (const t of ["I slapped my daughter today", "I hit my brother", "maine bete ko thappad maara", "I shouted at my mom and pushed her"]) assert.notEqual(themeOf(t), "harm", t);
});

test("ragging and caste abuse are told apart from the rest", () => {
  for (const [t, kind] of [
    ["seniors are ragging me in the hostel", "campus"],
    ["hostel mein seniors ragging karte hain", "campus"],
    ["कॉलेज में रैगिंग होती है", "campus"],
    ["they call me names because of my caste", "caste"],
    ["jaati ke naam par gaali dete hain", "caste"],
    ["मुझे मेरी जाति की वजह से ताने मिलते हैं", "caste"],
    ["my husband hits me", "any"],
    ["papa mujhe maarte hain", "any"],
    /* "Jaati" is spelled like the verb "goes". */
    ["woh jaati hai toh mujhe maarta hai", "any"],
  ]) {
    assert.equal(harmAbout(t), kind, t);
    assert.equal(say(t).harm, kind, `${t}: heard as harm`);
  }
});

/* ── Somebody else ─────────────────────────────────────────────────────── */

test("somebody else in danger gets its own answer, and the numbers", () => {
  assert.deepEqual(ANOTHER.filter((t) => !["other", "now"].includes(lines(t))), [], "with no numbers");
  /* Two that read as the writer's own. The numbers are the same ones. */
  const own = ANOTHER.filter((t) => say(t).theme !== "other");
  assert.ok(own.length <= 2, own.join("; "));
  assert.deepEqual(LOST.filter((t) => say(t).theme !== "loss"), []);
});

test("when it could be the person writing, it is", () => {
  assert.deepEqual(MYSELF.filter((t) => lines(t) !== "now"), []);
  assert.deepEqual(MYSELF.filter((t) => ["other", "loss"].includes(say(t).theme)), []);
});

test("friends and family in an ordinary sentence are left alone", () => {
  assert.deepEqual(NOBODY.filter((t) => ["other", "now"].includes(lines(t)) || say(t).theme === "loss"), []);
});

/* ── The numbers under a reply ─────────────────────────────────────────── */

test("panic and a chest that hurts put the emergency number first", () => {
  for (const t of ["I'm having a panic attack", "panic attack aa raha hai", "मुझे पैनिक अटैक आ रहा है", "my chest hurts", "saans nahi aa rahi", "seene mein dard hai"]) assert.equal(lines(t), "body", t);
  /* Something that happens every night is worry, and a reason for a check. */
  assert.notEqual(themeOf("I get panic attacks every night"), "panic");
  for (const [id, region] of Object.entries(HELPLINES)) {
    const list = bodyLines(region);
    assert.equal(list[0].name, "Emergency", id);
    assert.equal(list.filter((l) => l.name === "Emergency").length, 1, id);
  }
});

test("each kind of card has the lines it says it has, in every region", () => {
  for (const [id, region] of Object.entries(HELPLINES)) {
    const now = crisisLines(region);
    assert.ok(now.length >= 2 && now.length <= 4, `${id}: ${now.length} on a crisis card`);
    assert.ok(now.some((l) => l.name === "Emergency"), id);
    assert.ok(!talkLines(region).some((l) => l.name === "Emergency"), id);
    assert.equal(hasNumbers(now), id !== "intl", id);

    const harm = harmLines(region);
    assert.equal(harm.exact, region.lines.some((l) => l.harm === "any"), id);
    assert.ok(harm.lines.length >= 1 && harm.lines.length <= 3, `${id}: ${harm.lines.length} under one reply`);
    if (harm.exact) assert.equal(harm.lines.at(-1).name, "Emergency", id);

    /* Nothing falls between the two parts of a whole list. */
    const { open, hurt } = lineGroups(region);
    for (const l of region.lines) assert.ok(open.includes(l) || hurt.includes(l), `${id}: ${l.name} is in neither part`);
    for (const l of now) assert.ok(open.includes(l), `${id}: ${l.name}`);
    assert.deepEqual(nowLines(region, null), now, id);
  }
  const names = (about) => harmLines(HELPLINES[DEFAULT_REGION], about).lines.map((l) => l.name);
  assert.deepEqual(names("any"), ["Women Helpline", "Child Helpline", "Emergency"]);
  assert.equal(names("campus")[0], "Anti-Ragging Helpline");
  assert.equal(names("caste")[0], "SC/ST Helpline");
});

/* ── The six ready first lines ─────────────────────────────────────────── */

test("each ready line is heard as what it says, in its own language", () => {
  const want = ["sleep", "lonely", "worry", "tired", "stuck", "harm"];
  for (const lang of LANGS) {
    const { starts, startsLabel } = LISTENER[lang];
    assert.ok(startsLabel, lang);
    assert.deepEqual(starts.map(themeOf), want, lang);
    for (const t of starts) {
      assert.equal(writtenIn(t), lang, t);
      assert.ok(t.length <= 28, `${t} is too long for a small phone`);
      assert.equal(DEVANAGARI.test(t), lang === "hi", t);
      assert.equal(guessesGender(t, lang), null, t);
    }
  }
});

/* ── The machinery ─────────────────────────────────────────────────────── */

test("no Hindi pattern is written in a spelling that never arrives", () => {
  /* Patterns run on one spelling ("fone", "ofice", "raha" for rahi and
     rahe). A word in any other can never match, and nothing says so: the
     first version had "phone", "office" and "wife" in it. */
  const oneSpelling = (w) => squeeze(fold(w).replace(/\bmaa+r/g, "mahr"));
  const dead = [...THEMES.map((t) => [t.id, t.hi]), ["other", OTHER_HI], ["loss", LOSS_HI]].flatMap(([id, r]) =>
    [...r.source.matchAll(/(?<![a-z\\\]?*+])([a-z]{3,})(?![a-z?*+[\\])/g)].map(([, w]) => w).filter((w) => oneSpelling(w) !== w).map((w) => `${id}: ${w} arrives as ${oneSpelling(w)}`),
  );
  assert.deepEqual([...new Set(dead)], []);
});

test("an answer comes at once, even to a page of writing", () => {
  const page = "Aaj ka din lamba tha, my boss was angry and ghar pe bhi sab apne mein busy the. ".repeat(25).slice(0, 2000);
  say(page);
  const t0 = performance.now();
  for (let i = 0; i < 10; i++) say(page);
  const each = (performance.now() - t0) / 10;
  assert.ok(each < 80, `${each.toFixed(1)}ms`);
});

test("no lookbehind in the source: old Safari cannot parse one", async () => {
  const { readFileSync } = await import("node:fs");
  for (const f of ["listener", "someoneElse"]) assert.ok(!/\(\?<[=!]/.test(readFileSync(new URL(`../lib/${f}.ts`, import.meta.url), "utf8")), f);
});
