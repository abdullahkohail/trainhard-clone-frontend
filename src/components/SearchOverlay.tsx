"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Search } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { egp } from "@/lib/money";

type DbProduct = {
  id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  sale_price: number | null;
  in_stock: boolean | null;
  image_url: string | null;
  images?: string[] | null;
};

type Props = {
  open: boolean;
  onClose: () => void;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const RECENT_KEY = "vitacore_recent_searches_v1";
const POPULAR = ["whey", "creatine", "multivitamin", "omega 3", "pre workout", "mass gainer"];

export default function SearchOverlay({ open, onClose }: Props) {
  const router = useRouter();

  const [q, setQ] = useState("");
  const [showSug, setShowSug] = useState(true);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [allProducts, setAllProducts] = useState<DbProduct[]>([]);

  // init recent when open
  useEffect(() => {
    if (!open) return;

    setQ("");
    setShowSug(true);
    setActiveIdx(-1);

    try {
      const raw = localStorage.getItem(RECENT_KEY);
      setRecent(raw ? JSON.parse(raw) : []);
    } catch {
      setRecent([]);
    }
  }, [open]);

  // ✅ fetch products from Supabase when open
  useEffect(() => {
    if (!open) return;

    let mounted = true;

    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("products")
          .select("id,name,slug,price,sale_price,in_stock,image_url,images")
          .order("created_at", { ascending: false })
          .limit(500);

        if (!mounted) return;
        if (error) throw error;

        setAllProducts((data || []) as DbProduct[]);
      } catch {
        if (mounted) setAllProducts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [open]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];

    return allProducts
      .filter((p) => {
        const name = String(p.name || "").toLowerCase();
        const slug = String(p.slug || "").toLowerCase();
        return name.includes(query) || slug.includes(query);
      })
      .slice(0, 10);
  }, [q, allProducts]);

  const saveRecent = (value: string) => {
    const v = value.trim();
    if (!v) return;
    const next = [v, ...recent.filter((x) => x !== v)].slice(0, 8);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
  };

  const goToProduct = (slug: string | null) => {
    if (!slug) return;
    onClose();
    router.push(`/product/${slug}`);
  };

  const onSubmit = () => {
    const query = q.trim();
    if (!query) return;

    saveRecent(query);

    // لو في نتيجة أولى، افتحها
    if (filtered.length) {
      goToProduct(filtered[0].slug);
      return;
    }

    // fallback: يوديه للـ shop مع q (لو عندك search هناك)
    onClose();
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999]">
      <div className="absolute inset-0 bg-black/70 backdrop-blur" onClick={onClose} />

      <div className="relative mx-auto mt-16 max-w-3xl px-4">
        <div className="rounded-3xl border border-gray-800 bg-gray-950 shadow-xl">
          <div className="flex items-center justify-between border-b border-gray-800 px-5 py-4">
            <div className="text-sm font-semibold text-white">Search</div>
            <button onClick={onClose} className="rounded-xl p-2 hover:bg-gray-900" aria-label="Close">
              <X className="h-5 w-5 text-white" />
            </button>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-2 rounded-2xl border border-gray-800 bg-black/30 px-3 py-2">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setShowSug(true);
                  setActiveIdx(-1);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onSubmit();
                }}
                placeholder="Search products..."
                className="w-full bg-transparent text-sm text-white outline-none"
              />
              <button
                type="button"
                onClick={onSubmit}
                className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-black hover:bg-gray-200"
              >
                Search
              </button>
            </div>

            {/* Suggestions */}
            {showSug && !q.trim() && (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-gray-800 bg-black/30 p-4">
                  <div className="text-xs font-semibold text-gray-300">Popular</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {POPULAR.map((x) => (
                      <button
                        key={x}
                        onClick={() => setQ(x)}
                        className="rounded-full border border-gray-800 bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800"
                      >
                        {x}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-800 bg-black/30 p-4">
                  <div className="text-xs font-semibold text-gray-300">Recent</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {recent.length ? (
                      recent.map((x) => (
                        <button
                          key={x}
                          onClick={() => setQ(x)}
                          className="rounded-full border border-gray-800 bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800"
                        >
                          {x}
                        </button>
                      ))
                    ) : (
                      <div className="text-xs text-gray-500">No recent searches</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Results */}
            {q.trim() && (
              <div className="mt-4">
                <div className="text-xs font-semibold text-gray-300">
                  {loading ? "Searching..." : `Results (${filtered.length})`}
                </div>

                <div className="mt-3 space-y-2">
                  {filtered.map((p) => {
                    const price = p.sale_price ?? p.price ?? 0;
                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          saveRecent(q);
                          goToProduct(p.slug);
                        }}
                        className="flex w-full items-center justify-between rounded-2xl border border-gray-800 bg-black/30 px-4 py-3 text-left hover:bg-black/40"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">{p.name}</div>
                          <div className="mt-1 text-xs text-gray-400 truncate">{p.slug}</div>
                        </div>
                        <div className="shrink-0 text-sm font-bold text-white">{egp(price)}</div>
                      </button>
                    );
                  })}

                  {!loading && filtered.length === 0 && (
                    <div className="rounded-2xl border border-gray-800 bg-black/30 px-4 py-4 text-sm text-gray-400">
                      No results found.
                      <div className="mt-2 text-xs">
                        Try a different keyword or{" "}
                        <Link className="underline hover:text-white" href="/shop" onClick={onClose}>
                          browse shop
                        </Link>
                        .
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
