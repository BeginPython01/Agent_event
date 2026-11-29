"use client";
// The frame around every page: top bar (Scout + theme switch) and the menu.
// Phone: menu is a glass bar at the bottom (thumb reach). Desktop: it sits in the top bar.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BoardIcon, CompassIcon, GearIcon, MoonIcon, SparkIcon, SunIcon } from "./Icons";

const NAV = [
  { href: "/", label: "Scout", Icon: SparkIcon },
  { href: "/discover", label: "ค้นพบ", Icon: CompassIcon },
  { href: "/applied", label: "สมัครไว้", Icon: BoardIcon },
  { href: "/settings", label: "ตั้งค่า", Icon: GearIcon },
];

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

  const navLinks = (compact: boolean) =>
    NAV.map(({ href, label, Icon }) => {
      const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
      return (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-semibold ${
            compact ? "flex-col gap-0.5 px-1 text-[11px]" : ""
          } ${active ? "bg-pick text-pick-ink" : "text-ink hover:bg-inner"}`}
        >
          <Icon />
          {label}
        </Link>
      );
    });

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-3 pb-28 pt-3 md:px-6 md:pb-10">
      <header className="glass sticky top-3 z-20 flex items-center gap-3 rounded-full py-1.5 pl-2 pr-1.5">
        {/* The orb: Scout's face. Decorative, so hidden from screen readers. */}
        <span
          aria-hidden="true"
          className="h-9 w-9 shrink-0 rounded-full shadow-[0_2px_10px_rgba(129,90,221,0.45)]"
          style={{
            background:
              "radial-gradient(ellipse at 32% 24%, #faf7fe 5%, #72ecf1 25%, transparent 58%), radial-gradient(ellipse at 67% 54%, #e1b7f9, #815add 55%, #353467 79%)",
          }}
        />
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <strong className="text-sm font-extrabold">Scout</strong>
          <small className="flex items-center gap-1.5 text-[11px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" />
            AI agent ประจำตัวคุณ
          </small>
        </span>
        <nav aria-label="เมนูหลัก" className="hidden gap-1 md:flex">
          {navLinks(false)}
        </nav>
        <button
          type="button"
          onClick={toggle}
          aria-label={theme === "dark" ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-inner"
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <main className="flex-1 pt-5">{children}</main>

      <nav
        aria-label="เมนูหลัก"
        className="glass fixed inset-x-3 bottom-3 z-20 grid grid-cols-4 gap-0.5 rounded-full p-1 md:hidden"
      >
        {navLinks(true)}
      </nav>
    </div>
  );
}
