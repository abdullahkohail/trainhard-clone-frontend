// src/components/ProductBadges.tsx
import BadgePill from "@/components/BadgePill";
import { badges } from "@/lib/trust";

type Props = {
  variant?: "card" | "page";
  className?: string;
};

export default function ProductBadges({
  variant = "card",
  className = "",
}: Props) {
  const list = badges;

  return (
    <div
      className={[
        "flex flex-wrap items-center gap-2",
        variant === "card" ? "absolute left-3 top-3 z-10" : "",
        className,
      ].join(" ")}
    >
      {list.map((b, i) => (
        <BadgePill
          key={b.key}
          label={b.label}
          Icon={b.Icon}
          tone={i === 0 ? "green" : "blue"}
        />
      ))}
    </div>
  );
}
