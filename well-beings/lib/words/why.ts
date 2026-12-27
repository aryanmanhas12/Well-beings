/**
 * "Why this helps": the evidence behind each part, one tap away.
 *
 * Every figure is on the study named beside it. A figure in the Hinglish or
 * Hindi line has to be a figure in the English one too, and the other way
 * round: scripts/test-words.mjs compares them, because a number that drifted
 * in translation would be an invented one.
 */
import type { Words } from "./core";

export type WhyKey = "hopebox" | "plan" | "gratitude" | "breathe" | "watch" | "reach" | "hopepath";

export const WHY: Words<Record<WhyKey | "summary", string>> = {
  en: {
    summary: "Why this helps",
    hopepath:
      "Psychologists describe hope as three things together: something you want, a way to get there, and a sense that you can. Exercises built on that idea have small effects in studies (Weis & Speridakos 2011, 27 studies), largest for short ones, and the \"I can\" part is the one most closely tied to low mood (Corrigan et al. 2023). Small is the honest word, and small is also the point.",
    hopebox:
      "A hope box is a tool clinicians use with people who are struggling: reminders of reasons to keep going, kept somewhere you can reach in a bad moment. In a trial with 118 veterans who had recently had suicidal thoughts, a phone version helped people feel more able to cope with painful thoughts and feelings (Bush et al. 2017, Psychiatric Services).",
    plan: "This follows the Stanley-Brown Safety Planning Intervention. In a study of 1,640 people seen in emergency departments for suicidal crises, a safety plan with follow-up calls was linked to 45% fewer suicidal behaviours over six months and twice the odds of getting to a mental-health appointment (Stanley et al. 2018, JAMA Psychiatry).",
    gratitude:
      "Across 27 studies, gratitude practices produced a small reduction in symptoms of depression and anxiety (Cregg & Cheavens 2021, Journal of Happiness Studies, doi:10.1007/s10902-020-00236-6). Small is the honest word. It's a gentle habit, not a treatment, and it works best alongside other support.",
    breathe:
      "Breathing out for longer than you breathe in, at about six breaths a minute, calms the body's alarm response. It won't fix what's wrong. It buys a few steadier minutes to decide what to do next.",
    watch:
      "Stories of people getting through hard times were linked to a small drop in suicidal thoughts among people who were struggling, across six randomised trials (Niederkrotenthaler et al. 2022, Lancet Public Health).",
    reach:
      "People reliably underestimate how glad others are to hear from them (Liu et al. 2022). The message you're worried about sending is probably welcome.",
  },
  hinglish: {
    summary: "Isse fayda kyun hota hai",
    hopepath:
      "Psychologists ke hisaab se ummeed teen cheezon se banti hai: kuch jo aap chaho, wahan tak ka raasta, aur yeh ehsaas ki yeh ho sakta hai. Is idea par bani exercises ka asar studies mein chhota hai (Weis & Speridakos 2011, 27 studies), chhoti exercises mein sabse zyada, aur \"yeh ho sakta hai\" wala hissa low mood se sabse zyada juda hai (Corrigan et al. 2023). Chhota hi sahi shabd hai, aur chhota hona hi iski baat hai.",
    hopebox:
      "Hope box ek tool hai jo clinicians mushkil mein pade logon ke saath use karte hain: aage badhne ki wajahon ki yaadein, aisi jagah rakhi hui jahan bure waqt mein haath pahunch jaye. 118 veterans ke ek trial mein, jinhe haal mein suicide ke khayal aaye the, phone wale hope box se logon ko dard bhare khayal aur feelings sambhalna zyada mumkin laga (Bush et al. 2017, Psychiatric Services).",
    plan: "Yeh Stanley-Brown Safety Planning Intervention par bana hai. Suicidal crisis mein emergency department aaye 1,640 logon ki ek study mein, safety plan aur follow-up calls ke saath chhe mahine mein suicidal behaviour 45% kam dikha, aur mental health appointment tak pahunchne ki sambhavna dugni thi (Stanley et al. 2018, JAMA Psychiatry).",
    gratitude:
      "27 studies mein, shukrguzaari ki aadat se depression aur anxiety ke symptoms mein chhoti si kami dikhi (Cregg & Cheavens 2021, Journal of Happiness Studies, doi:10.1007/s10902-020-00236-6). Chhoti hi sahi shabd hai. Yeh ek halki si aadat hai, ilaaj nahi, aur doosri madad ke saath sabse achha kaam karti hai.",
    breathe:
      "Saans andar lene se zyada der tak bahar chhodna, ek minute mein kareeb chhe saansein, body ke alarm ko shaant karta hai. Isse mushkil hal nahi hoti. Bas kuch thehre hue minute milte hain, yeh sochne ke liye ki aage kya karna hai.",
    watch:
      "Chhe randomised trials mein, mushkil waqt se nikalne walon ki kahaniyan dekhne se mushkil mein pade logon ke suicide ke khayalon mein chhoti si kami dikhi (Niederkrotenthaler et al. 2022, Lancet Public Health).",
    reach:
      "Log aksar kam aankte hain ki unka message paakar doosron ko kitna achha lagta hai (Liu et al. 2022). Jis message ko bhejne mein jhijhak ho rahi hai, woh shayad unhe achha hi lage.",
  },
  hi: {
    summary: "इससे फ़ायदा क्यों होता है",
    plan: "यह Stanley-Brown Safety Planning Intervention पर बना है। आत्महत्या के संकट में इमरजेंसी विभाग आए 1,640 लोगों के एक अध्ययन में, सुरक्षा प्लान और बाद के फ़ोन कॉल के साथ छह महीने में आत्मघाती व्यवहार 45% कम दिखा, और मानसिक स्वास्थ्य अपॉइंटमेंट तक पहुँचने की संभावना दुगुनी थी (Stanley et al. 2018, JAMA Psychiatry)।",
    reach:
      "लोग अक्सर कम आँकते हैं कि उनका मैसेज पाकर दूसरों को कितना अच्छा लगता है (Liu et al. 2022)। जिस मैसेज को भेजने में झिझक हो रही है, वह शायद उन्हें अच्छा ही लगे।",
  },
};
