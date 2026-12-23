"use client";
// Profile: one tap from the avatar on Home. Shows what Scout knows about you (the facts it
// uses to check if you can join an event), one button to edit it, and shortcuts to the
// settings people look for most. Logic lives in lib/profileView.ts.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ScoutLogo } from "@/components/art";
import { Avatar, useGoogleName } from "@/components/Avatar";
import { Card, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { completeness, profileRows } from "@/lib/profileView";
import type { UserProfile } from "@/lib/types";
import { tr } from "@/lib/lang";

const menu = () => [
  { href: "/settings#line", label: tr("แจ้งเตือนทาง LINE", "LINE messages"), hint: tr("สรุปตอนเช้า + เตือนก่อนปิดรับ", "Morning summary + deadline reminders") },
  { href: "/settings#sites", label: tr("เว็บที่ให้ Scout ติดตาม", "Sites Scout watches"), hint: tr("เพิ่มหรือลบเว็บ", "Add or remove sites") },
  { href: "/privacy", label: tr("ความเป็นส่วนตัว", "Privacy"), hint: tr("Scout เก็บอะไรบ้าง", "What Scout stores") },
  { href: "/settings", label: tr("Settings ทั้งหมด", "All settings"), hint: tr("บัญชี, ออกจากระบบ, ลบข้อมูล", "Account, sign out, delete data") },
];

export default function Profile() {
  const router = useRouter();
  const [p, setP] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const google = useGoogleName();
  const name = google.name ?? tr("นักศึกษา", "Example student");

  useEffect(() => {
    api.profile().then(setP).catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));
  const score = p ? completeness(p) : 0;

  return (
    <div className="flex flex-col gap-3 px-[18px] pb-8">
      <div className="-mx-[18px] flex items-center justify-between px-[18px] pb-2 pt-5">
        <button type="button" onClick={back} aria-label={tr("กลับ", "Back")} className="flex h-11 w-11 items-center justify-center rounded-full bg-card">
          <svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
        </button>
        <h1 className="text-xl font-semibold">{tr("โปรไฟล์", "Profile")}</h1>
        <span className="w-11" />
      </div>
      {error && <ErrorBox message={error} />}

      {/* Who you are + how complete the profile is */}
      <Card className="anim-rise flex items-center gap-4">
        <Avatar name={name} src={google.avatar} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <strong className="truncate text-lg font-semibold">{name}</strong>
          <span className="truncate text-sm text-muted">{p?.university ?? tr("ยังไม่ได้ใส่มหาวิทยาลัย", "No university yet")}</span>
          <span className="mt-1 h-1.5 overflow-hidden rounded-full bg-inner" aria-hidden="true">
            <span className="block h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${score}%` }} />
          </span>
          <span className="text-xs text-muted">{tr("โปรไฟล์ครบ", "Profile complete:")} {score}%</span>
        </div>
      </Card>

      {/* What Scout uses to check eligibility */}
      {p && (
        <Card className="anim-rise flex flex-col gap-3" >
          <div className="flex items-center gap-2.5">
            <ScoutLogo face="smile" className="h-8 w-8" />
            <p className="flex-1 text-sm text-muted">{tr("ข้อมูลที่ Scout ใช้เช็กว่าคุณสมัครงานไหนได้", "What Scout uses to check which events you can join")}</p>
          </div>
          <dl className="grid grid-cols-2 gap-2">
            {profileRows(p).map((r) => (
              <div key={r.label} className="rounded-xl bg-inner px-3 py-2">
                <dt className="text-xs text-muted">{r.label}</dt>
                <dd className={`truncate text-sm font-semibold ${r.value ? "" : "text-dim"}`}>{r.value ?? tr("ยังไม่ได้ใส่", "Not filled in")}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-1.5">
            {p.interests.length
              ? p.interests.map((t) => <span key={t} className="rounded-full bg-[rgb(91_132_255/15%)] px-3 py-1 text-xs font-semibold text-link">{t}</span>)
              : <span className="text-xs text-dim">{tr("ยังไม่ได้เลือกความสนใจ", "No interests chosen yet")}</span>}
          </div>
          {score < 100 && <p className="text-xs text-muted">{tr("ช่องที่ยังว่าง Scout จะขึ้นว่า “ไม่แน่ใจ” แทนการตัดงานทิ้ง", "For empty fields, Scout says “not sure” instead of hiding the event")}</p>}
          <Link href="/onboarding?from=profile"
            className="flex h-12 items-center justify-center rounded-[14px] bg-primary font-semibold text-white transition-transform active:scale-[0.97]">
            {tr("แก้ไขโปรไฟล์", "Edit profile")}
          </Link>
        </Card>
      )}

      {/* Shortcuts */}
      <Card className="anim-rise flex flex-col p-0">
        {menu().map((m, i) => (
          <Link key={m.href} href={m.href}
            className={`flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-inner ${i ? "border-t border-line" : ""}`}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[15px] font-semibold">{m.label}</span>
              <span className="truncate text-xs text-muted">{m.hint}</span>
            </span>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </Link>
        ))}
      </Card>
    </div>
  );
}
