// What the Settings page shows, as plain data (no React), so a redesign can reuse it.

/** Split a watched URL into a short bold name and a grey rest, e.g.
 * "https://mfu.ac.th/news/news-seminar.html" -> { host: "mfu.ac.th", path: "/news/news-seminar.html" }.
 * A full URL is hard to read on a phone; the site name is what people recognise. */
export function siteParts(url: string): { host: string; path: string; letter: string } {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    const path = u.pathname === "/" ? "" : u.pathname + u.search;
    return { host, path, letter: host.charAt(0).toUpperCase() };
  } catch {
    // Not a valid URL (shouldn't happen, the backend checks): show it as it is.
    return { host: url, path: "", letter: url.charAt(0).toUpperCase() || "?" };
  }
}
