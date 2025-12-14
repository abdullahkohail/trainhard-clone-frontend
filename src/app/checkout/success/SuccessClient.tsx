"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { whatsappLink } from "@/lib/trust";

export default function CheckoutSuccessPage() {
  const sp = useSearchParams();
  const orderId = sp.get("order") || "";

  const wa = whatsappLink(
    `Hi VitaCore 👋\n\nI just placed an order.\nOrder ID: ${orderId}\n\nPlease confirm the order.`
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-white">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-8">
        <h1 className="text-2xl font-extrabold">Order placed ✅</h1>
        <p className="mt-2 text-sm text-gray-300">
          Thank you! Your order was created successfully.
        </p>

        <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm">
          <div className="text-gray-400">Order ID</div>
          <div className="mt-1 font-mono text-white break-all">{orderId || "—"}</div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-gray-200"
          >
            Continue shopping
          </Link>

          <a
            href={wa}
            className="rounded-2xl border border-gray-800 bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Confirm via WhatsApp
          </a>
        </div>
      </div>
    </main>
  );
}
