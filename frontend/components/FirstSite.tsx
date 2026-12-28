"use client";
// Home when Scout has no website to read yet. Without a site there are no events at all, so instead
// of an empty list and a long form, offer the university's news page in one tap.
// Still the user's choice: Scout never starts watching a site by itself.

import Link from "next/link";
import { useState } from "react";
import { ScoutLogo } from "@/components/art";
import { api } from "@/lib/api";
import { tr } from "@/lib/lang";

// "news-detail" is the word every post link on this page has in common.
const MFU_NEWS = { url: "https://mfu.ac.th/news/news-seminar.html", pattern: "news-detail" };

export default function FirstSite({ onAdded, onError }: { onAdded: () => void; onError: (message: string) => void }) {
  const [busy, setBusy] = useState(false);

  const add = async () => {
    setBusy(true);
    try {
      await api.addWatched(MFU_NEWS.url, MFU_NEWS.pattern);
      onAdded();
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-wrap items-center gap-3.5 rounded-[18px] bg-card p-4">
      <ScoutLogo face="smile" className="h-14 w-[52px]" />
      <div className="min-w-0 flex-1 basis-52">
        <b className="block">{tr("ให้ Scout เริ่มอ่านเว็บไหนดี?", "Which site should Scout read first?")}</b>
        <span className="text-[13px] text-muted">{tr("ยังไม่มีเว็บที่ติดตาม เลยยังไม่มี event ให้ดู", "Scout has no site to read, so there are no events yet")}</span>
      </div>
      <div className="flex w-full gap-2 sm:w-auto">
        <button type="button" onClick={add} disabled={busy}
          className="h-[46px] flex-1 rounded-[14px] bg-primary px-4 text-sm font-semibold text-white transition-transform active:scale-[0.96] disabled:opacity-50">
          {tr("+ ข่าวสัมมนา มฟล.", "+ MFU seminar news")}
        </button>
        <Link href="/settings#sites" className="flex h-[46px] items-center rounded-[14px] bg-inner px-4 text-sm font-semibold">{tr("เว็บอื่น", "Another site")}</Link>
      </div>
    </section>
  );
}
