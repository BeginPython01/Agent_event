// Small shared pieces so every page looks the same.

import { CheckIcon, QuestionIcon } from "./Icons";
import type { EligibilityStatus } from "@/lib/types";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[20px] border border-line bg-card p-4 ${className}`}>{children}</div>;
}

export function Chip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "teal" | "ochre" | "coral" | "link" }) {
  const tones = {
    plain: "bg-inner text-ink",
    teal: "bg-teal-bg text-teal",
    ochre: "bg-ochre-bg text-ochre",
    coral: "bg-coral-bg text-coral",
    link: "bg-reason-bg text-link",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** Eligibility shown with an icon AND a word, never color alone (color-blind users). */
export function EligibilityChip({ status }: { status: EligibilityStatus }) {
  if (status === "eligible") return <Chip tone="teal"><CheckIcon />สมัครได้</Chip>;
  if (status === "unsure") return <Chip tone="ochre"><QuestionIcon />ไม่แน่ใจ</Chip>;
  return <Chip tone="coral">สมัครไม่ได้</Chip>;
}

export function Button({
  children, onClick, variant = "primary", disabled, type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const style = variant === "primary"
    ? "bg-primary text-primary-ink border-transparent"
    : "bg-transparent text-ink border-rim";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[44px] rounded-full border px-4 text-[13px] font-bold disabled:opacity-50 ${style}`}
    >
      {children}
    </button>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-xl bg-coral-bg px-3 py-2 text-sm font-semibold text-coral">
      {message}
    </p>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{children}</p>;
}
