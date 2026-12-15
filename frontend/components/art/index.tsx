// React wrappers for the pictures in svg.ts.
// Each one is a <span> that fills its box: the parent decides the size with a class.

import { ART, logoSvg, mascotSvg, type ArtKey, type Face } from "./svg";

export type { ArtKey, Face };

/** An event's illustration (one per category, plus "scam"). Purely decoration. */
export function EventArt({ art, className = "" }: { art: ArtKey; className?: string }) {
  return <span aria-hidden="true" className={`block overflow-hidden ${className}`} dangerouslySetInnerHTML={{ __html: ART[art]() }} />;
}

/** Scout's head only (the logo). `face` = mood: grin, smile, unsure, alarm. */
export function ScoutLogo({ face = "smile", className = "" }: { face?: Face; className?: string }) {
  return <span aria-hidden="true" className={`block shrink-0 ${className}`} dangerouslySetInnerHTML={{ __html: logoSvg(face) }} />;
}

/**
 * Scout with arms and legs. Add the class "walking" to move the legs, "waving" to wave.
 * Those classes are animated in globals.css.
 */
export function ScoutMascot({ face = "smile", className = "" }: { face?: Face; className?: string }) {
  return <span aria-hidden="true" className={`block shrink-0 ${className}`} dangerouslySetInnerHTML={{ __html: mascotSvg(face) }} />;
}
