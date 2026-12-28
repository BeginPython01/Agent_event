// Small shared pieces so every page looks the same.

import { CheckIcon, QuestionIcon } from "./Icons";
import type { EligibilityStatus } from "@/lib/types";
import { tr } from "@/lib/lang";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[18px] bg-card p-4 ${className}`}>{children}</div>;
}

export function Chip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "teal" | "ochre" | "coral" | "link" | "warn" }) {
  const tones = {
    plain: "bg-inner text-ink/80",
    warn: "bg-brick-bg text-brick",
    teal: "bg-teal-bg text-teal",
    ochre: "bg-ochre-bg text-ochre",
    coral: "bg-coral-bg text-coral",
    link: "bg-reason-bg text-link",
  };
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** Eligibility shown with an icon AND a word, never color alone (color-blind users). */
export function EligibilityChip({ status }: { status: EligibilityStatus }) {
  if (status === "eligible") return <Chip tone="teal"><CheckIcon />{tr("สมัครได้", "You can join")}</Chip>;
  if (status === "unsure") return <Chip tone="ochre"><QuestionIcon />{tr("ไม่แน่ใจ", "Not sure")}</Chip>;
  return <Chip tone="coral">{tr("สมัครไม่ได้", "You can't join")}</Chip>;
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
    : "bg-card text-ink border-transparent";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[46px] rounded-[14px] border px-5 text-[15px] font-semibold transition-transform active:scale-[0.96] disabled:opacity-50 ${style}`}
    >
      {children}
    </button>
  );
}

/** Rows appear one after another, but never later than 0.24 s: a long list must not feel slow. */
export const riseDelay = (row: number) => ({ animationDelay: `${Math.min(row, 8) * 0.03}s` });

export function ErrorBox({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-xl bg-coral-bg px-3 py-2 text-sm font-semibold text-coral">
      {message}
    </p>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-4 py-8 text-center text-sm text-muted">{children}</p>;
}
