"use client";

// An event's picture: the real photo from the event's own page (og:image) when there is one,
// otherwise the drawn picture for its category. Also falls back to the drawing when the photo
// fails to load (moved, deleted, or the site blocks it), so a card is never an empty box.

import { useState } from "react";
import { artFor, photoFor } from "@/lib/eventView";
import type { EventOut } from "@/lib/types";
import { EventArt } from "./index";

/** `live` = let the drawing move. Only for one big picture on a page, see EventArt. */
export function EventPicture({ item, live = false, className = "" }: { item: EventOut; live?: boolean; className?: string }) {
  const photo = photoFor(item);
  const [broken, setBroken] = useState(false);

  if (!photo || broken) return <EventArt art={artFor(item)} live={live} className={className} />;
  return (
    <span aria-hidden="true" className={`block overflow-hidden bg-inner ${className}`}>
      {/* A plain <img>, not next/image: pictures come from any university site, and
          next/image would need every domain listed in next.config. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
        draggable={false} onError={() => setBroken(true)} className="h-full w-full object-cover" />
    </span>
  );
}
