/**
 * Whether the listener may use AI: the one thing it keeps on the phone.
 *
 * On its own because "Delete everything" (lib/storage.ts) needs the key on
 * the first screen, and the listener itself (its patterns, and its replies
 * in three languages) is a separate file that arrives later.
 */
export const LISTENER_ENDPOINT = process.env.NEXT_PUBLIC_LISTENER_ENDPOINT ?? "";
export const AI_AVAILABLE = LISTENER_ENDPOINT.startsWith("https://");

export const LISTENER_KEY = "arun-listener-v1";

export function loadAiPreference(): boolean {
  if (!AI_AVAILABLE || typeof window === "undefined") return false;
  try {
    return JSON.parse(window.localStorage.getItem(LISTENER_KEY) || "{}").ai === true;
  } catch {
    return false;
  }
}

export function saveAiPreference(on: boolean) {
  try {
    window.localStorage.setItem(LISTENER_KEY, JSON.stringify({ ai: on, decidedAt: new Date().toISOString() }));
  } catch {
    // Not remembered; the choice still applies to this visit.
  }
}
