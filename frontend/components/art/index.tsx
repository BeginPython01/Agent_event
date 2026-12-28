// React wrappers for the pictures in svg.ts.
// Each one is a <span> that fills its box: the parent decides the size with a class.

import { ART, logoSvg, mascotSvg, type ArtKey, type Face } from "./svg";

export type { ArtKey, Face };

// Why every picture is kept here after the first time: React 19 writes the SVG into the page again
// whenever it gets a NEW { __html } object, even when the text is the same. Making a new object on
// each render meant that typing one letter in the chat redrew every picture on the page (and
// restarted its animation). Handing React the same object each time means "nothing changed".
const made = new Map<string, { __html: string }>();

function once(name: string, draw: () => string): { __html: string } {
  let html = made.get(name);
  if (!html) {
    html = { __html: draw() };
    made.set(name, html);
  }
  return html;
}

/**
 * An event's illustration (one per category, plus "scam"). Purely decoration.
 * It only moves when `live` is set: use that for ONE big picture (event page, swipe card).
 * A list of small pictures stays still, because twenty of them moving at once keeps a phone busy
 * the whole time the page is open.
 */
export function EventArt({ art, live = false, className = "" }: { art: ArtKey; live?: boolean; className?: string }) {
  return <span aria-hidden="true" className={`block overflow-hidden ${live ? "" : "still"} ${className}`} dangerouslySetInnerHTML={once(`art-${art}`, ART[art])} />;
}

/** Scout's head only (the logo). `face` = mood: grin, smile, unsure, alarm. */
export function ScoutLogo({ face = "smile", className = "" }: { face?: Face; className?: string }) {
  return <span aria-hidden="true" className={`block shrink-0 ${className}`} dangerouslySetInnerHTML={once(`logo-${face}`, () => logoSvg(face))} />;
}

/** Scout with arms and legs. Add the class "waving" to wave (globals.css). Walking: ScoutWalker.tsx. */
export function ScoutMascot({ face = "smile", className = "" }: { face?: Face; className?: string }) {
  return <span aria-hidden="true" className={`block shrink-0 ${className}`} dangerouslySetInnerHTML={once(`mascot-${face}`, () => mascotSvg(face))} />;
}
