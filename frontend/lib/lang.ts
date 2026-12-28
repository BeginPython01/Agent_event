// Two languages, one helper: the real app speaks Thai, the demo speaks English.
//
// Why: /demo is what judges and people outside Thailand open first, while the real users are
// Thai students. tr("ไทย", "English") keeps both texts side by side, so a screen can never have
// one language updated and the other forgotten. No translation library: two languages and one
// switch don't need one.
//
// Call tr() while rendering (inside a component or function), never in a top-level constant:
// a constant is read once when the file loads, before we know if this is the demo.

import { isDemo } from "./demo";

// The server can't see sessionStorage, so it always renders Thai. The first render in the browser
// must match the server's HTML, so English only starts after AppShell says the page is ready.
let ready = false;

export function markLangReady() {
  ready = true;
}

export function isEnglish(): boolean {
  return ready && isDemo();
}

export function tr<T>(th: T, en: T): T {
  return isEnglish() ? en : th;
}

/** For Intl date and number formats. */
export function locale(): string {
  return tr("th-TH", "en-GB");
}
