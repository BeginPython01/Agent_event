"use client";
// The frame around every page (UI v3):
// - top bar: the 3D SCOUT wordmark, and a search button (goes to the full event list)
// - menu: phone = icon bar at the bottom with Scout's white sparkle button in the middle;
//   desktop = the same items as a rail on the left
// Login / onboarding pages show only the content, no menu.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { exitDemo, isDemo } from "@/lib/demo";
import { Wordmark } from "./Brand";
import { BoardIcon, CalendarIcon, GearIcon, HomeIcon, SearchIcon, SparklesIcon } from "./Icons";

// `center` = the big white Scout button. Every item has a Thai label for screen readers,
// even though the bar shows icons only (like the v3 design).
const NAV = [
  { href: "/", label: "หน้าแรก (ปัดหากิจกรรม)", Icon: HomeIcon },
  { href: "/applied", label: "สมัครไว้", Icon: BoardIcon },
  { href: "/scout", label: "คุยกับ Scout", Icon: SparklesIcon, center: true },
  { href: "/calendar", label: "ปฏิทิน", Icon: CalendarIcon },
  { href: "/settings", label: "โปรไฟล์และตั้งค่า", Icon: GearIcon },
];
const BARE_PAGES = ["/login", "/onboarding", "/demo"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // Read after the first render: sessionStorage doesn't exist on the server.
  const [demo, setDemo] = useState(false);
  useEffect(() => setDemo(isDemo()), [pathname]);
  const leaveDemo = () => { exitDemo(); setDemo(false); router.replace("/login"); };

  if (BARE_PAGES.includes(pathname)) {
    return <main className="mx-auto min-h-dvh max-w-5xl px-4 py-4">{children}</main>;
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const navItem = (item: (typeof NAV)[number], key: string) => {
    const { href, label, Icon, center } = item;
    const active = isActive(href);
    if (center) {
      return (
        <Link key={key} href={href} aria-label={label} title={label} aria-current={active ? "page" : undefined}
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-black shadow-[0_0_0_6px_rgb(255_197_138/12%)] transition-transform duration-300 hover:scale-105 active:scale-[0.98]">
          <span className="anim-spark"><Icon /></span>
        </Link>
      );
    }
    return (
      <Link key={key} href={href} aria-label={label} title={label} aria-current={active ? "page" : undefined}
        className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors duration-300 ${
          active ? "text-white" : "text-muted hover:text-white"}`}>
        <Icon size={26} />
      </Link>
    );
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-32 pt-4 md:px-6 md:pb-10">
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Scout หน้าแรก" className="py-1">
          <Wordmark size={30} />
        </Link>
        <Link href="/discover" aria-label="ค้นหากิจกรรมทั้งหมด" title="ค้นหากิจกรรมทั้งหมด"
          aria-current={pathname === "/discover" ? "page" : undefined}
          className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-inner">
          <SearchIcon />
        </Link>
      </header>

      {demo && (
        <div role="status" className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-2 text-sm">
          <span className="flex-1">โหมดตัวอย่าง: ข้อมูลทั้งหมดเป็นตัวอย่าง กดเล่นได้เลย รีเฟรชแล้วจะเริ่มใหม่</span>
          <button type="button" onClick={leaveDemo} className="font-semibold text-link">ออก</button>
        </div>
      )}

      <div className="flex flex-1 gap-6 pt-4">
        {/* Desktop rail */}
        <nav aria-label="เมนูหลัก" className="sticky top-6 hidden h-fit flex-col items-center gap-2 rounded-[28px] border border-line bg-card p-2 md:flex">
          {NAV.map((item) => navItem(item, `rail-${item.href}`))}
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Phone bar: fades into the black so cards can scroll under it */}
      <nav aria-label="เมนูหลัก"
        className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around bg-gradient-to-t from-black from-60% to-transparent px-4 pb-5 pt-6 md:hidden">
        {NAV.map((item) => navItem(item, `bar-${item.href}`))}
      </nav>
    </div>
  );
}
