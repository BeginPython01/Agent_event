"use client";
// The frame around every page (mockup v3):
// - top bar: Scout's orb + status, theme switch, settings gear
// - menu: phone = glass bar at the bottom (thumb reach); desktop = rail on the left
// Login / onboarding pages show only the content, no menu.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BoardIcon, CalendarIcon, CompassIcon, GearIcon, MoonIcon, SparkIcon, SunIcon } from "./Icons";

const NAV = [
  { href: "/", label: "Scout", Icon: SparkIcon },
  { href: "/calendar", label: "ปฏิทิน", Icon: CalendarIcon },
  { href: "/discover", label: "ค้นพบ", Icon: CompassIcon },
  { href: "/applied", label: "สมัครไว้", Icon: BoardIcon },
];
const BARE_PAGES = ["/login", "/onboarding"];

/** Scout runs at 07:30 and 20:00 (brief: GitHub Actions twice a day). Which is next? */
function nextRun(now = new Date()): string {
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < 7 * 60 + 30) return "07:30";
  if (minutes < 20 * 60) return "20:00";
  return "พรุ่งนี้ 07:30";
}

function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    setTheme((document.documentElement.dataset.theme as "dark" | "light") ?? "dark");
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("scout-theme", next);
    } catch {
      /* not saved, still switched for this visit */
    }
    setTheme(next);
  };
  return { theme, toggle };
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [runAt, setRunAt] = useState("");
  useEffect(() => setRunAt(nextRun()), []); // computed in the browser so it uses the user's clock

  if (BARE_PAGES.includes(pathname)) {
    return <main className="mx-auto min-h-dvh max-w-5xl px-4 py-4">{children}</main>;
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const iconButton = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-inner";

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-3 pb-28 pt-3 md:px-6 md:pb-10">
      <header className="glass sticky top-3 z-20 flex items-center gap-3 rounded-full py-1.5 pl-2 pr-1.5">
        <span aria-hidden="true" className="h-9 w-9 shrink-0 rounded-full shadow-[0_2px_10px_rgba(129,90,221,0.45)]"
          style={{ background: "radial-gradient(ellipse at 32% 24%, #faf7fe 5%, #72ecf1 25%, transparent 58%), radial-gradient(ellipse at 67% 54%, #e1b7f9, #815add 55%, #353467 79%)" }} />
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <strong className="text-sm font-extrabold">Scout</strong>
          <small className="flex items-center gap-1.5 text-[11px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" />
            ทำงานอยู่{runAt && ` · รอบถัดไป ${runAt}`}
          </small>
        </span>
        <button type="button" onClick={toggle} aria-label={theme === "dark" ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"} className={iconButton}>
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
        <Link href="/settings" aria-label="ตั้งค่า" aria-current={pathname === "/settings" ? "page" : undefined}
          className={`${iconButton} ${pathname === "/settings" ? "bg-pick text-pick-ink" : ""}`}>
          <GearIcon />
        </Link>
      </header>

      <div className="flex flex-1 gap-5 pt-5">
        {/* Desktop rail: icons with a label for screen readers and a tooltip */}
        <nav aria-label="เมนูหลัก" className="glass sticky top-24 hidden h-fit flex-col gap-1 rounded-full p-1.5 md:flex">
          {NAV.map(({ href, label, Icon }) => (
            <Link key={href} href={href} title={label} aria-label={label} aria-current={isActive(href) ? "page" : undefined}
              className={`flex h-11 w-11 items-center justify-center rounded-full ${isActive(href) ? "bg-pick text-pick-ink" : "hover:bg-inner"}`}>
              <Icon />
            </Link>
          ))}
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <nav aria-label="เมนูหลัก" className="glass fixed inset-x-3 bottom-3 z-20 grid grid-cols-4 gap-0.5 rounded-full p-1 md:hidden">
        {NAV.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
            className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold ${
              isActive(href) ? "bg-pick text-pick-ink" : "text-ink"}`}>
            <Icon />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
