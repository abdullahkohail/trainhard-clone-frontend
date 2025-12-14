// src/components/PaymentMethods.tsx
import { paymentMethods } from "@/lib/trust";

type Props = {
  variant?: "mini" | "full";
  className?: string;
};

export default function PaymentMethods({ variant = "full", className = "" }: Props) {
  const isMini = variant === "mini";

  return (
    <div className={["flex flex-wrap items-center gap-2", className].join(" ")}>
      {paymentMethods.map((m) => (
        <span
          key={m.key}
          className={[
            "inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5",
            isMini ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm",
          ].join(" ")}
          title={m.label}
        >
          <m.Icon className={isMini ? "h-4 w-4" : "h-4 w-4"} />
          {!isMini ? <span className="text-gray-200">{m.label}</span> : null}
        </span>
      ))}
      <span className={["text-xs text-gray-400", isMini ? "ml-1" : "ml-2"].join(" ")}>
        Secure & trusted payments
      </span>
    </div>
  );
}
