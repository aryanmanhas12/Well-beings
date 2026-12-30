import { useEffect, useRef } from "react";
import { trail } from "@/lib/trail";

/**
 * While `open`, Back runs `undo` instead of leaving (lib/trail.ts).
 *
 * For anything that covers the room, and for a step inside one that has its
 * own way back on screen: the second question of the check-in, the moves
 * before "when?" in One minute. `undo` is that same way back, never another
 * one, so the button in the phone and the button on the screen agree.
 *
 * Not for every small step: the cards of the reel and the questions of the
 * wellbeing check have a "back" of their own, and Back leaves both at once.
 * Five or twenty presses to get out of something is how a page traps people.
 *
 * `instead` is for a screen that takes the room's place, so that how far it
 * is scrolled is not taken for the room's.
 */
export function useBackStep(open: boolean, undo: () => void, instead = false) {
  const latest = useRef(undo);
  useEffect(() => {
    latest.current = undo;
  });
  useEffect(() => (open ? trail.open(() => latest.current(), instead) : undefined), [open, instead]);
}
