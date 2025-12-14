"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Metrics = {
  products: number;
  orders: number;
  users: number | null;
};

async function safeJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [m, setM] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");

      try {
        const res = await fetch("/api/admin/metrics", {
          credentials: "include",
        });

        if (!res.ok) {
          const j = await safeJson(res);
          if (res.status === 401) {
            router.replace("/admin/login");
            return;
          }
          throw new Error(j?.error || "Failed to load metrics");
        }

        const j = await res.json();
        setM(j as Metrics);
      } catch (e: any) {
        setErr(e?.message || "Failed to load metrics");
        setM(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Admin — Dashboard</h1>
          <p className="mt-1 text-sm text-gray-400">Quick overview & shortcuts.</p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/admin/products"
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold hover:bg-gray-900"
          >
            Products
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold hover:bg-gray-900"
          >
            Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-black hover:bg-gray-200"
          >
            + New Product
          </Link>
        </div>
      </div>

      {err ? (
        <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
          {err}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card title="Products" value={loading ? "…" : String(m?.products ?? 0)} href="/admin/products" />
        <Card title="Orders" value={loading ? "…" : String(m?.orders ?? 0)} href="/admin/orders" />
        <Card title="Users" value={loading ? "…" : String(m?.users ?? "—")} href="#" />
      </div>
    </main>
  );
}

function Card({ title, value, href }: { title: string; value: string; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-3xl border border-gray-800 bg-gray-950 p-5 hover:bg-gray-900"
    >
      <div className="text-xs font-semibold text-gray-400">{title}</div>
      <div className="mt-2 text-3xl font-extrabold">{value}</div>
      <div className="mt-2 text-xs text-gray-500">Open →</div>
    </Link>
  );
}
