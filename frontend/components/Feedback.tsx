"use client";
// Small motion pieces from the design: a bottom sheet that asks "are you sure?", a toast
// message that pops up for 2 seconds, and a confetti burst.
//
// Why a confirm sheet instead of window.confirm(): it looks like the app, works the same on
// phones, and keeps the rule "Scout never does a real-world action until you confirm" visible.

import { useCallback, useEffect, useRef, useState } from "react";
import { tr } from "@/lib/lang";

export function ConfirmSheet({ open, title, text, ok, danger, onOk, onClose }: {
  open: boolean;
  title: string;
  text: string;
  ok: string;
  danger?: boolean;
  onOk: () => void;
  onClose: () => void;
}) {
  // Esc closes the sheet, like any dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div onClick={onClose} aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <div role="dialog" aria-modal="true" aria-label={title} aria-hidden={!open}
        className={`fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-md flex-col gap-3 rounded-t-[26px] bg-bg px-5 pb-7 pt-3 transition-transform duration-[400ms] ease-[cubic-bezier(.2,.9,.2,1)] ${open ? "translate-y-0" : "translate-y-[105%]"}`}>
        <span className="h-[5px] w-10 self-center rounded-full bg-line" />
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-muted">{text}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" tabIndex={open ? 0 : -1} onClick={() => { onClose(); onOk(); }}
            className={`h-[50px] rounded-[14px] font-semibold text-white transition-transform active:scale-[0.96] ${danger ? "bg-[#D9624B]" : "bg-primary"}`}>
            {ok}
          </button>
          <button type="button" tabIndex={open ? 0 : -1} onClick={onClose}
            className="h-[50px] rounded-[14px] bg-card font-semibold transition-transform active:scale-[0.96]">
            {tr("ยกเลิก", "Cancel")}
          </button>
        </div>
      </div>
    </>
  );
}

/** const [toast, showToast] = useToast(); ...  {toast}  ...  showToast("บันทึกแล้ว") */
export function useToast(): [React.ReactNode, (text: string) => void] {
  const [text, setText] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((t: string) => {
    setText(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setText(null), 2200);
  }, []);
  const el = (
    <div role="status"
      className={`fixed bottom-24 left-1/2 z-[60] max-w-[90vw] -translate-x-1/2 truncate rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-[#15171F] transition-all duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] ${text ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"}`}>
      {text}
    </div>
  );
  return [el, show];
}

const BURST_COLORS = ["#5B84FF", "#FF8A7A", "#4FD1A5", "#F5A3C7", "#ECC24E"];

/**
 * Confetti from the middle of an element (e.g. the button that was pressed).
 * Plain DOM on purpose: it lives 0.9 s and needs no React state.
 */
export function burstFrom(el: Element | null) {
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect();
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;pointer-events:none;z-index:70`;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const d = 50 + (i % 3) * 18;
    const dot = document.createElement("i");
    dot.className = "anim-fly";
    dot.style.cssText = `position:absolute;width:9px;height:9px;border-radius:50%;background:${BURST_COLORS[i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px`;
    box.appendChild(dot);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 900);
}
