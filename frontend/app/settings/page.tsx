"use client";
// ตั้งค่า: account (Google or test login), profile, LINE, watched websites, delete account (PDPA).

import Link from "next/link";
import { useEffect, useState } from "react";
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
    if (!window.confirm("ลบบัญชีและข้อมูลทั้งหมดจริงไหม? ย้อนกลับไม่ได้")) return;
    await api.deleteMe();
    await signOut();
  };

  const input = "min-h-[44px] w-full rounded-xl border border-line bg-inner px-3 text-sm";

  return (
    <div className="flex flex-col gap-4">
      <h1 className="px-1 text-2xl font-bold">ตั้งค่า</h1>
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
            <Link href="/onboarding" className="min-h-[40px] rounded-full border border-line px-4 py-2 text-sm font-bold">แก้ไข</Link>
          </Card>

          <LineCard />

          <Card className="flex flex-col gap-3">
            <h2 className="text-base font-bold">เว็บที่ให้ Scout ติดตาม</h2>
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

          <Card className="flex flex-col gap-3">
            <h2 className="text-base font-bold">ข้อมูลส่วนตัว (PDPA)</h2>
            <p className="text-sm text-muted">ลบบัญชีจะลบทุกอย่างที่ Scout เก็บไว้เกี่ยวกับคุณทันที</p>
            <div><Button variant="ghost" onClick={deleteMe}>ลบบัญชีและข้อมูลทั้งหมด</Button></div>
          </Card>
        </>
      )}
    </div>
  );
}
