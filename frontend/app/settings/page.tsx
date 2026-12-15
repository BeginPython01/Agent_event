"use client";
// Settings ("Clean" design, opened from the gear on Scout's page): account, profile, LINE,
// websites Scout watches, privacy, and "delete my data" (PDPA) behind a confirm sheet.

import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmSheet } from "@/components/Feedback";
import LineCard from "@/components/LineCard";
import { Button, Card, ErrorBox } from "@/components/ui";
import { useRouter } from "next/navigation";
import { api, getUserId, setUserId } from "@/lib/api";
import { exitDemo, isDemo } from "@/lib/demo";
import { supabase } from "@/lib/supabase";
import type { WatchedUrl } from "@/lib/types";

export default function Settings() {
  const router = useRouter();
  const [userId, setUser] = useState<string | null>(null);
  const [typedId, setTypedId] = useState("");
  const [watched, setWatched] = useState<WatchedUrl[]>([]);
  const [url, setUrl] = useState("");
  const [pattern, setPattern] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [askDelete, setAskDelete] = useState(false);

  const refresh = async () => {
    try {
      setWatched(await api.watched());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => {
    setDemo(isDemo());
    if (supabase || isDemo()) {
      // Google login (or demo mode): ask the backend which Scout user this login is.
      api.me()
        .then(({ id }) => { setUser(String(id)); refresh(); })
        .catch(() => router.replace("/login"));
      return;
    }
    const id = getUserId();
    setUser(id);
    if (id) refresh();
  }, [router]);

  const signOut = async () => {
    exitDemo();
    await supabase?.auth.signOut();
    setUserId(null);
    router.replace("/login");
  };

  const login = (id: string) => {
    setUserId(id);
    setUser(id);
    refresh();
  };

  const createUser = async () => {
    try {
      const { id } = await api.createUser();
      login(String(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault(); // stop the browser from reloading the page on submit
    try {
      await api.addWatched(url, pattern || null);
      setUrl("");
      setPattern("");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const deleteMe = async () => {
    try {
      await api.deleteMe();
      await signOut();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const input = "min-h-[44px] w-full rounded-xl bg-inner px-3 text-base outline-none focus:ring-2 focus:ring-primary";
  const back = () => (window.history.length > 1 ? router.back() : router.push("/scout"));

  return (
    <div className="flex flex-col gap-3 px-[18px] pb-8">
      <div className="-mx-[18px] flex items-center justify-between px-[18px] pb-2 pt-5">
        <button type="button" onClick={back} aria-label="ปิด" className="flex h-11 w-11 items-center justify-center rounded-full bg-card">
          <svg viewBox="0 0 16 16" width="18" height="18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
        <h1 className="text-xl font-semibold">Settings</h1>
        <span className="w-11" />
      </div>
      {error && <ErrorBox message={error} />}

      {demo ? (
        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-bold">บัญชี (โหมดตัวอย่าง)</h2>
          <p className="text-sm text-muted">ตอนนี้ดูข้อมูลตัวอย่างอยู่ ยังไม่ได้ login</p>
          <div><Button onClick={signOut}>ออกจากโหมดตัวอย่าง แล้ว login จริง</Button></div>
        </Card>
      ) : supabase ? (
        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-bold">บัญชี</h2>
          <p className="text-sm">
            เข้าสู่ระบบด้วย Google แล้ว {userId && <span className="text-muted">(Scout user #{userId} ใช้กับคำสั่ง email_run)</span>}
          </p>
          <div><Button variant="ghost" onClick={signOut}>ออกจากระบบ</Button></div>
        </Card>
      ) : (
      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-bold">บัญชี (โหมดทดลอง)</h2>
        {userId ? (
          <p className="text-sm">เข้าสู่ระบบเป็น user <strong>#{userId}</strong></p>
        ) : (
          <p className="text-sm text-muted">ยังไม่ได้เข้าสู่ระบบ Google login จะมาแทนส่วนนี้</p>
        )}
        <div className="flex flex-wrap items-end gap-2">
          <Button onClick={createUser}>สร้างบัญชีใหม่</Button>
          <label className="flex flex-col gap-1 text-xs text-muted">
            หรือใส่ user id ที่มีอยู่
            <input value={typedId} onChange={(e) => setTypedId(e.target.value)} inputMode="numeric" className={`${input} w-28`} />
          </label>
          <Button variant="ghost" disabled={!typedId} onClick={() => login(typedId)}>ใช้ id นี้</Button>
        </div>
      </Card>
      )}

      {userId && (
        <>
          <Card className="flex items-center gap-3">
            <div className="flex flex-1 flex-col gap-0.5">
              <h2 className="text-base font-bold">โปรไฟล์</h2>
              <p className="text-xs text-muted">อายุ ระดับชั้น สาขา ความสนใจ ใช้เช็คว่าสมัครกิจกรรมไหนได้</p>
            </div>
            <Link href="/profile" className="min-h-[40px] rounded-full border border-line px-4 py-2 text-sm font-bold">ดู / แก้ไข</Link>
          </Card>

          <div id="line" className="scroll-mt-4"><LineCard /></div>

          <Card className="flex scroll-mt-4 flex-col gap-3">
            <h2 id="sites" className="scroll-mt-4 text-base font-bold">เว็บที่ให้ Scout ติดตาม</h2>
            <ul className="flex flex-col gap-2">
              {watched.map((w) => (
                <li key={w.id} className="flex items-center gap-2 text-sm">
                  <span className="min-w-0 flex-1 truncate">{w.url}</span>
                  <Button variant="ghost" onClick={async () => { await api.removeWatched(w.id); refresh(); }}>ลบ</Button>
                </li>
              ))}
              {watched.length === 0 && <li className="text-sm text-muted">ยังไม่มี</li>}
            </ul>
            <form onSubmit={add} className="flex flex-col gap-2">
              <label className="flex flex-col gap-1 text-xs text-muted">
                URL หน้ารวมข่าว หรือหน้ากิจกรรม
                <input required type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://mfu.ac.th/news/news-seminar.html" className={input} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted">
                คำในลิงก์หน้าข่าว (ถ้าเป็นหน้ารวม) เช่น news-detail
                <input value={pattern} onChange={(e) => setPattern(e.target.value)} className={input} />
              </label>
              <div><Button type="submit">เพิ่มเว็บ</Button></div>
            </form>
          </Card>

          <div className="flex flex-col rounded-[18px] bg-card px-4 py-1">
            <Link href="/privacy" className="flex min-h-[52px] items-center justify-between border-b border-line text-[15px]">
              Privacy policy <span aria-hidden="true">›</span>
            </Link>
            <button type="button" onClick={() => setAskDelete(true)} className="min-h-[52px] text-start text-[15px] font-semibold text-brick">
              ลบข้อมูลของฉันทั้งหมด
            </button>
          </div>
        </>
      )}
      <p className="mt-2 text-center text-xs text-dim">Scout is an AI assistant, not a person</p>

      <ConfirmSheet open={askDelete} danger title="ลบข้อมูลทั้งหมด?"
        text="Scout จะลบบัญชี, event ที่เก็บไว้, เว็บที่ติดตาม และการเชื่อม LINE ทั้งหมดทันที ย้อนกลับไม่ได้"
        ok="ลบทั้งหมด" onOk={deleteMe} onClose={() => setAskDelete(false)} />
    </div>
  );
}
