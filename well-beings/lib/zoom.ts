/**
 * Two kinds of pixel.
 *
 * "Text size" in Settings is a zoom on the whole page (globals.css says why
 * it is not a font size). A finger, the scroll position and the window are
 * measured in the screen's pixels. A style is written in the page's own,
 * and at the largest size one of those covers 1.35 of the screen's. A
 * measurement put straight into a style lands 1.35 times too far.
 *
 * Until December 2026 several did. The light round a card on Home was laid
 * out past the right edge of the screen, which made the page 457px wide on
 * a 360px phone, and the numbers in "Help now" ran off the side with it.
 *
 * So what is measured goes through here on its way into a style. For CSS
 * the same job is done by --vw, --vh, --dvh and --px in globals.css.
 */

/** How many of the screen's pixels one of the page's covers: 1, 1.15 or 1.35. */
export function pageZoom(): number {
  /* Firefox had no zoom before 126: there the setting changes nothing, and
     nothing has to be put right. */
  if (typeof CSS === "undefined" || !CSS.supports("zoom", "2")) return 1;
  const z = parseFloat(document.documentElement.style.getPropertyValue("--scale"));
  return z > 0 ? z : 1;
}

/* Browsers do not agree on which kind getBoundingClientRect answers in. The
   standard, and Chrome since 128, gives the screen's. Safari gave the page's
   own for years (WebKit bug 77998). Rather than guess from a version, the
   page's body is measured both ways, once. */
let inScreenPixels: boolean | undefined;

/** Where something is and how big, in the page's own pixels. */
export function boxOf(el: Element) {
  const r = el.getBoundingClientRect();
  const z = pageZoom();
  if (z !== 1 && inScreenPixels === undefined) {
    const { body } = document;
    inScreenPixels = body.getBoundingClientRect().width / body.offsetWidth > (1 + z) / 2;
  }
  const k = z !== 1 && inScreenPixels ? z : 1;
  return { left: r.left / k, top: r.top / k, right: r.right / k, bottom: r.bottom / k, width: r.width / k, height: r.height / k };
}
