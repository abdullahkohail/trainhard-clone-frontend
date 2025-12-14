"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { egp } from "@/lib/money";

type DbProduct = {
  id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  sale_price: number | null;
  in_stock: boolean | null;
  brand: string | null;
  category: string | null;
  short: string | null;
  description: string | null;
  image_url: string | null;
  images?: string[] | null;
  goals?: string[] | null;
  created_at?: string | null;
};

async function safeJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export default function AdminProductsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<DbProduct[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setErr("");

    const res = await fetch("/api/admin/products", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      const j = await safeJson(res);
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setErr(j?.error || "Failed to load products");
      setItems([]);
      setLoading(false);
      return;
    }

    const j = await res.json();
    setItems((j?.products as DbProduct[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return items;

    return items.filter((p) => {
      const hay = `${p.name || ""} ${p.slug || ""} ${p.brand || ""} ${p.category || ""} ${
        (p.goals || []).join(" ")
      }`.toLowerCase();
      return hay.includes(qq);
    });
  }, [items, q]);

  async function onDelete(id: string) {
    const ok = confirm("Are you sure you want to delete this product?");
    if (!ok) return;

    setDeletingId(id);
    setErr("");

    // ✅ Optimistic remove (يشيله فورًا من الشاشة)
    const prev = items;
    setItems((x) => x.filter((p) => p.id !== id));

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) {
        const j = await safeJson(res);
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        throw new Error(j?.error || "Delete failed");
      }

      // ✅ نجاح: خلاص
    } catch (e: any) {
      // ❌ فشل: رجّع القديم + اظهر error
      setItems(prev);
      setErr(e?.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Admin — Products</h1>
          <p className="mt-1 text-sm text-gray-400">Add / edit / delete products.</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/dashboard"
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold hover:bg-gray-900"
          >
            Dashboard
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
            + Add Product
          </Link>

          <button
            type="button"
            onClick={load}
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold hover:bg-gray-900"
          >
            Refresh
          </button>
        </div>
      </div>

      {err ? (
        <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
          {err}
        </div>
      ) : null}

      <div className="mt-5 rounded-3xl border border-gray-800 bg-gray-950 p-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name / slug / brand / category / goals..."
          className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-gray-600"
        />
      </div>

      <div className="mt-5 rounded-3xl border border-gray-800 bg-gray-950 p-5">
        <div className="mb-3 text-sm font-bold">Products ({filtered.length})</div>

        {loading ? (
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-300">
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-400">
            No products yet.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((p) => {
              const img =
                (Array.isArray(p.images) && p.images[0]) ||
                (p.image_url || "").trim() ||
                "/placeholder.png";

              const price = Number(p.sale_price ?? p.price ?? 0);
              const oldPrice = Number(p.price ?? 0);

              return (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center gap-4 rounded-3xl border border-gray-800 bg-gray-900 p-4"
                >
                  <div className="h-16 w-16 overflow-hidden rounded-2xl border border-gray-800 bg-black/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={p.name || ""} className="h-full w-full object-cover" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-white">
                      {p.name || "—"}
                    </div>
                    <div className="mt-1 text-xs text-gray-400">Slug: {p.slug || "—"}</div>

                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      {p.brand ? (
                        <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1">
                          Brand: {p.brand}
                        </span>
                      ) : null}
                      {p.category ? (
                        <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1">
                          Category: {p.category}
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full border px-3 py-1 ${
                          p.in_stock ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-500/40 bg-red-500/10"
                        }`}
                      >
                        {p.in_stock ? "In stock" : "Out of stock"}
                      </span>
                    </div>
                  </div>

                  <div className="ml-auto text-right">
                    <div className="text-sm font-extrabold">{egp(price)}</div>
                    {p.sale_price ? (
                      <div className="text-xs text-gray-500 line-through">{egp(oldPrice)}</div>
                    ) : null}

                    <div className="mt-3 flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-xs font-semibold hover:bg-gray-800"
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => onDelete(p.id)}
                        disabled={deletingId === p.id}
                        className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/15 disabled:opacity-50"
                      >
                        {deletingId === p.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
