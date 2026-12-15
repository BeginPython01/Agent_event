// The old "all events" page. Home now has search + tabs over the same list,
// so this address just sends old links and bookmarks there.
import { redirect } from "next/navigation";

export default function Discover() {
  redirect("/");
}
