"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

import ShopClient from "./ShopClient";
import type { Product } from "@/lib/product";
import ShopFiltersOverlay from "@/components/ShopFiltersOverlay";

type SortKey = "featured" | "price_asc" | "price_desc";
type Option = { id: string; slug: string; name: string };

type DbProduct = {
  id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  sale_price: number | null;
  in_stock: boolean | null;
  goals: string[] | null;
  created_at: string | null;

  short: string | null;
  description: string | null;
  category: string | null;
  brand: string | null;

  image_url: string | null;

  // ✅ NEW (column in DB)
  images?: string[] | null;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function slugify(s: string) {
  return String(s || "")
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "")
    .replace(/\-+/g, "-");
}

function uniqOptions(values: (string | null | undefined)[]): Option[] {
  const map = new Map<string, Option>();
  for (const v of values) {
    const name = (v || "").trim();
    if (!name) continue;
    const slug = slugify(name);
    if (!map.has(slug)) map.set(slug, { id: slug, slug, name });
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function uniqGoals(values: (string[] | null | undefined)[]): Option[] {
  const set = new Set<string>();
  values.forEach((arr) => {
    (arr || []).forEach((g) => {
      const gg = String(g || "").trim();
      if (gg) set.add(gg);
    });
  });

  return Array.from(set)
    .map((name) => ({ id: slugify(name), slug: slugify(name), name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function normalizeImages(images?: string[] | null, image_url?: string | null) {
  const arr = Array.isArray(images)
    ? images.map((x) => String(x).trim()).filter(Boolean)
    : [];

  const single = String(image_url || "").trim();

  if (arr.length > 0) return arr;
  if (single) return [single];
  return [];
}

function mapDbToProduct(p: DbProduct): Product {
  const name = p.name || "";

  return {
    id: p.id,
    name,
    slug: p.slug || slugify(name),

    price: Number(p.price ?? 0),
    salePrice: p.sale_price === null ? null : Number(p.sale_price),

    inStock: p.in_stock ?? true,

    brand: p.brand || "",
    category: p.category || "",

    goals: p.goals ?? [],

    description: p.description || "",
    short: p.short || "",

    // ✅ هنا التصليح الحقيقي
    images: normalizeImages(p.images, p.image_url),
  };
}

export default function ShopPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const [openFilters, setOpenFilters] = useState(false);

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [goal, setGoal] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");

  useEffect(() => {
    setQ((sp.get("q") || "").toLowerCase());
    setCategory(sp.get("category") || "");
    setBrand(sp.get("brand") || "");
    setGoal(sp.get("goal") || "");
    setSort((sp.get("sort") as SortKey) || "featured");
  }, [sp]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setLoadErr("");

      const { data, error } = await supabase
        .from("products")
        .select(
          // ✅ أضفنا images هنا
          "id,name,slug,price,sale_price,in_stock,goals,created_at,short,description,category,brand,image_url,images"
        )
        .order("created_at", { ascending: false });

      if (error) {
        setLoadErr(error.message);
        setAllProducts([]);
        setLoading(false);
        return;
      }

      const mapped = (data as DbProduct[]).map(mapDbToProduct);
      setAllProducts(mapped);
      setLoading(false);
    }

    load();
  }, []);

  const categories = useMemo(() => uniqOptions(allProducts.map((p) => p.category || null)), [allProducts]);
  const brands = useMemo(() => uniqOptions(allProducts.map((p) => p.brand || null)), [allProducts]);
  const goals = useMemo(() => uniqGoals(allProducts.map((p) => p.goals || [])), [allProducts]);

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category) params.set("category", category);
    if (brand) params.set("brand", brand);
    if (goal) params.set("goal", goal);
    if (sort && sort !== "featured") params.set("sort", sort);

    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
    setOpenFilters(false);
  };

  const clearFilters = () => {
    setQ("");
    setCategory("");
    setBrand("");
    setGoal("");
    setSort("featured");
    router.push("/shop");
    setOpenFilters(false);
  };

  const hasAnyFilter = useMemo(() => {
    return !!(q.trim() || category || brand || goal || (sort && sort !== "featured"));
  }, [q, category, brand, goal, sort]);

  const filtered = useMemo(() => {
    let list = allProducts.filter((p) => {
      if (category && slugify(p.category || "") !== category) return false;
      if (brand && slugify(p.brand || "") !== brand) return false;
      if (goal && !p.goals.some((g: string) => slugify(g) === goal)) return false;

      const qq = q.trim();
      if (qq) {
        const hay = `${p.name} ${p.short || ""} ${p.description || ""} ${p.brand || ""} ${p.category || ""}`.toLowerCase();
        if (!hay.includes(qq)) return false;
      }
      return true;
    });

    if (sort === "price_asc") {
      list = [...list].sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    } else if (sort === "price_desc") {
      list = [...list].sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    }

    return list;
  }, [allProducts, q, category, brand, goal, sort]);

  const FiltersContent = () => (
    <div>
      <div className="grid gap-3 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label className="text-xs font-semibold text-gray-300">Search</label>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Whey, creatine, vitamins..."
            className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-gray-600"
          />
        </div>

        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-gray-300">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-2.5 text-sm text-white outline-none focus:border-gray-600"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-gray-300">Brand</label>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-2.5 text-sm text-white outline-none focus:border-gray-600"
          >
            <option value="">All</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-gray-300">Goal</label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-2.5 text-sm text-white outline-none focus:border-gray-600"
          >
            <option value="">All</option>
            {goals.map((g) => (
              <option key={g.id} value={g.slug}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-gray-300">Sort</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-2.5 text-sm text-white outline-none focus:border-gray-600"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="md:col-span-12 flex flex-wrap items-center justify-end gap-3 pt-1">
          <button type="button" onClick={clearFilters} className="text-xs font-semibold text-gray-400 hover:text-white">
            Clear filters
          </button>

          <button
            type="button"
            onClick={applyFilters}
            className="rounded-2xl bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-gray-200"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">Shop</h1>

        <div className="text-sm text-gray-300">
          {loading ? (
            "Loading..."
          ) : (
            <>
              Showing <span className="font-semibold text-white">{filtered.length}</span> products
            </>
          )}
        </div>
      </div>

      {loadErr ? (
        <div className="mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          Failed to load products: {loadErr}
        </div>
      ) : null}

      {hasAnyFilter && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="text-xs font-semibold text-gray-400">Active:</div>

          {q.trim() && (
            <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1 text-xs text-gray-200">
              q: <span className="font-semibold text-white">{q.trim()}</span>
            </span>
          )}

          {category && (
            <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1 text-xs text-gray-200">
              category: <span className="font-semibold text-white">{category}</span>
            </span>
          )}

          {brand && (
            <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1 text-xs text-gray-200">
              brand: <span className="font-semibold text-white">{brand}</span>
            </span>
          )}

          {goal && (
            <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1 text-xs text-gray-200">
              goal: <span className="font-semibold text-white">{goal}</span>
            </span>
          )}

          {sort !== "featured" && (
            <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1 text-xs text-gray-200">
              sort: <span className="font-semibold text-white">{sort}</span>
            </span>
          )}

          <button onClick={clearFilters} className="ml-auto text-xs font-semibold text-gray-400 hover:text-white">
            Clear all
          </button>
        </div>
      )}

      <div className="sticky top-[64px] z-40 mt-5 hidden md:block">
        <div className="rounded-3xl border border-gray-800 bg-gray-950/95 backdrop-blur p-4 shadow-sm">
          <FiltersContent />
        </div>
      </div>

      <div className="mt-5 md:hidden">
        <div className="rounded-3xl border border-gray-800 bg-gray-950/95 backdrop-blur p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <input
              value={q}
              readOnly
              onFocus={() => setOpenFilters(true)}
              placeholder="Search products..."
              className="w-full cursor-text rounded-2xl border border-gray-800 bg-gray-900 px-3 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-gray-600"
            />

            <button
              type="button"
              onClick={() => setOpenFilters(true)}
              className="shrink-0 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-gray-200"
            >
              Filter
            </button>
          </div>
        </div>
      </div>

      <ShopFiltersOverlay
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        values={{ q, category, brand, goal, sort }}
        setValues={{ setQ, setCategory, setBrand, setGoal, setSort }}
        onApply={applyFilters}
        onClear={clearFilters}
      />

      <ShopClient products={filtered} loading={loading} />
    </main>
  );
}
