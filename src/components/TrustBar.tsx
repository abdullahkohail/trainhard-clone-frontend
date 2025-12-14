// src/components/TrustBar.tsx
import { trustItems } from "@/lib/trust";

type Props = {
  compact?: boolean; // compact في الـ hero أو الموبايل
  className?: string;
};

export default function TrustBar({ compact = false, className = "" }: Props) {
  return (
    <div
      className={[
        "rounded-2xl border border-white/10 bg-white/5",
        compact ? "p-3" : "p-4",
        className,
      ].join(" ")}
    >
      <div
        className={[
          "grid gap-3",
          compact ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-4",
        ].join(" ")}
      >
        {trustItems.map((t) => (
          <div key={t.key} className="flex items-start gap-3">
            <div className="rounded-xl border border-white/10 bg-black/30 p-2">
              <t.Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold">{t.label}</div>
              <div className="text-xs text-gray-300">{t.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
