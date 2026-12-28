// Scout's LINE Official Account links, as plain data (no React).

/** Public "add friend" link of Scout's LINE account. Not a secret: it's printed on posters too.
 * Used when the server doesn't send its own link (LINE_ADD_FRIEND_URL / LINE_BOT_BASIC_ID unset)
 * and in /demo, so the button always works. NEXT_PUBLIC_ lets another deploy use its own account. */
export const SCOUT_LINE_ADD_FRIEND = process.env.NEXT_PUBLIC_LINE_ADD_FRIEND_URL || "https://lin.ee/6nQKUuF";

/** The link the "add friend" button opens: the server's if it has one, else the public one. */
export function addFriendUrl(fromServer: string | null | undefined): string {
  return fromServer || SCOUT_LINE_ADD_FRIEND;
}
