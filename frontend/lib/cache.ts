// The last answer of each API call, kept in memory while the app is open.
//
// Why: every tab used to start from "loading..." again, even one you left 2 seconds ago. Now a page
// shows what it knew right away, and useLoad() still asks the server for the newest version behind it.
//
// After a change (save an event, add a site) lib/api.ts forgets the answers that are now out of date.
// Memory only (not localStorage): closing the tab forgets everything, so nothing personal stays on a
// shared computer. Signing out, switching user and entering or leaving the demo empty it too.

const answers = new Map<string, unknown>();

export const recall = (name: string): unknown => answers.get(name);
export const remember = (name: string, answer: unknown) => { answers.set(name, answer); };
export const forget = (...names: string[]) => names.forEach((name) => answers.delete(name));

// Goes up by one each time the user changes. An answer that was asked for before the change and
// arrives after it belongs to someone else, so useLoad() throws it away.
let visitor = 0;
export const currentVisitor = () => visitor;
export const forgetAll = () => { answers.clear(); visitor += 1; };
