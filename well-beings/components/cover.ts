/**
 * The room behind an open screen, out of reach until it closes.
 *
 * `aria-modal` asks a screen reader to stay inside a dialog, and a Tab trap
 * keeps the keyboard there; neither stops a tile behind the minute from
 * being found by touch exploration, or counted by axe as a target half
 * hidden under a button. `inert` does. It covers the room and the tab bar
 * only: the crisis strip and the header's "Help now" stay live, always.
 *
 * Called from the dialog's own effect, after it has noted what had focus:
 * the browser takes focus away from anything inside an inert element, so
 * making the room inert first lost the tile that focus has to go back to.
 * Counted, because the urgent screen can open over a minute.
 */
let covers = 0;

const room = () => [document.getElementById("main"), document.querySelector<HTMLElement>(".tabbar")].filter((el): el is HTMLElement => !!el);

export function coverRoom(over: HTMLElement | null): () => void {
  /* A dialog drawn inside the room itself (the daily plan's tour) must not
     make itself inert. */
  if (!over || room().some((el) => el.contains(over))) return () => {};
  covers += 1;
  for (const el of room()) el.setAttribute("inert", "");
  let open = true;
  return () => {
    if (!open) return;
    open = false;
    covers -= 1;
    if (covers === 0) for (const el of room()) el.removeAttribute("inert");
  };
}
