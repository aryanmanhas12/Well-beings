/**
 * Hand the offline worker what this page loaded without it.
 *
 * The worker keeps whatever passes through it, and on a first visit almost
 * nothing does: the page and all its parts have arrived before the worker is
 * running. So a phone that had opened Arun once, on wifi, and opened it again
 * on a train, found Home, the safety plan and the numbers, and "not here" on
 * Watch (where the breathing is), Hope (where the hope box is), the wellbeing
 * check, "Sit with me" and the game (measured December 2026, after a visit of
 * eight seconds). The same happened after every release, because a new worker
 * starts with an empty store and takes over halfway through a visit.
 *
 * Names only. The files come out of the browser's own cache, where they
 * landed a moment ago, so nothing is downloaded twice.
 */
export function keepOffline(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator) || !window.isSecureContext) return;
  /* `ready` waits for a worker, and if none ever comes, nothing happens. */
  void navigator.serviceWorker.ready
    .then((reg) => {
      const keep = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((name) => /\/(_next\/static|sounds)\//.test(name));
      if (keep.length) reg.active?.postMessage({ keep });
    })
    .catch(() => {});
}
