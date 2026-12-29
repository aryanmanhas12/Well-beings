/**
 * What "Sit with me" says back. Written in advance, by hand, in three
 * languages; lib/listener.ts picks one.
 *
 * HOW THESE ARE WRITTEN
 *
 *   - Two lines for each thing people write about. Neither claims more than
 *     the words that were matched: nobody has read the message, so nothing
 *     here says "I can see" or "I understand".
 *   - No advice about a cause, no diagnosis, no "at least". One plain true
 *     sentence, and then room.
 *   - It never says or hints that somebody is there. Asked, it says no
 *     (`real`). The app once answered "is anyone there?" with "I hear you.
 *     Take your time", which is the one thing it must not say.
 *   - Hinglish and Hindi never guess a gender, the reader's or the app's
 *     own: no "sun raha hoon", no "sakte ho", no "akele ho".
 *   - "Below" always means the numbers under the reply. A line that says it
 *     belongs to a theme that shows them (`lines` in lib/listener.ts), and
 *     scripts/test-listener.mjs holds the two together.
 */
import type { Lang } from "../i18n";

/** What a message can be about. The order things are tried in, and what
    each one leads to, is in lib/listener.ts. */
export type ThemeId =
  | "real"
  | "hello"
  | "harm"
  | "mighthurt"
  | "other"
  | "loss"
  | "grief"
  | "panic"
  | "chest"
  | "helping"
  | "worthless"
  | "hopeless"
  | "help"
  | "heartbreak"
  | "lonely"
  | "exams"
  | "work"
  | "partner"
  | "family"
  | "health"
  | "sleep"
  | "self"
  | "angry"
  | "worry"
  | "tired"
  | "sad"
  | "stuck"
  | "good";

export interface ReplyWords {
  /** Not "I'm here", which is how it began until December 2026: nobody is. */
  opening: string;
  /** By theme. Two each, one for the themes that say a single fixed thing. */
  heard: Record<ThemeId, string[]>;
  /** For a message no theme matched. */
  general: string[];
  /** One reason for hope, never a pep talk: true on a bad day too. */
  hope: string[];
  invite: string[];
  /** After hopelessness: the one question worth asking. */
  tell: string;
  /** After "somebody is hurting me". */
  harmNext: string;
  /** Said to a plain statement of wanting to die or not feeling safe. */
  crisis: string;
  /** To everything written after that, in the same conversation. */
  still: string[];
  crisisBye: string;
  goodbye: string[];
}

export const REPLIES: Record<Lang, ReplyWords> = {
  en: {
    opening: "Say as much or as little as you want. There's no right way to start.",
    heard: {
      real: [
        "It's only the app here, not a person. These replies were written in advance and are picked on your phone, so nobody can see what you write. If you'd like a person, the numbers below are real people.",
      ],
      hello: ["Hello. What's on your mind today? One word is enough."],
      harm: [
        "What you've described is not okay, and it's not your fault. Thank you for saying it.",
        "Nobody should have to go through that. It took courage to write it down.",
      ],
      mighthurt: [
        "That's a lot to be holding. If any part of you thinks you could hurt someone, get some distance first: another room, or outside. Then call one of the numbers below, and say it the way you said it here.",
      ],
      other: [
        "That's frightening, and it's right that you said it. Ask them plainly if they're thinking of suicide. Asking doesn't put the idea there. Stay with them, or find someone who can, and call one of the numbers below. If any of this is about you too, those numbers are yours as well.",
      ],
      loss: [
        "I'm so sorry. Losing someone to suicide leaves questions that nobody can answer, and it is not your fault. This isn't a grief to carry alone. The numbers below are for this too.",
      ],
      grief: [
        "I'm so sorry. Losing someone leaves a gap in every day that nothing else fits.",
        "That's a heavy loss to carry. It makes sense that it hurts this much, and there's no right way to grieve.",
      ],
      panic: [
        "Breathe out slowly, for longer than you breathe in. Feel both feet on the floor. Panic climbs, peaks, and comes down again, and you only have to ride it out. If this has never happened to you before, or it isn't passing, call the emergency number below.",
      ],
      chest: [
        "This can be panic, and it can be something a doctor needs to see. It can't be told apart from here. If it's new, strong, or not passing, call the emergency number below or go to a hospital now. Until then, breathe out slowly, for longer than you breathe in.",
      ],
      helping: [
        "It's good of you to look out for them. You don't have to fix it. Ask how they really are, listen more than you talk, and offer to go with them to a doctor or a counsellor. You can also call the numbers below yourself and ask what helps.",
      ],
      worthless: [
        "Those are heavy words to carry about yourself. A friend who felt this way would get kindness from you, and you deserve the same.",
        "A hard stretch can make anyone feel that the problem is them. The feeling is real. It still isn't a fact about you.",
      ],
      hopeless: [
        "When it's been this heavy, the future can look shut. That's what heavy looks like from the inside. It isn't proof.",
        "Feeling that nothing will change is one of the heaviest feelings there is. It's good that you didn't keep it to yourself.",
      ],
      help: [
        "It's good that you asked. A person can do more for you than this page can, and the numbers below are people.",
        "Asking is the hard part, and you just did it. The numbers below are real people.",
      ],
      heartbreak: [
        "That hurts. When someone who was part of every day suddenly isn't, the quiet is loud.",
        "I'm sorry. A thing like this can make the whole world feel rearranged.",
      ],
      lonely: [
        "Feeling alone is one of the hardest feelings there is. Putting it into words, even here, matters.",
        "That sounds really lonely. A lot of people feel exactly this, even when nobody says so.",
      ],
      exams: [
        "That kind of pressure is heavy, and it can make one result feel like the whole of you. It isn't.",
        "It makes sense that this weighs on you. A result says something about one day, not about what you're worth.",
      ],
      work: [
        "Worry about work or money sits on top of everything else, even sleep. That's a lot to carry.",
        "That's a real weight. It says something about the situation, and nothing about your worth.",
      ],
      partner: [
        "When things are off with the person closest to you, everything else feels off too.",
        "That sounds painful. Caring about someone makes the hard parts louder.",
      ],
      family: [
        "Family can be where the deepest hurt and the deepest love live side by side. That's a lot to hold.",
        "That sounds really hard. When it's family you can't just walk away from it, which makes it heavier.",
      ],
      health: [
        "Being unwell takes more out of a person than others can see.",
        "That's a lot to live with. When the body hurts or worries you, every other thing gets harder.",
      ],
      sleep: [
        "Not sleeping makes everything else heavier. That isn't weakness, it's being short of rest.",
        "Nights are long when sleep won't come. What looks huge at night often looks smaller in daylight.",
      ],
      self: [
        "Measuring yourself all day is tiring. Plenty of the people you compare yourself with are doing the same.",
        "It's hard to feel behind, or not enough. You see all of your own day, and only the best minute of everyone else's.",
      ],
      angry: [
        "That sounds really frustrating. Anger usually shows up to guard something that matters to you.",
        "It makes sense to be angry about that. You're allowed to feel it.",
      ],
      worry: [
        "That's a lot of worry to carry around. A mind like that is trying to protect you, even when it overdoes it.",
        "Being on edge like that is exhausting. Worry makes everything feel urgent at once.",
      ],
      tired: [
        "It sounds like you've been running on empty for a while. Being this tired is information, not weakness.",
        "That's a deep kind of tired. You've been carrying a lot.",
      ],
      sad: [
        "I'm sorry it feels this heavy right now. You don't have to explain it perfectly for it to be real.",
        "That sounds really hard. Putting it into words is not a small thing.",
      ],
      stuck: [
        "Not knowing what to do is a hard place to be. You don't need the whole answer, only the next small piece.",
        "When everything is tangled, one thread is enough to start with.",
      ],
      good: [
        "That's good to hear. Stay with that one for a moment.",
        "I'm glad. Keep it in your good things if you like, so a harder day can find it.",
      ],
    },
    general: [
      "Thank you for putting that into words.",
      "Take your time. There's no rush here.",
      "You don't have to find the perfect words.",
      "Saying it is already something.",
      "That's not a small thing. It's good that you said it.",
    ],
    hope: [
      "Feelings this big do move, even when it doesn't feel like they will.",
      "You've got through hard days before, even the ones you were sure you wouldn't.",
      "You don't have to solve all of it today. Just the next small thing.",
      "Small kind things count right now. Water, a wash, a text to someone.",
      "Tomorrow gets a new morning, whatever today was like.",
    ],
    invite: [
      "Do you want to say more about it?",
      "What's been the hardest part?",
      "Is there someone in your life you could tell a little of this to?",
      "What would help, even slightly, in the next hour?",
      "There's room here if there's more.",
    ],
    tell: "Is there one person you could tell a little of this to today?",
    harmNext:
      "If you're not safe right now, call one of the numbers below, or get to where other people are if you can. Is there someone you trust who you could tell?",
    crisis:
      "It's really good that you said that. What you're feeling matters, and you deserve to talk to a person about it right now. Nobody can see what you write here, so please call one of the numbers below, or ask someone near you to come.",
    still: [
      "The numbers below are still here. You don't need the right words when you call.",
      "Please let a person in on this now. Call, or send one message to someone near you.",
    ],
    crisisBye: "Before you go, please call one of the numbers below, or tell one person near you. Take care of yourself.",
    goodbye: [
      "Thank you for sitting here. I hope the rest of today is a little gentler.",
      "Take care of yourself. Come back whenever you like, no pressure.",
    ],
  },

  hinglish: {
    opening: "Jitna mann ho utna bolo, thoda ya zyada. Shuru karne ka koi sahi tareeka nahi hota.",
    heard: {
      real: [
        "Yahan sirf yeh app hai, koi insaan nahi. Yeh jawab pehle se likhe hue hain aur aapke phone par hi chune jaate hain, isliye aapka likha koi nahi dekhta. Kisi insaan se baat karni ho, toh neeche ke numbers par asli log hain.",
      ],
      hello: ["Hello. Aaj mann mein kya chal raha hai? Ek shabd bhi kaafi hai."],
      harm: [
        "Jo aapne bataya, woh theek nahi hai, aur isme aapki koi galti nahi. Batane ke liye shukriya.",
        "Kisi ke saath aisa nahi hona chahiye. Ise likhne mein himmat lagti hai.",
      ],
      mighthurt: [
        "Itna sab andar lekar chalna bhaari hai. Agar zara bhi lagta hai ki aapse kisi ko chot lag sakti hai, toh pehle thodi doori banao: doosra kamra, ya bahar. Phir neeche diye kisi number par call karo, aur wahi keh do jo yahan likha.",
      ],
      other: [
        "Yeh sunkar dar lagna samajh aata hai. Unse seedha poochho ki kya marne ke khayal aa rahe hain. Poochhne se yeh khayal paida nahi hota. Unke saath raho, ya kisi ko unke paas bhejo, aur neeche ke kisi number par call karo. Agar yeh baat aapki bhi hai, toh yeh numbers aapke liye bhi hain.",
      ],
      loss: [
        "Yeh jaankar bahut dukh hua. Kisi ko suicide mein khona aise sawaal chhod jaata hai jinka jawab kisi ke paas nahi hota, aur isme aapki koi galti nahi. Yeh dukh akele uthane ka nahi hai. Neeche ke numbers iske liye bhi hain.",
      ],
      grief: [
        "Yeh jaankar bahut dukh hua. Kisi ko khona har din mein ek khaali jagah chhod jaata hai.",
        "Yeh bahut bada dukh hai. Itna dard hona samajh aata hai, aur dukh manaane ka koi sahi tareeka nahi hota.",
      ],
      panic: [
        "Saans dheere se bahar chhodo, andar lene se zyada der tak. Dono pair zameen par mehsoos karo. Panic chadhta hai, aur phir utar jaata hai. Agar aisa pehli baar ho raha hai, ya ruk nahi raha, toh neeche ke emergency number par call karo.",
      ],
      chest: [
        "Yeh panic bhi ho sakta hai, aur aisi cheez bhi jise doctor ko dekhna chahiye. Yahan se iska pata nahi chalta. Agar yeh naya hai, tez hai, ya ruk nahi raha, toh neeche ke emergency number par call karo, ya abhi hospital jao. Tab tak saans dheere se bahar chhodo, andar lene se zyada der tak.",
      ],
      helping: [
        "Achha hai ki aapko unki fikar hai. Sab theek karna aapka kaam nahi. Unse poochho ki sach mein kya chal raha hai, bolne se zyada suno, aur doctor ya counsellor ke paas saath chalne ko kaho. Neeche ke numbers par khud bhi call karke poochh lo ki kya madad karega.",
      ],
      worthless: [
        "Apne baare mein itni sakht baat lekar chalna bhaari hai. Kisi dost ko aisa lagta, toh usse narmi se baat hoti. Aap bhi utni hi narmi ke haqdaar ho.",
        "Mushkil waqt mein kisi ko bhi lag jaata hai ki gadbad usi mein hai. Yeh feeling asli hai. Par yeh aapke baare mein sach nahi.",
      ],
      hopeless: [
        "Jab itna bhaari chal raha ho, toh aage sab band lagta hai. Andar se bhaari din aisa hi dikhta hai. Yeh saboot nahi hai.",
        "Yeh lagna ki kuch nahi badlega, sabse bhaari feelings mein se ek hai. Achha kiya ki ise andar nahi rakha.",
      ],
      help: [
        "Achha kiya ki madad maangi. Is page se zyada madad ek insaan se milegi, aur neeche ke numbers par asli log hain.",
        "Madad maangna hi sabse mushkil hissa hai, aur woh aapne kar diya. Neeche ke numbers par asli log hain.",
      ],
      heartbreak: [
        "Yeh bahut dukhta hai. Jab roz ka koi hissa achanak na rahe, toh khamoshi bhi shor lagti hai.",
        "Yeh jaankar dukh hua. Aisi baat poori duniya ko ulat-palat kar deti hai.",
      ],
      lonely: [
        "Akelapan sabse mushkil feelings mein se ek hai. Ise shabdon mein kehna, yahan bhi, maayne rakhta hai.",
        "Itna akelapan bahut bhaari hota hai. Aisa bahut logon ko lagta hai, chahe koi kahe nahi.",
      ],
      exams: [
        "Yeh pressure bahut bhaari hota hai, aur ek result hi sab kuch lagne lagta hai. Par woh sab kuch nahi hai.",
        "Iska bojh lagna samajh aata hai. Result ek din ke baare mein batata hai, aapki keemat ke baare mein nahi.",
      ],
      work: [
        "Kaam ya paise ki tension har cheez par baith jaati hai, neend par bhi. Yeh kam bojh nahi hai.",
        "Yeh sach mein bhaari hai. Yeh haalaat ke baare mein batata hai, aapki keemat ke baare mein nahi.",
      ],
      partner: [
        "Jab sabse kareebi insaan ke saath baat theek na ho, toh baaki sab bhi theek nahi lagta.",
        "Yeh dukhne wali baat hai. Jiski parwah ho, uski baat zyada lagti hai.",
      ],
      family: [
        "Ghar mein sabse gehra pyaar aur sabse gehri chot, dono saath rehte hain. Yeh sambhalna aasan nahi.",
        "Yeh sach mein mushkil hai. Baat ghar ki ho toh uthkar jaana bhi aasan nahi hota, isliye aur bhaari lagti hai.",
      ],
      health: [
        "Tabiyat kharab ho toh andar se jitna nichod leti hai, utna doosron ko dikhta nahi.",
        "Iske saath rehna aasan nahi. Jab body dukhe ya fikar de, toh baaki sab bhi mushkil ho jaata hai.",
      ],
      sleep: [
        "Neend na aaye toh baaki sab bhi bhaari ho jaata hai. Yeh kamzori nahi, aaram ki kami hai.",
        "Neend na aaye toh raat bahut lambi lagti hai. Raat ko jo bada lagta hai, din mein aksar chhota lagta hai.",
      ],
      self: [
        "Khud ko din bhar naapna thaka deta hai. Jinse tulna hoti hai, unka bhi aksar yahi haal hota hai.",
        "Peeche reh jaana ya kam padna, aisa lagna mushkil hai. Hume apna poora din dikhta hai, aur doosron ka sirf sabse achha minute.",
      ],
      angry: [
        "Yeh sach mein gussa dilane wali baat hai. Gussa aksar kisi zaroori cheez ko bachane aata hai.",
        "Is baat par gussa aana samajh aata hai. Ise mehsoos karna theek hai.",
      ],
      worry: [
        "Yeh bahut saari chinta hai. Dimaag aapko bachane ki koshish mein hai, bas kabhi zyada kar deta hai.",
        "Itni bechaini thaka deti hai. Chinta mein har cheez ek saath zaroori lagne lagti hai.",
      ],
      tired: [
        "Lagta hai battery kaafi waqt se khaali par hai. Itni thakaan ek signal hai, kamzori nahi.",
        "Yeh gehri thakaan hai. Aapne bahut kuch uthaya hai.",
      ],
      sad: [
        "Abhi itna bhaari lagna mushkil hai. Ise poora samjhana zaroori nahi, yeh phir bhi asli hai.",
        "Yeh sach mein mushkil hai. Ise shabdon mein kehna chhoti baat nahi.",
      ],
      stuck: [
        "Kya karein, yeh samajh na aana mushkil jagah hai. Poora jawab nahi chahiye, bas agla chhota sa hissa.",
        "Jab sab uljha hua ho, toh shuru karne ke liye ek dhaaga kaafi hai.",
      ],
      good: [
        "Yeh jaankar achha laga. Is pal ke saath thoda ruk jao.",
        "Bahut badhiya. Chaho toh ise apni achhi baaton mein rakh lo, mushkil din mein kaam aayega.",
      ],
    },
    general: [
      "Ise shabdon mein kehne ke liye shukriya.",
      "Aaram se. Yahan koi jaldi nahi.",
      "Sahi shabd dhoondhna zaroori nahi.",
      "Keh dena bhi kuch hota hai.",
      "Yeh chhoti baat nahi hai. Achha kiya ki keh diya.",
    ],
    hope: [
      "Itni badi feelings bhi badalti hain, chahe abhi aisa na lage.",
      "Mushkil din pehle bhi nikle hain, woh bhi jinke nikalne ka yakeen nahi tha.",
      "Sab kuch aaj hi suljhana zaroori nahi. Bas agla chhota kadam.",
      "Abhi chhoti achhi cheezein bhi gini jaati hain. Paani, munh dhona, kisi ko ek message.",
      "Kal ek nayi subah hogi, aaj ka din jaisa bhi raha ho.",
    ],
    invite: [
      "Iske baare mein aur kuch kehna hai?",
      "Sabse mushkil hissa kaunsa hai?",
      "Koi apna hai jise iska thoda sa bata sako?",
      "Agle ek ghante mein kaunsi cheez thodi si bhi madad karegi?",
      "Aur kuch ho toh yahan likh do.",
    ],
    tell: "Koi ek insaan hai jise aaj iska thoda sa bata sako?",
    harmNext:
      "Agar abhi safe nahi lag raha, toh neeche diye kisi number par call karo, ya ho sake toh wahan jao jahan aur log hon. Koi hai jis par bharosa ho, jise yeh bata sako?",
    crisis:
      "Bahut achha kiya ki aapne yeh keh diya. Jo mehsoos ho raha hai woh maayne rakhta hai, aur abhi aapki baat ek insaan se honi chahiye. Yahan likha koi nahi dekhta, isliye please neeche diye kisi number par call karo, ya kisi apne ko paas bulao.",
    still: [
      "Neeche ke numbers yahin hain. Call par sahi shabd dhoondhne ki zaroorat nahi.",
      "Please ab kisi insaan ko isme shamil karo. Call karo, ya paas mein kisi ko ek message bhejo.",
    ],
    crisisBye: "Jaane se pehle, please neeche diye kisi number par call karo, ya paas mein kisi ek ko bata do. Apna khayal rakhna.",
    goodbye: [
      "Yahan baithne ke liye shukriya. Aaj ka baaki din thoda halka guzre.",
      "Apna khayal rakhna. Jab mann ho aa jaana, koi zabardasti nahi.",
    ],
  },

  hi: {
    opening: "जितना मन हो उतना कहें, थोड़ा या ज़्यादा। शुरू करने का कोई सही तरीक़ा नहीं होता।",
    heard: {
      real: [
        "यहाँ सिर्फ़ यह ऐप है, कोई इंसान नहीं। ये जवाब पहले से लिखे हुए हैं और आपके फ़ोन पर ही चुने जाते हैं, इसलिए आपका लिखा कोई नहीं देखता। किसी इंसान से बात करनी हो, तो नीचे के नंबरों पर असली लोग हैं।",
      ],
      hello: ["नमस्ते। आज मन में क्या चल रहा है? एक शब्द भी काफ़ी है।"],
      harm: [
        "जो आपने बताया, वह ठीक नहीं है, और इसमें आपकी कोई ग़लती नहीं। बताने के लिए शुक्रिया।",
        "किसी के साथ ऐसा नहीं होना चाहिए। इसे लिखने में हिम्मत लगती है।",
      ],
      mighthurt: [
        "इतना सब अंदर लेकर चलना भारी है। अगर ज़रा भी लगता है कि आपसे किसी को चोट लग सकती है, तो पहले थोड़ी दूरी बनाएँ: दूसरा कमरा, या बाहर। फिर नीचे दिए किसी नंबर पर फ़ोन करें, और वही कह दें जो यहाँ लिखा।",
      ],
      other: [
        "यह सुनकर डर लगना समझ आता है। उनसे सीधे पूछें कि क्या मरने के ख़याल आ रहे हैं। पूछने से यह ख़याल पैदा नहीं होता। उनके साथ रहें, या किसी को उनके पास भेजें, और नीचे के किसी नंबर पर फ़ोन करें। अगर यह बात आपकी भी है, तो ये नंबर आपके लिए भी हैं।",
      ],
      loss: [
        "यह जानकर बहुत दुख हुआ। किसी को आत्महत्या में खोना ऐसे सवाल छोड़ जाता है जिनका जवाब किसी के पास नहीं होता, और इसमें आपकी कोई ग़लती नहीं। यह दुख अकेले उठाने का नहीं है। नीचे के नंबर इसके लिए भी हैं।",
      ],
      grief: [
        "यह जानकर बहुत दुख हुआ। किसी को खोना हर दिन में एक ख़ाली जगह छोड़ जाता है।",
        "यह बहुत बड़ा दुख है। इतना दर्द होना समझ आता है, और शोक मनाने का कोई सही तरीक़ा नहीं होता।",
      ],
      panic: [
        "साँस धीरे से बाहर छोड़ें, अंदर लेने से ज़्यादा देर तक। दोनों पैर ज़मीन पर महसूस करें। घबराहट चढ़ती है, और फिर उतर जाती है। अगर ऐसा पहली बार हो रहा है, या रुक नहीं रहा, तो नीचे के आपातकालीन नंबर पर फ़ोन करें।",
      ],
      chest: [
        "यह घबराहट भी हो सकती है, और ऐसी चीज़ भी जिसे डॉक्टर को देखना चाहिए। यहाँ से इसका पता नहीं चलता। अगर यह नया है, तेज़ है, या रुक नहीं रहा, तो नीचे के आपातकालीन नंबर पर फ़ोन करें, या अभी अस्पताल जाएँ। तब तक साँस धीरे से बाहर छोड़ें, अंदर लेने से ज़्यादा देर तक।",
      ],
      helping: [
        "अच्छा है कि आपको उनकी फ़िक्र है। सब ठीक करना आपका काम नहीं। उनसे पूछें कि सच में क्या चल रहा है, बोलने से ज़्यादा सुनें, और डॉक्टर या काउंसलर के पास साथ चलने को कहें। नीचे के नंबरों पर ख़ुद भी फ़ोन करके पूछ लें कि क्या मदद करेगा।",
      ],
      worthless: [
        "अपने बारे में इतनी सख़्त बात लेकर चलना भारी है। किसी दोस्त को ऐसा लगता, तो उससे नरमी से बात होती। आप भी उतनी ही नरमी के हक़दार हैं।",
        "मुश्किल वक़्त में किसी को भी लग जाता है कि गड़बड़ उसी में है। यह एहसास असली है। पर यह आपके बारे में सच नहीं।",
      ],
      hopeless: [
        "जब इतना भारी चल रहा हो, तो आगे सब बंद लगता है। अंदर से भारी दिन ऐसा ही दिखता है। यह सबूत नहीं है।",
        "यह लगना कि कुछ नहीं बदलेगा, सबसे भारी एहसासों में से एक है। अच्छा किया कि इसे अंदर नहीं रखा।",
      ],
      help: [
        "अच्छा किया कि मदद माँगी। इस पेज से ज़्यादा मदद एक इंसान से मिलेगी, और नीचे के नंबरों पर असली लोग हैं।",
        "मदद माँगना ही सबसे मुश्किल हिस्सा है, और वह आपने कर दिया। नीचे के नंबरों पर असली लोग हैं।",
      ],
      heartbreak: [
        "यह बहुत दुखता है। जब रोज़ का कोई हिस्सा अचानक न रहे, तो ख़ामोशी भी शोर लगती है।",
        "यह जानकर दुख हुआ। ऐसी बात पूरी दुनिया को उलट-पलट कर देती है।",
      ],
      lonely: [
        "अकेलापन सबसे मुश्किल एहसासों में से एक है। इसे शब्दों में कहना, यहाँ भी, मायने रखता है।",
        "इतना अकेलापन बहुत भारी होता है। ऐसा बहुत लोगों को लगता है, चाहे कोई कहे नहीं।",
      ],
      exams: [
        "यह दबाव बहुत भारी होता है, और एक रिज़ल्ट ही सब कुछ लगने लगता है। पर वह सब कुछ नहीं है।",
        "इसका बोझ लगना समझ आता है। रिज़ल्ट एक दिन के बारे में बताता है, आपकी क़ीमत के बारे में नहीं।",
      ],
      work: [
        "काम या पैसे की चिंता हर चीज़ पर बैठ जाती है, नींद पर भी। यह कम बोझ नहीं है।",
        "यह सच में भारी है। यह हालात के बारे में बताता है, आपकी क़ीमत के बारे में नहीं।",
      ],
      partner: [
        "जब सबसे क़रीबी इंसान के साथ बात ठीक न हो, तो बाक़ी सब भी ठीक नहीं लगता।",
        "यह दुखने वाली बात है। जिसकी परवाह हो, उसकी बात ज़्यादा लगती है।",
      ],
      family: [
        "घर में सबसे गहरा प्यार और सबसे गहरी चोट, दोनों साथ रहते हैं। यह संभालना आसान नहीं।",
        "यह सच में मुश्किल है। बात घर की हो तो उठकर जाना भी आसान नहीं होता, इसलिए और भारी लगती है।",
      ],
      health: [
        "तबीयत ख़राब हो तो अंदर से जितना निचोड़ लेती है, उतना दूसरों को दिखता नहीं।",
        "इसके साथ रहना आसान नहीं। जब शरीर दुखे या फ़िक्र दे, तो बाक़ी सब भी मुश्किल हो जाता है।",
      ],
      sleep: [
        "नींद न आए तो बाक़ी सब भी भारी हो जाता है। यह कमज़ोरी नहीं, आराम की कमी है।",
        "नींद न आए तो रात बहुत लंबी लगती है। रात को जो बड़ा लगता है, दिन में अक्सर छोटा लगता है।",
      ],
      self: [
        "ख़ुद को दिन भर नापना थका देता है। जिनसे तुलना होती है, उनका भी अक्सर यही हाल होता है।",
        "पीछे रह जाना या कम पड़ना, ऐसा लगना मुश्किल है। हमें अपना पूरा दिन दिखता है, और दूसरों का सिर्फ़ सबसे अच्छा मिनट।",
      ],
      angry: [
        "यह सच में ग़ुस्सा दिलाने वाली बात है। ग़ुस्सा अक्सर किसी ज़रूरी चीज़ को बचाने आता है।",
        "इस बात पर ग़ुस्सा आना समझ आता है। इसे महसूस करना ठीक है।",
      ],
      worry: [
        "यह बहुत सारी चिंता है। दिमाग़ आपको बचाने की कोशिश में है, बस कभी ज़्यादा कर देता है।",
        "इतनी बेचैनी थका देती है। चिंता में हर चीज़ एक साथ ज़रूरी लगने लगती है।",
      ],
      tired: [
        "लगता है बैटरी काफ़ी वक़्त से ख़ाली पर है। इतनी थकान एक संकेत है, कमज़ोरी नहीं।",
        "यह गहरी थकान है। आपने बहुत कुछ उठाया है।",
      ],
      sad: [
        "अभी इतना भारी लगना मुश्किल है। इसे पूरा समझाना ज़रूरी नहीं, यह फिर भी असली है।",
        "यह सच में मुश्किल है। इसे शब्दों में कहना छोटी बात नहीं।",
      ],
      stuck: [
        "क्या करें, यह समझ न आना मुश्किल जगह है। पूरा जवाब नहीं चाहिए, बस अगला छोटा सा हिस्सा।",
        "जब सब उलझा हुआ हो, तो शुरू करने के लिए एक धागा काफ़ी है।",
      ],
      good: [
        "यह जानकर अच्छा लगा। इस पल के साथ थोड़ा ठहरें।",
        "बहुत बढ़िया। चाहें तो इसे अपनी अच्छी बातों में रख लें, मुश्किल दिन में काम आएगा।",
      ],
    },
    general: [
      "इसे शब्दों में कहने के लिए शुक्रिया।",
      "आराम से। यहाँ कोई जल्दी नहीं।",
      "सही शब्द ढूँढना ज़रूरी नहीं।",
      "कह देना भी कुछ होता है।",
      "यह छोटी बात नहीं है। अच्छा किया कि कह दिया।",
    ],
    hope: [
      "इतने बड़े एहसास भी बदलते हैं, चाहे अभी ऐसा न लगे।",
      "मुश्किल दिन पहले भी निकले हैं, वे भी जिनके निकलने का यक़ीन नहीं था।",
      "सब कुछ आज ही सुलझाना ज़रूरी नहीं। बस अगला छोटा क़दम।",
      "अभी छोटी अच्छी चीज़ें भी गिनी जाती हैं। पानी, मुँह धोना, किसी को एक मैसेज।",
      "कल एक नई सुबह होगी, आज का दिन जैसा भी रहा हो।",
    ],
    invite: [
      "इसके बारे में और कुछ कहना है?",
      "सबसे मुश्किल हिस्सा कौन सा है?",
      "क्या कोई अपना है जिसे इसका थोड़ा सा बता सकें?",
      "अगले एक घंटे में कौन सी चीज़ थोड़ी सी भी मदद करेगी?",
      "और कुछ हो तो यहाँ लिख दें।",
    ],
    tell: "क्या कोई एक इंसान है जिसे आज इसका थोड़ा सा बता सकें?",
    harmNext:
      "अगर अभी सुरक्षित नहीं लग रहा, तो नीचे दिए किसी नंबर पर फ़ोन करें, या हो सके तो वहाँ जाएँ जहाँ और लोग हों। क्या कोई है जिस पर भरोसा हो, जिसे यह बता सकें?",
    crisis:
      "बहुत अच्छा किया कि आपने यह कह दिया। जो महसूस हो रहा है वह मायने रखता है, और अभी आपकी बात एक इंसान से होनी चाहिए। यहाँ लिखा कोई नहीं देखता, इसलिए कृपया नीचे दिए किसी नंबर पर फ़ोन करें, या किसी अपने को पास बुलाएँ।",
    still: [
      "नीचे के नंबर यहीं हैं। फ़ोन पर सही शब्द ढूँढने की ज़रूरत नहीं।",
      "कृपया अब किसी इंसान को इसमें शामिल करें। फ़ोन करें, या पास में किसी को एक मैसेज भेजें।",
    ],
    crisisBye: "जाने से पहले, कृपया नीचे दिए किसी नंबर पर फ़ोन करें, या पास में किसी एक को बता दें। अपना ख़याल रखें।",
    goodbye: [
      "यहाँ बैठने के लिए शुक्रिया। आज का बाक़ी दिन थोड़ा हल्का गुज़रे।",
      "अपना ख़याल रखें। जब मन हो आ जाएँ, कोई ज़बरदस्ती नहीं।",
    ],
  },
};
