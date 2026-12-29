"use client";

import { useLayoutEffect, useState } from "react";
import { boxOf } from "@/lib/zoom";

/**
 * How far down a full screen starts, so that the crisis strip stays above it.
 *
 * The minute, the reel, the game and "Sit with me" all cover the page, and
 * all of them leave the strip in sight: it holds the numbers, and they are
 * the last thing that should be covered in a place where somebody might have
 * just written that they want to die. ("Sit with me" did cover it, until
 * December 2026.)
 *
 * Measured and not assumed: the strip grows with a notch, a second line of
 * text and the text size. In the page's own pixels, because it goes into a
 * style: with larger text a band of the page used to show between the strip
 * and the screen under it. Before the first paint, so that nothing jumps.
 */
export function useBelowStrip(): number {
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const strip = document.querySelector(".crisis-strip");
      setTop(strip ? boxOf(strip).bottom : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return top;
}
