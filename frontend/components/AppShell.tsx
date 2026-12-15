"use client";
// The frame around every page ("Clean" design, phone first):
// - one phone-width column in the middle (on a computer it looks like the app on a phone)
// - a 4-tab bar at the bottom: Home, Saved, Scout, Calendar. A blue pill slides to the
//   active tab. Settings opens from the gear on Scout's page, like the design.
// - full-screen pages (event detail, settings) hide the bar, like the design demo.
// Login / onboarding / demo pages show only the content.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { exitDemo, isDemo } from "@/lib/demo";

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
  useEffect(() => setDemo(isDemo()), [pathname]);
  const leaveDemo = () => { exitDemo(); setDemo(false); router.replace("/login"); };

  if (BARE_PAGES.includes(pathname)) {
    return <main className="mx-auto min-h-dvh max-w-md bg-bg px-5 py-6">{children}</main>;
  }

  const active = NAV.findIndex((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
  const showBar = !NO_BAR.some((p) => pathname.startsWith(p));

  return (
    <div className="relative mx-auto flex min-h-dvh max-w-md flex-col bg-bg md:border-x md:border-line">
      {demo && (
        <div role="status" className="flex items-center gap-3 bg-card px-4 py-1.5 text-xs text-muted">
          <span className="flex-1">โหมดตัวอย่าง: ข้อมูลทั้งหมดเป็นตัวอย่าง รีเฟรชแล้วเริ่มใหม่</span>
          <button type="button" onClick={leaveDemo} className="font-semibold text-link">ออก</button>
        </div>
      )}

      {/* key = path: each page slides in a little when you change tab */}
      <main key={pathname} className={`anim-screen flex min-w-0 flex-1 flex-col ${showBar ? "pb-24" : ""}`}>{children}</main>

      {showBar && (
        <nav aria-label="เมนูหลัก"
          className="fixed inset-x-0 bottom-0 z-20 mx-auto grid h-[76px] max-w-md grid-cols-4 border-t border-line bg-bg px-3 pb-3 pt-2">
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
