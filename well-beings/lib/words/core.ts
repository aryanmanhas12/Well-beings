import type { Lang } from "../i18n";

/**
 * One screen's words, in the languages Arun speaks.
 *
 * WHY THESE ARE TABLES, AND NOT ONE BIG FILE (December 2026)
 *
 * Until now only Home, the minute and the five cards were written in
 * Hinglish. Someone who chose it met English on the safety plan, on the
 * urgent screen and on the page of people to call, which are the three
 * places where a person has the least to spare for a second language. Now
 * each room has a table here, and a room loads only its own: the words of
 * Watch and Hope arrive with Watch and Hope.
 *
 * English and Hinglish are always complete; the type checker names a line
 * that is missing. Hindi in Devanagari is complete for everything a person
 * reaches for in trouble (the strip, the urgent screen, Help, the safety
 * plan, Talk) and borrows the Hinglish line where it has none of its own,
 * which is how the minute has always worked.
 *
 * The rules every line keeps are in scripts/test-words.mjs. The one that is
 * easiest to break: Hindi verbs carry gender, and the page cannot know the
 * reader's. "Aap kar sakte hain" is said to a man. Say "ho sakta hai", or
 * use the request form (karo, करें).
 */
export interface Words<T extends object> {
  en: T;
  hinglish: T;
  hi?: Partial<T>;
}

const merged = new WeakMap<object, object>();

/** A table in the language the person picked. The same object every time, so
    it is safe in a dependency list. */
export function inLang<T extends object>(table: Words<T>, lang: Lang): T {
  if (lang === "en") return table.en;
  if (lang === "hinglish" || !table.hi) return table.hinglish;
  let m = merged.get(table) as T | undefined;
  if (!m) {
    m = { ...table.hinglish, ...table.hi };
    merged.set(table, m);
  }
  return m;
}
