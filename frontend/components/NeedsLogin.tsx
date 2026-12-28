"use client";
// Not signed in? Send the user to the login page instead of showing an empty screen.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function NeedsLogin() {
  const router = useRouter();
  useEffect(() => router.replace("/login"), [router]);
  return <p className="p-5 text-muted">กำลังไปหน้าเข้าสู่ระบบ…</p>;
}
