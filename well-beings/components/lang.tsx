"use client";

import { createContext, useContext } from "react";
import type { Lang } from "@/lib/i18n";
import { inLang, type Words } from "@/lib/words/core";

/**
 * The language of the app, for any part of it.
 *
 * WellbeingsApp provides it from Settings. The guides, About and the other
 * written pages have no provider and are English, so the default is English.
 */
const LangContext = createContext<Lang>("en");

export const LangProvider = LangContext.Provider;

export function useLang(): Lang {
  return useContext(LangContext);
}

/** A table's lines, in the language of the app. */
export function useWords<T extends object>(table: Words<T>): T {
  return inLang(table, useContext(LangContext));
}

/**
 * For a part that is in English whatever the setting: the daily plan, the
 * wellbeing check, the summary for a doctor, a video's own title. A screen
 * reader set to Hindi reads English words as Hindi ones unless it is told.
 */
export function useEnglishTag(): "en" | undefined {
  return useContext(LangContext) === "en" ? undefined : "en";
}
