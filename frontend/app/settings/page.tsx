"use client";
// Settings ("Clean" design, opened from the gear on Scout's page): account, profile, LINE,
// websites Scout watches, privacy, and "delete my data" (PDPA) behind a confirm sheet.
// Laid out like a phone's own Settings app (grey section labels + rows) so it is easy to scan.

import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmSheet } from "@/components/Feedback";
import LineCard from "@/components/LineCard";
import { Avatar, useGoogleName } from "@/components/Avatar";
import { Button, Card, ErrorBox } from "@/components/ui";
import { useRouter } from "next/navigation";
import { api, ApiError, getUserId, setUserId } from "@/lib/api";
import { exitDemo, isDemo } from "@/lib/demo";
import { supabase } from "@/lib/supabase";
import { siteParts } from "@/lib/settingsView";
import type { WatchedUrl } from "@/lib/types";
import { tr } from "@/lib/lang";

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
  const [adding, setAdding] = useState(false); // is the "add a website" form open?
  const who = useGoogleName();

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
        .catch((e) => {
          // 401 = not signed in. Anything else (server asleep, no internet) is no reason to sign in again.
          if (e instanceof ApiError && e.status === 401) router.replace("/login");
          else setError(e instanceof Error ? e.message : String(e));
        });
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
      setAdding(false);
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

  const input = "min-h-[46px] w-full rounded-xl bg-inner px-3 text-base outline-none focus:ring-2 focus:ring-primary";
  const back = () => (window.history.length > 1 ? router.back() : router.push("/scout"));

  return (
    <div className="flex flex-col gap-2 px-[18px] pb-10">
      <div className="-mx-[18px] flex items-center justify-between px-[18px] pb-2 pt-5">
        <button type="button" onClick={back} aria-label={tr("ปิด", "Close")} className="flex h-11 w-11 items-center justify-center rounded-full bg-card">
          <svg viewBox="0 0 16 16" width="18" height="18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
        <h1 className="text-xl font-semibold">Settings</h1>
        <span className="w-11" />
      </div>
      {error && <ErrorBox message={error} />}

      {/* Account: one short row. The long buttons only appear in the old id-login mode. */}
      {demo || supabase ? (
        <Group>
          <div className="flex min-h-[64px] items-center gap-3 py-2">
            <Avatar name={who.name} src={who.avatar} size={44} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[15px] font-semibold">{demo ? tr("โหมดตัวอย่าง", "Demo mode") : who.name ?? tr("บัญชี Google", "Google account")}</span>
              <span className="text-[13px] text-muted">{demo ? tr("ข้อมูลทั้งหมดเป็นตัวอย่าง", "A made-up student, real public events") : tr("เข้าสู่ระบบด้วย Google แล้ว", "Signed in with Google")}</span>
            </div>
          </div>
        </Group>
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
          <div id="line" className="mt-3 scroll-mt-4"><LineCard /></div>

          <SectionLabel>{tr("ข้อมูลของฉัน", "My details")}</SectionLabel>
          <Group>
            <RowLink href="/profile" title={tr("โปรไฟล์", "Profile")} sub={tr("อายุ ระดับชั้น สาขา ใช้เช็คว่าสมัครได้ไหม", "Age, study level and major, used to check what you can join")} />
          </Group>

          <SectionLabel id="sites">{tr("เว็บที่ Scout ติดตาม", "Sites Scout watches")}{watched.length > 0 && ` (${watched.length})`}</SectionLabel>
          <Group>
            {watched.map((w) => {
              const site = siteParts(w.url);
              return (
                <div key={w.id} className="flex min-h-[60px] items-center gap-3 border-b border-line py-2">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-inner text-sm font-bold text-link">{site.letter}</span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-semibold">{site.host}</span>
                    {site.path && <span className="truncate text-[12px] text-muted">{site.path}</span>}
                  </div>
                  <button type="button" aria-label={`${tr("เลิกติดตาม", "Stop watching")} ${site.host}`}
                    onClick={async () => { await api.removeWatched(w.id); refresh(); }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-inner">
                    <svg viewBox="0 0 16 16" width="14" height="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                  </button>
                </div>
              );
            })}
            {watched.length === 0 && <p className="border-b border-line py-4 text-sm text-muted">{tr("ยังไม่มีเว็บที่ติดตาม", "No watched sites yet")}</p>}

            {/* The add form stays folded until asked for: a long form is the hardest part to read on a phone. */}
            {!adding ? (
              <button type="button" onClick={() => setAdding(true)} className="flex min-h-[52px] w-full items-center gap-3 text-[15px] font-semibold text-link">
                <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-inner text-lg">+</span> {tr("เพิ่มเว็บ", "Add a site")}
              </button>
            ) : (
              <form onSubmit={add} className="flex flex-col gap-3 py-3">
                <label className="flex flex-col gap-1.5 text-[13px] text-muted">
                  {tr("ลิงก์หน้ารวมข่าว หรือหน้ากิจกรรม", "Link to a news list or an event page")}
                  <input required type="url" autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://mfu.ac.th/news/news-seminar.html" className={input} />
                </label>
                <details className="text-[13px] text-muted">
                  <summary className="min-h-[36px] cursor-pointer py-2">{tr("ตั้งค่าเพิ่มเติม (ไม่ใส่ก็ได้)", "More options (optional)")}</summary>
                  <label className="flex flex-col gap-1.5">
                    {tr("คำที่อยู่ในลิงก์ของแต่ละข่าว เช่น news-detail", "A word found in every post link, e.g. news-detail")}
                    <input value={pattern} onChange={(e) => setPattern(e.target.value)} className={input} />
                  </label>
                </details>
                <div className="flex gap-2">
                  <Button type="submit">{tr("เพิ่มเว็บ", "Add site")}</Button>
                  <Button variant="ghost" onClick={() => { setAdding(false); setUrl(""); setPattern(""); }}>{tr("ยกเลิก", "Cancel")}</Button>
                </div>
              </form>
            )}
          </Group>

          <SectionLabel>{tr("ความเป็นส่วนตัว", "Privacy")}</SectionLabel>
          <Group>
            <RowLink href="/privacy" title="Privacy policy" />
            <button type="button" onClick={() => setAskDelete(true)} className="min-h-[52px] w-full text-start text-[15px] font-semibold text-brick">
              {tr("ลบข้อมูลของฉันทั้งหมด", "Delete all my data")}
            </button>
          </Group>
        </>
      )}

      {(demo || supabase) && (
        <button type="button" onClick={signOut} className="mt-4 min-h-[50px] rounded-[18px] bg-card text-[15px] font-semibold">
          {demo ? tr("ออกจากโหมดตัวอย่าง แล้ว login จริง", "Leave the demo and sign in") : tr("ออกจากระบบ", "Sign out")}
        </button>
      )}
      <p className="mt-3 text-center text-xs text-dim">Scout is an AI assistant, not a person</p>

      <ConfirmSheet open={askDelete} danger title={tr("ลบข้อมูลทั้งหมด?", "Delete all data?")}
        text={tr("Scout จะลบบัญชี, event ที่เก็บไว้, เว็บที่ติดตาม และการเชื่อม LINE ทั้งหมดทันที ย้อนกลับไม่ได้", "Scout deletes your account, saved events, watched sites and LINE link right away. This can't be undone.")}
        ok={tr("ลบทั้งหมด", "Delete everything")} onOk={deleteMe} onClose={() => setAskDelete(false)} />
    </div>
  );
}

// Small layout pieces, like a phone's own Settings app: grey label, then a card of rows.

function SectionLabel({ children, id }: { children: React.ReactNode; id?: string }) {
  return <h2 id={id} className="mt-4 scroll-mt-4 px-1 text-[13px] font-semibold text-muted">{children}</h2>;
}

function Group({ children }: { children: React.ReactNode }) {
  // [&>*:last-child]:border-b-0 = no divider under the last row.
  return <div className="flex flex-col rounded-[18px] bg-card px-4 [&>*:last-child]:border-b-0">{children}</div>;
}

function RowLink({ href, title, sub }: { href: string; title: string; sub?: string }) {
  return (
    <Link href={href} className="flex min-h-[56px] items-center gap-3 border-b border-line py-2">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px]">{title}</span>
        {sub && <span className="text-[12px] text-muted">{sub}</span>}
      </span>
      <span aria-hidden="true" className="text-lg text-muted">›</span>
    </Link>
  );
}
