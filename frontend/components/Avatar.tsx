"use client";
// The user's round picture: Google photo when logged in with Google, otherwise the first
// letter of the name on a blue circle. Used on Home (top right, opens Profile) and on Profile.

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

/** Name + picture from the Google login, only shown here, never sent to our backend. */
export function useGoogleName() {
  const [who, setWho] = useState<{ name: string | null; avatar: string | null }>({ name: null, avatar: null });
  useEffect(() => {
    supabase?.auth.getUser().then(({ data }) => {
      const meta = data.user?.user_metadata ?? {};
      setWho({ name: meta.full_name ?? meta.name ?? null, avatar: meta.avatar_url ?? null });
    });
  }, []);
  return who;
}


/** Google picture when there is one, otherwise the first letter of the name (or a person
 * shape when there is no name) on a blue circle. */
export function Avatar({ name, src, size = 64 }: { name: string | null; src: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  const box = { width: size, height: size };
  if (src && !broken) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" style={box} referrerPolicy="no-referrer" onError={() => setBroken(true)} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <span aria-hidden="true" style={{ ...box, fontSize: size * 0.42 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-white">
      {name ? name.trim().charAt(0).toUpperCase() : (
        <svg viewBox="0 0 24 24" width="55%" height="55%" fill="currentColor"><circle cx="12" cy="8" r="4.5" /><path d="M3.5 21c.8-4.6 4.2-7 8.5-7s7.7 2.4 8.5 7Z" /></svg>
      )}
    </span>
  );
}
