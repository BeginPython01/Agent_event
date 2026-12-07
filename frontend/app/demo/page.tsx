"use client";
// /demo: turn on demo mode (example data, no login) and go to the home page.
// Share this link with friends, the team or judges. See lib/demo.ts.
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { startDemo } from "@/lib/demo";

export default function Demo() {
  const router = useRouter();
  useEffect(() => {
    startDemo();
    router.replace("/");
  }, [router]);
  return <p className="text-muted">กำลังเปิดโหมดตัวอย่าง…</p>;
}
