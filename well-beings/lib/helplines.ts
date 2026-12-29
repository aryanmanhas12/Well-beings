import type { DirectoryLink, HarmKind, HelplineRegion, Region } from "./types";

/**
 * Real numbers, real links — every entry here was checked against the
 * operator's own site (or a government listing) rather than remembered.
 *
 * Two rules this file exists to enforce:
 *
 *  1. A number someone can *press* beats a number they have to copy. Every
 *     entry carries `tel`/`sms` where one exists, so a phone dials straight
 *     from the crisis card. On desktop those hrefs are harmless.
 *  2. Never imply that a line is open when it isn't. Lines that keep hours
 *     carry `hours`, and the UI prints it next to the number: someone ringing
 *     CALM at 2pm and getting nothing is worse than never having seen CALM
 *     at all. India's lines all carry theirs, the 24-hour ones as "Day and
 *     night", because the blanket "24/7" the app used to print over the list
 *     was not true of iCALL.
 *
 * `primary` marks the two or three lines that belong on a crisis surface,
 * where a long list is a failure mode. Everything else surfaces in Help,
 * where browsing is the point.
 *
 * `harm` marks the lines for someone being hurt by somebody else. Until
 * December 2026 there were none: One minute and Sit with me both sent such a
 * person to Talk, and Talk had only lines about their mood. Checked 27
 * December 2026 through a search index of the operators' own pages, because
 * the sites could not be opened from where this was written:
 *   - India, Women Helpline 181: toll free, 24 hours, for women affected by
 *     violence (Ministry of Women and Child Development; pib.gov.in, PRID
 *     2296048 and 1910101).
 *   - India, Child Helpline 1098: toll free, 24x7, for a child or an adult
 *     worried about one (missionvatsalya.wcd.gov.in; pib.gov.in, PRID
 *     2148451 and 1942873).
 *   - India, Anti-Ragging Helpline 1800 180 5522: toll free, 24x7, run for
 *     the University Grants Commission (ugc.gov.in/page/Helpline.aspx and
 *     antiragging.in; checked 29 December 2026 the same way).
 *   - India, 14566: the National Helpline Against Atrocities on SCs/STs,
 *     since renamed SAMBAL. Toll free, day and night, in Hindi, English and
 *     the state's language (pib.gov.in, PRID 2317515 and 1780979; checked 29
 *     December 2026).
 *   - United States: 1-800-799-7233, or text START to 88788, free, 24/7
 *     (thehotline.org).
 *   - United Kingdom: 0808 2000 247, free, 24 hours (refuge.org.uk), and
 *     Childline 0800 1111, free, any time (childline.org.uk).
 *   - Canada has no single national line; canada.ca keeps the list by
 *     province, and Kids Help Phone writes about family abuse itself.
 *   - Australia: 1800 737 732, free, 24 hours (1800respect.org.au).
 *   - New Zealand: 0800 733 843, free, 24 hours (womensrefuge.org.nz).
 */

/**
 * The region assumed before anyone has told us where they are.
 *
 * This used to be `intl`, which meant the very first thing someone saw in
 * the Help dialog was a directory to go and search, and — if they'd got as
 * far as picking a country — a US 911. India is where this app is built and
 * where most of its users are, so India is the honest default: real numbers,
 * reachable immediately, on the first tap. Anyone elsewhere gets their own
 * region the moment they answer the "where are you based?" question, and
 * `intl` still exists for everyone the list doesn't name.
 */
export const DEFAULT_REGION: Region = "in";

/** Directories that work from anywhere — appended to every region. */
export const GLOBAL_LINKS: DirectoryLink[] = [
  {
    name: "Find a Helpline",
    url: "https://findahelpline.com",
    note: "Verified lines in 130+ countries, filtered by what you're going through.",
  },
  {
    name: "Befrienders Worldwide",
    url: "https://www.befrienders.org",
    note: "Emotional-support centres across ~30 countries, run by trained volunteers.",
  },
  {
    name: "IASP crisis centres",
    url: "https://www.iasp.info/crisis-centres-helplines/",
    note: "The International Association for Suicide Prevention's directory, by country.",
  },
  {
    name: "WHO mental health",
    url: "https://www.who.int/health-topics/mental-health",
    note: "Plain-language explainers on conditions, treatment and where care comes from.",
  },
];

export const HELPLINES: Record<Region, HelplineRegion> = {
  us: {
    label: "United States",
    lines: [
      {
        name: "988 Suicide & Crisis Lifeline",
        contact: "Call or text 988",
        tel: "988",
        sms: "988",
        url: "https://988lifeline.org",
        primary: true,
      },
      {
        name: "Crisis Text Line",
        contact: "Text HOME to 741741",
        sms: "741741",
        smsBody: "HOME",
        url: "https://www.crisistextline.org",
        primary: true,
      },
      {
        name: "Trevor Project",
        contact: "1-866-488-7386",
        tel: "+18664887386",
        url: "https://www.thetrevorproject.org/get-help/",
        who: "LGBTQ+ young people · or text START to 678678",
      },
      {
        name: "Veterans Crisis Line",
        contact: "988, then press 1",
        tel: "988",
        url: "https://www.veteranscrisisline.net",
        who: "Veterans, service members and their families",
      },
      {
        name: "SAMHSA National Helpline",
        contact: "1-800-662-4357",
        tel: "+18006624357",
        url: "https://www.samhsa.gov/find-help/helplines/national-helpline",
        who: "Free treatment referrals for mental health and substance use",
      },
      {
        name: "Domestic Violence Hotline",
        contact: "1-800-799-7233",
        tel: "+18007997233",
        url: "https://www.thehotline.org",
        who: "If a partner or family member is hurting you · or text START to 88788",
        harm: "any",
      },
      { name: "Emergency", contact: "911", tel: "911", primary: true },
    ],
    links: [
      {
        name: "NAMI HelpLine",
        url: "https://www.nami.org/help",
        note: "Information, referrals and peer support. Mon-Fri, 10am-10pm ET.",
      },
    ],
  },

  uk: {
    label: "United Kingdom",
    lines: [
      {
        name: "Samaritans",
        contact: "116 123",
        tel: "116123",
        url: "https://www.samaritans.org",
        primary: true,
      },
      {
        name: "Shout",
        contact: "Text SHOUT to 85258",
        sms: "85258",
        smsBody: "SHOUT",
        url: "https://giveusashout.org",
        primary: true,
      },
      {
        name: "NHS 111",
        contact: "111, option 2 for mental health",
        tel: "111",
        url: "https://111.nhs.uk",
        who: "Urgent NHS mental-health advice and local crisis teams",
      },
      {
        name: "Papyrus HOPELINE247",
        contact: "0800 068 4141",
        tel: "+448000684141",
        url: "https://www.papyrus-uk.org/papyrus-hopeline247/",
        who: "Under 35, or worried about someone who is · or text 88247",
      },
      {
        name: "CALM",
        contact: "0800 58 58 58",
        tel: "+448005858858",
        url: "https://www.thecalmzone.net",
        hours: "5pm-midnight, every day",
      },
      {
        name: "Mind Infoline",
        contact: "0300 102 1234",
        tel: "+443001021234",
        url: "https://www.mind.org.uk/information-support/helplines/",
        hours: "Mon-Fri, 9am-6pm",
        who: "Information rather than crisis support",
      },
      {
        name: "Domestic Abuse Helpline",
        contact: "0808 2000 247",
        tel: "+448082000247",
        url: "https://www.nationaldahelpline.org.uk",
        who: "For women, and anyone worried about one · run by Refuge",
        harm: "any",
      },
      {
        name: "Childline",
        contact: "0800 1111",
        tel: "08001111",
        url: "https://www.childline.org.uk",
        who: "Under 19, about anything at all",
        harm: "any",
        general: true,
      },
      { name: "Emergency", contact: "999", tel: "999", primary: true },
    ],
    links: [
      {
        name: "NHS: find a talking therapies service",
        url: "https://www.nhs.uk/service-search/mental-health/find-an-NHS-talking-therapies-service",
        note: "Self-refer for CBT and counselling in England without going through a GP.",
      },
      {
        name: "Student Space",
        url: "https://studentspace.org.uk",
        note: "Support built for university students, including what each uni offers.",
      },
    ],
  },

  ca: {
    label: "Canada",
    lines: [
      {
        name: "9-8-8 Suicide Crisis Helpline",
        contact: "Call or text 988",
        tel: "988",
        sms: "988",
        url: "https://988.ca",
        primary: true,
      },
      {
        name: "Kids Help Phone",
        contact: "1-800-668-6868",
        tel: "+18006686868",
        url: "https://kidshelpphone.ca",
        who: "Young people · or text CONNECT to 686868",
        primary: true,
        harm: "any",
        general: true,
      },
      {
        name: "Hope for Wellness Help Line",
        contact: "1-855-242-3310",
        tel: "+18552423310",
        url: "https://www.hopeforwellness.ca",
        who: "All Indigenous peoples across Canada · counselling in Cree, Ojibway and Inuktitut on request",
      },
      {
        name: "Family violence lines",
        contact: "Find your province",
        url: "https://www.canada.ca/en/public-health/services/health-promotion/stop-family-violence/services.html",
        who: "Every province and territory, listed by the Government of Canada",
        harm: "any",
      },
      { name: "Emergency", contact: "911", tel: "911", primary: true },
    ],
    links: [
      {
        name: "Wellness Together Canada",
        url: "https://www.wellnesstogether.ca",
        note: "Free counselling, courses and self-guided programmes funded federally.",
      },
    ],
  },

  au: {
    label: "Australia",
    lines: [
      {
        name: "Lifeline",
        contact: "13 11 14",
        tel: "131114",
        url: "https://www.lifeline.org.au",
        who: "Or text 0477 13 11 14",
        primary: true,
      },
      {
        name: "Beyond Blue",
        contact: "1300 22 4636",
        tel: "1300224636",
        url: "https://www.beyondblue.org.au/get-support",
        primary: true,
      },
      {
        name: "Kids Helpline",
        contact: "1800 55 1800",
        tel: "1800551800",
        url: "https://kidshelpline.com.au",
        who: "Ages 5-25",
        harm: "any",
        general: true,
      },
      {
        name: "13YARN",
        contact: "13 92 76",
        tel: "139276",
        url: "https://www.13yarn.org.au",
        who: "Aboriginal and Torres Strait Islander people, yarn with a Lifeline-trained mob",
      },
      {
        name: "1800RESPECT",
        contact: "1800 737 732",
        tel: "1800737732",
        url: "https://1800respect.org.au",
        who: "Domestic, family and sexual violence · or text 0458 737 732",
        harm: "any",
      },
      { name: "Emergency", contact: "000", tel: "000", primary: true },
    ],
    links: [
      {
        name: "Head to Health",
        url: "https://www.headtohealth.gov.au",
        note: "The federal front door to digital and in-person mental-health services.",
      },
      {
        name: "headspace",
        url: "https://headspace.org.au",
        note: "Free or low-cost support for 12-25 year olds, in person and online.",
      },
    ],
  },

  in: {
    label: "India",
    lines: [
      {
        name: "Tele-MANAS",
        contact: "14416 · 1800 891 4416",
        tel: "14416",
        url: "https://telemanas.mohfw.gov.in",
        hours: "Day and night",
        who: "Govt. of India · 20 languages",
        primary: true,
      },
      /* KIRAN (1800-599-0019) used to sit here as a primary line. The
         government merged it into Tele-MANAS in February 2024 and diverted
         its calls for three months before phasing it out, so a crisis
         screen listing it was offering a number that no longer answers.
         Vandrevala takes the second slot: free, 24/7, call or WhatsApp,
         checked against the foundation's own site.

         HOURS AND LANGUAGES, checked 27 December 2026. The operators' sites
         could not be opened from where this was written, so they were read
         through a search index of their own pages; open them once by hand
         before relying on a change here.
         - Tele-MANAS: free, 24x7, "available in 20 languages based on
           language opted by States" (Press Information Bureau, pib.gov.in,
           PRID 2243766, 23 March 2026).
         - Vandrevala: call or WhatsApp 9999 666 555, free, "at any hour of
           the day or night" (vandrevalafoundation.com/free).
         - AASRA: "24x7 Helpline: +91-22-27546669" (aasra.info).
         - iCALL: 9152987821, Monday to Saturday, 10am to 8pm
           (icallhelpline.org). */
      {
        name: "Vandrevala Foundation",
        contact: "9999 666 555",
        tel: "+919999666555",
        url: "https://www.vandrevalafoundation.com/free-counseling",
        hours: "Day and night",
        who: "Call or WhatsApp · 11 languages",
        primary: true,
      },
      {
        name: "AASRA",
        contact: "+91 22 2754 6669",
        tel: "+912227546669",
        url: "https://www.aasra.info",
        hours: "Day and night",
      },
      {
        name: "iCALL (TISS)",
        contact: "9152987821",
        tel: "+919152987821",
        url: "https://icallhelpline.org",
        hours: "Mon-Sat, 10am-8pm",
        who: "Counselling by phone, email and chat",
      },
      {
        name: "Women Helpline",
        contact: "181",
        tel: "181",
        url: "https://wcd.gov.in",
        hours: "Day and night",
        who: "For women: violence or harassment, at home or outside",
        harm: "any",
      },
      {
        name: "Child Helpline",
        contact: "1098",
        tel: "1098",
        url: "https://missionvatsalya.wcd.gov.in",
        hours: "Day and night",
        who: "Under 18, or worried about a child",
        harm: "any",
      },
      {
        name: "Anti-Ragging Helpline",
        contact: "1800 180 5522",
        tel: "18001805522",
        url: "https://www.antiragging.in",
        hours: "Day and night",
        who: "College students: ragging or bullying on campus",
        harm: "campus",
      },
      {
        name: "SC/ST Helpline",
        contact: "14566",
        tel: "14566",
        url: "https://nhapoa.gov.in",
        hours: "Day and night",
        who: "Caste abuse or violence · Hindi, English and your state's language",
        harm: "caste",
      },
      { name: "Emergency", contact: "112", tel: "112", primary: true },
    ],
    links: [
      {
        name: "The Live Love Laugh Foundation",
        url: "https://www.thelivelovelaughfoundation.org/find-help/helplines",
        note: "A state-by-state helpline directory, kept current.",
      },
      {
        name: "NIMHANS",
        url: "https://nimhans.ac.in",
        note: "India's national mental-health institute: services and public resources.",
      },
    ],
  },

  nz: {
    label: "New Zealand",
    lines: [
      {
        name: "Need to Talk?",
        contact: "Call or text 1737",
        tel: "1737",
        sms: "1737",
        url: "https://1737.org.nz",
        primary: true,
      },
      {
        name: "Lifeline Aotearoa",
        contact: "0800 543 354",
        tel: "0800543354",
        url: "https://www.lifeline.org.nz",
        who: "Or text HELP to 4357",
        primary: true,
      },
      {
        name: "Youthline",
        contact: "0800 376 633",
        tel: "0800376633",
        url: "https://www.youthline.co.nz",
        /* The phone line is listed as 24/7. Text 234 is listed both as
           "anytime" and as 8am to midnight (UNHCR New Zealand, checked 27 Dec
           2026), so the shorter hours are the ones printed. */
        who: "Ages 12-24 · or text 234, 8am-midnight",
      },
      {
        name: "Women's Refuge",
        contact: "0800 733 843",
        tel: "0800733843",
        url: "https://womensrefuge.org.nz",
        who: "Women and children facing violence at home",
        harm: "any",
      },
      { name: "Emergency", contact: "111", tel: "111", primary: true },
    ],
    links: [
      {
        name: "Mental Health Foundation of NZ",
        url: "https://mentalhealth.org.nz/helplines",
        note: "The full national helpline list, including kaupapa Māori services.",
      },
    ],
  },

  intl: {
    label: "International",
    lines: [
      {
        name: "Find a Helpline",
        contact: "findahelpline.com",
        url: "https://findahelpline.com",
        who: "Verified lines in 130+ countries",
        primary: true,
      },
      {
        name: "Befrienders Worldwide",
        contact: "befrienders.org",
        url: "https://www.befrienders.org",
        primary: true,
      },
      {
        name: "IASP crisis centres",
        contact: "iasp.info",
        url: "https://www.iasp.info/crisis-centres-helplines/",
      },
      { name: "Emergency", contact: "Your local number", primary: true },
    ],
    links: [],
  },
};

/** The short list a crisis surface shows — never the whole directory. */
export function crisisLines(region: HelplineRegion) {
  const primary = region.lines.filter((l) => l.primary);
  return primary.length ? primary : region.lines.slice(0, 3);
}

const isEmergency = (l: { name: string }) => l.name === "Emergency";

/**
 * The lines for someone who says another person is hurting them, and the
 * emergency number after them. A line for ragging or caste abuse comes first
 * when that is what was said, and stays off the card when it was not: a card
 * under a reply is a crisis surface, and three rows is what fits a small
 * phone. Where a region has none, its crisis lines: `exact` says which it
 * was, so the words above the list can be true.
 */
export function harmLines(region: HelplineRegion, about: HarmKind = "any") {
  const harm = [...(about === "any" ? [] : region.lines.filter((l) => l.harm === about)), ...region.lines.filter((l) => l.harm === "any")];
  return harm.length ? { exact: true, lines: [...harm, ...region.lines.filter(isEmergency)] } : { exact: false, lines: crisisLines(region) };
}

/** The crisis lines without the emergency number, for a person who wants to
    talk and is not in danger. The strip above has that number anyway. */
export function talkLines(region: HelplineRegion) {
  return crisisLines(region).filter((l) => !isEmergency(l));
}

/** For panic, or a chest that hurts. Nobody can tell the two apart from a
    sentence, so the emergency number comes first here and nowhere else. */
export function bodyLines(region: HelplineRegion) {
  return [...region.lines.filter(isEmergency), ...talkLines(region)];
}

/** A region's whole list, in the two parts it is shown in: the lines for a
    heavy mind and the emergency number, then the lines for being hurt. */
export function lineGroups(region: HelplineRegion) {
  return { open: region.lines.filter((l) => !l.harm || l.general), hurt: region.lines.filter((l) => l.harm) };
}

/** The lines for a plain statement of wanting to die or not feeling safe.
    When the person has also said that somebody is hurting them, the lines for
    that stand between the crisis lines and the emergency number. */
export function nowLines(region: HelplineRegion, harmed: HarmKind | null) {
  if (!harmed) return crisisLines(region);
  const harm = harmLines(region, harmed);
  if (!harm.exact) return crisisLines(region);
  const first = talkLines(region);
  return [...first, ...harm.lines.filter((l) => !first.includes(l))];
}

/** Whether a list has a number to press. Outside the countries listed here
    it is two directories to look in, and the words above it have to say so. */
export function hasNumbers(lines: { tel?: string; sms?: string }[]) {
  return lines.some((l) => l.tel || l.sms);
}

/** A phone number is one word: it may start a new line and never breaks. */
export const oneWord = (contact: string) => contact.replace(/(\d) (?=\d)/g, "$1\u00a0");

/** The best single href for an entry: dial it, text it, or open its site. */
export function helplineHref(h: {
  tel?: string;
  sms?: string;
  smsBody?: string;
  url?: string;
}): string | undefined {
  if (h.tel) return `tel:${h.tel}`;
  // `?&body=` is the cross-platform spelling: iOS wants `&`, Android wants `?`.
  if (h.sms) return h.smsBody ? `sms:${h.sms}?&body=${encodeURIComponent(h.smsBody)}` : `sms:${h.sms}`;
  return h.url;
}
