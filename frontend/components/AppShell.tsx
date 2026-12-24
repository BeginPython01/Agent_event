"use client";
// The frame around every page ("Clean" design, phone first):
// - one phone-width column in the middle (on a computer it looks like the app on a phone)
// - a 4-tab bar at the bottom: Home, Saved, Scout, Calendar. A blue pill slides to the
//   active tab. Settings opens from the gear on Scout's page, like the design.
// - full-screen pages (event detail, settings) hide the bar, like the design demo.
// - on a big screen (lg, 1024px+) the bottom bar becomes a sidebar on the left, like the
//   desktop design; Home gets the full width, other pages stay a readable column.
// Login / onboarding / demo pages show only the content.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ScoutLogo } from "@/components/art";
import { Avatar, useGoogleName } from "@/components/Avatar";
import { exitDemo, isDemo } from "@/lib/demo";
import { nextRun } from "@/lib/desktopView";
import { markLangReady, tr } from "@/lib/lang";

const NAV = [
  { href: "/", label: "Home", icon: <path d="M3 10 11 3l8 7v9H3Z" /> },
  { href: "/applied", label: "Saved", icon: <path d="M5 3h12v17l-6-4-6 4Z" /> },
  {
    href: "/scout", label: "Scout",
    icon: <><circle cx="11" cy="12" r="8" /><path d="M11 4V1.5" /><circle cx="8.5" cy="11" r=".8" /><circle cx="13.5" cy="11" r=".8" /></>,
  },
  { href: "/calendar", label: "Calendar", icon: <><rect x="3" y="5" width="16" height="14" rx="3" /><path d="M3 9h16M7 3v4M15 3v4" /></> },
];
const BARE_PAGES = ["/login", "/onboarding", "/demo", "/privacy"];
const NO_BAR = ["/events/", "/settings", "/profile"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // Read after the first render: sessionStorage doesn't exist on the server.
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    markLangReady(); // from now on tr() may answer in English (lib/lang.ts)
    setDemo(isDemo());
    document.documentElement.lang = isDemo() ? "en" : "th"; // screen readers and browser translate use this
  }, [pathname]);
  const leaveDemo = () => { exitDemo(); setDemo(false); router.replace("/login"); };

  if (BARE_PAGES.includes(pathname)) {
    return <main key={demo ? "en" : "th"} className="mx-auto min-h-dvh max-w-md bg-bg px-5 py-6">{children}</main>;
  }

  const active = NAV.findIndex((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
  const showBar = !NO_BAR.some((p) => pathname.startsWith(p));

  const wide = pathname === "/";

  return (
    // --banner = height of the demo line on top, so Scout's page (exactly one screen tall) can leave room for it.
    <div className={`relative mx-auto flex min-h-dvh max-w-md flex-col bg-bg md:border-x md:border-line lg:max-w-none lg:flex-row lg:border-0 ${
      demo ? "[--banner:44px] lg:[--banner:28px]" : ""}`}>
      <Sidebar active={active} pathname={pathname} />

      <div className="flex min-w-0 flex-1 flex-col">
        {demo && (
          <div role="status" className="flex min-h-(--banner) items-center gap-3 bg-card px-4 text-xs text-muted">
            <span className="flex-1">{tr("โหมดตัวอย่าง: ข้อมูลทั้งหมดเป็นตัวอย่าง รีเฟรชแล้วเริ่มใหม่", "Demo: made-up student, real public events (\"example\" ones are made up). Refresh to start over.")}</span>
            <button type="button" onClick={leaveDemo} className="font-semibold text-link">{tr("ออก", "Exit")}</button>
          </div>
        )}

        {/* key = path: each page slides in a little when you change tab. The language is in the key
            too: after a refresh in the demo, the page is drawn again in English. */}
        <main key={`${pathname}-${demo ? "en" : "th"}`} className={`anim-screen flex min-w-0 flex-1 flex-col ${showBar ? "pb-24 lg:pb-0" : ""} ${
          wide ? "" : "lg:mx-auto lg:w-full lg:max-w-2xl"}`}>{children}</main>
      </div>

      {showBar && (
        <nav aria-label={tr("เมนูหลัก", "Main menu")}
          className="fixed inset-x-0 bottom-0 z-20 mx-auto grid h-[76px] max-w-md grid-cols-4 border-t border-line bg-bg px-3 pb-3 pt-2 lg:hidden">
          {/* The pill: 1/4 of the bar wide, moved by (tab number x its own width). */}
          {active >= 0 && (
            <span aria-hidden="true"
              className="absolute bottom-3 top-2 w-[calc((100%-24px)/4)] rounded-[14px] bg-primary transition-transform duration-[400ms] ease-[cubic-bezier(.3,1.4,.5,1)]"
              style={{ left: 12, transform: `translateX(${active * 100}%)` }} />
          )}
          {NAV.map((n, i) => (
            <Link key={n.href} href={n.href} aria-current={i === active ? "page" : undefined}
              className={`relative z-[1] flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors duration-200 ${
                i === active ? "font-semibold text-white" : "text-muted hover:text-ink"}`}>
              <svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{n.icon}</svg>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

const SIDE_LINK = "relative flex h-[42px] items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium transition-colors";

/** Big screens only (hidden below lg): the same 4 places as the bottom bar, plus shortcuts. */
function Sidebar({ active, pathname }: { active: number; pathname: string }) {
  const me = useGoogleName();
  const [run, setRun] = useState<{ label: string; pct: number } | null>(null);
  useEffect(() => setRun(nextRun()), [pathname]); // read the clock in the browser, not on the server

  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col gap-1 border-r border-line bg-side px-3 py-4 lg:flex">
      <Link href="/" className="mb-3 flex items-center gap-2 px-1.5">
        <ScoutLogo face="grin" className="anim-bob h-9 w-9" />
        <b className="text-lg font-bold">Scout</b>
      </Link>
      {NAV.map((n, i) => (
        <Link key={n.href} href={n.href} aria-current={i === active ? "page" : undefined}
          className={`${SIDE_LINK} ${i === active ? "bg-inner text-ink" : "text-muted hover:bg-card hover:text-ink"}`}>
          {i === active && <span aria-hidden="true" className="absolute -left-3 bottom-2.5 top-2.5 w-[3px] rounded-r bg-accent" />}
          <svg viewBox="0 0 22 22" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{n.icon}</svg>
          {n.label}
        </Link>
      ))}
      <Link href="/settings#sites" className={`${SIDE_LINK} text-muted hover:bg-card hover:text-ink`}>
        <svg viewBox="0 0 22 22" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="M3 11h16M11 3c3 3 3 13 0 16M11 3c-3 3-3 13 0 16" /></svg>
        {tr("เว็บที่ติดตาม", "Watched sites")}
      </Link>

      <div className="flex-1" />
      {run && (
        <div className="my-2 rounded-[14px] border border-line bg-card px-3.5 py-3">
          <div className="flex justify-between text-[13px] font-semibold">{tr("Scout อ่านเว็บรอบถัดไป", "Scout's next run")} <span className="font-normal text-muted">{run.label}</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-inner"><i className="block h-full rounded-full bg-teal" style={{ width: `${run.pct}%` }} /></div>
        </div>
      )}
      <Link href="/scout" className={`${SIDE_LINK} text-sun hover:bg-card`}>
        <svg viewBox="0 0 22 22" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M11 2l2.2 6.3L19.5 11l-6.3 2.2L11 19.5l-2.2-6.3L2.5 11l6.3-2.7Z" /></svg>
        {tr("ถาม Scout", "Ask Scout")} <span className="ms-auto rounded border border-current px-1 text-[10px] font-bold">AI</span>
      </Link>
      <Link href="/profile" className={`${SIDE_LINK} gap-2.5 ${pathname === "/profile" ? "bg-inner" : "hover:bg-card"}`}>
        <Avatar name={me.name} src={me.avatar} size={30} />
        <span className="truncate font-semibold">{me.name ?? tr("โปรไฟล์", "Profile")}</span>
      </Link>
    </aside>
  );
}
