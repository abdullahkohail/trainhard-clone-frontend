// src/components/BadgePill.tsx
import { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  Icon?: LucideIcon;
  tone?: "green" | "blue" | "gray";
  className?: string;
};

const toneClass = {
  green: "bg-emerald-500/10 text-emerald-200 border-emerald-500/20",
  blue: "bg-sky-500/10 text-sky-200 border-sky-500/20",
  gray: "bg-white/5 text-gray-200 border-white/10",
};

export default function BadgePill({
  label,
  Icon,
  tone = "gray",
  className = "",
}: Props) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs",
        toneClass[tone],
        className,
      ].join(" ")}
      title={label}
    >
      {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      <span className="whitespace-nowrap">{label}</span>
    </span>
  );
}
