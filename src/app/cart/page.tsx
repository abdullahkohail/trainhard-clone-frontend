"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/store/cart";
import { egp } from "@/lib/money";
import { whatsappLink } from "@/lib/trust";
import Image from "next/image";
import { createClient } from "@supabase/supabase-js";

const FREE_SHIPPING_THRESHOLD = 999;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function Steps({ active = 1 }: { active?: 1 | 2 | 3 | 4 }) {
  const steps = ["Cart", "Details", "Payment", "Done"];
  return (
    <div className="mt-4 rounded-3xl border border-gray-800 bg-gray-950 p-4">
      <div className="grid grid-cols-4 gap-2">
        {steps.map((s, i) => {
          const idx = i + 1;
          const done = idx < active;
          const isActive = idx === active;

          return (
            <div key={s} className="flex min-w-0 items-center gap-2">
              <div
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  done ? "bg-white text-black" : "",
                  isActive ? "border border-white text-white" : "",
                  !done && !isActive ? "border border-gray-700 text-gray-400" : "",
                ].join(" ")}
              >
                {done ? "✓" : idx}
              </div>
              <div
                className={[
                  "min-w-0 truncate text-xs font-semibold",
                  done ? "text-white" : "",
                  isActive ? "text-white" : "",
                  !done && !isActive ? "text-gray-400" : "",
                ].join(" ")}
              >
                {s}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 h-1.5 w-full rounded-full bg-gray-900">
        <div
          className="h-1.5 rounded-full bg-white transition-all"
          style={{
            width:
              active === 1 ? "10%" : active === 2 ? "40%" : active === 3 ? "70%" : "100%",
          }}
        />
      </div>
    </div>
  );
}

export default function CartPage() {
  const { items, remove, setQty } = useCart();
  const [autoMsg, setAutoMsg] = useState<string>("");

  // ✅ Auto-clean cart: remove deleted/out-of-stock products
  const idsKey = useMemo(() => {
    const ids = Array.from(new Set(items.map((x) => String(x.id)).filter(Boolean)));
    return ids.sort().join("|");
  }, [items]);

  useEffect(() => {
    let mounted = true;

    async function validateCart() {
      setAutoMsg("");

      const ids = Array.from(new Set(items.map((x) => String(x.id)).filter(Boolean)));
      if (!ids.length) return;

      const { data, error } = await supabase
        .from("products")
        .select("id,in_stock")
        .in("id", ids);

      if (!mounted) return;
      if (error) return; // silently ignore

      const rows = (data || []) as { id: string; in_stock: boolean | null }[];
      const existing = new Map(rows.map((r) => [String(r.id), Boolean(r.in_stock ?? true)]));

      // missing or out-of-stock => remove
      const toRemoveKeys: string[] = [];
      for (const it of items) {
        const pid = String(it.id);
        const exists = existing.has(pid);
        const inStock = existing.get(pid);

        if (!exists || inStock === false) {
          toRemoveKeys.push(it.key);
        }
      }

      if (toRemoveKeys.length) {
        toRemoveKeys.forEach((k) => remove(k));
        setAutoMsg(
          `⚠️ Removed ${toRemoveKeys.length} item(s) from your cart because they are no longer available.`
        );
      }
    }

    validateCart();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  const subtotal = useMemo(
    () => items.reduce((sum, x) => sum + x.unitPrice * x.qty, 0),
    [items]
  );

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.max(0, Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD));

  const waText = `Hi VitaCore 👋 I want to place an order.\n\nItems:\n${items
    .map(
      (x) =>
        `- ${x.name}${x.variantLabel ? ` (${x.variantLabel})` : ""} x${x.qty} = ${egp(
          x.unitPrice * x.qty
        )}`
    )
    .join("\n")}\n\nSubtotal: ${egp(subtotal)}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 md:py-8 pb-28">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">Cart</h1>
        <Link
          href="/shop"
          className="shrink-0 text-sm font-semibold text-gray-300 hover:text-white"
        >
          ← Continue shopping
        </Link>
      </div>

      <Steps active={1} />

      {autoMsg ? (
        <div className="mt-4 rounded-2xl border border-yellow-700 bg-yellow-950 px-4 py-3 text-sm text-yellow-200">
          {autoMsg}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-gray-800 bg-gray-950 p-6 shadow-sm text-gray-300">
          Cart is empty.{" "}
          <Link href="/shop" className="font-semibold text-white hover:underline">
            Go shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Items */}
          <div className="min-w-0 rounded-3xl border border-gray-800 bg-gray-950 p-4 md:p-6 shadow-sm">
            <div className="space-y-4">
              {items.map((x) => {
                const imgSrc = String(
                  (x as any).image ??
                    (x as any).imageUrl ??
                    (x as any).image_url ??
                    (x as any).images?.[0] ??
                    "/placeholder.png"
                ).trim();

                return (
                  <div key={x.key} className="min-w-0 border-b border-gray-800 pb-4">
                    <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
                          <Image src={imgSrc} alt={x.name} fill className="object-cover" />
                        </div>

                        <div className="min-w-0">
                          <div className="truncate font-semibold text-white">
                            {x.name}
                            {x.variantLabel ? (
                              <span className="font-medium text-gray-400"> — {x.variantLabel}</span>
                            ) : null}
                          </div>
                          <div className="mt-1 text-sm text-gray-400 whitespace-nowrap">
                            {egp(x.unitPrice)}
                          </div>
                        </div>
                      </div>

                      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={x.qty}
                          onChange={(e) => {
                            const n = Math.max(1, Math.min(99, Number(e.target.value || 1)));
                            setQty(x.key, n);
                          }}
                          className="w-24 sm:w-20 rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white outline-none focus:border-gray-600"
                        />

                        <button
                          onClick={() => remove(x.key)}
                          className="rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white hover:bg-gray-800"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-400">Line total</span>
                      <span className="font-semibold text-white whitespace-nowrap">
                        {egp(x.unitPrice * x.qty)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary */}
          <div className="min-w-0 w-full h-fit rounded-3xl border border-gray-800 bg-gray-950 p-4 md:p-6 shadow-sm">
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4">
              {remainingForFree > 0 ? (
                <>
                  <div className="text-sm font-semibold text-white break-words">
                    Add <span className="underline">{egp(remainingForFree)}</span> to get{" "}
                    <span className="text-green-300">FREE shipping</span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-gray-950">
                    <div
                      className="h-2 rounded-full bg-white transition-all"
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 text-xs text-gray-400">
                    Free shipping at{" "}
                    <span className="whitespace-nowrap">{egp(FREE_SHIPPING_THRESHOLD)}</span>
                  </div>
                </>
              ) : (
                <div className="text-sm font-semibold text-green-300">
                  ✅ You unlocked FREE shipping!
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="text-sm text-gray-400">Subtotal</span>
              <span className="shrink-0 font-semibold text-white whitespace-nowrap">
                {egp(subtotal)}
              </span>
            </div>

            <Link
              href="/checkout"
              className="mt-5 block w-full rounded-2xl bg-white px-4 py-3 text-center text-sm font-semibold text-black hover:bg-gray-200"
            >
              Checkout
            </Link>

            <a
              href={whatsappLink(waText)}
              className="mt-3 block w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-gray-800"
            >
              Order via WhatsApp
            </a>

            <Link
              href="/shop"
              className="mt-3 block w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-gray-800"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
