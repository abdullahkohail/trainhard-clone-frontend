"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, brands, goals, products, type Product } from "@/lib/data";
import { egp } from "@/lib/money";

type SortKey = "featured" | "price_asc" | "price_desc";

type Props = {
  open: boolean;
  onClose: () => void;

  values: {
    q: string;
    category: string;
    brand: string;
    goal: string;
    sort: SortKey;
  };

  setValues: {
    setQ: (v: string) => void;
    setCategory: (v: string) => void;
    setBrand: (v: string) => void;
    setGoal: (v: string) => void;
    setSort: (v: SortKey) => void;
  };

  onApply: () => void;
  onClear: () => void;
};

export default function ShopFiltersOverlay({
  open,
  onClose,
  values,
  setValues,
  onApply,
  onClear,
}: Props) {
  const { q, category, brand, goal, sort } = values;
  const { setQ, setCategory, setBrand, setGoal, setSort } = setValues;

  // ✅ autocomplete UI
  const [showSug, setShowSug] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number>(-1);

  // close by ESC + lock body scroll
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const suggestions = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return [];

    const starts = products.filter((p) => p.name.toLowerCase().startsWith(qq));
    const includes = products.filter(
      (p) =>
        !p.name.toLowerCase().startsWith(qq) &&
        p.name.toLowerCase().includes(qq)
    );

    return [...starts, ...includes].slice(0, 7);
  }, [q]);

  const openSuggestion = (p: Product) => {
    // هنا بدل ما نروح لصفحة المنتج (عشان sprint 3 search/UX)
    // نخليها "Fill" ثم Apply، أو لو عايزها تروح للمنتج قولّي.
    setQ(p.name);
    setShowSug(false);
    setActiveIdx(-1);
  };

  const applyAndClose = () => {
    setShowSug(false);
    setActiveIdx(-1);
    onApply();
  };

  const clearAndClose = () => {
    setShowSug(false);
    setActiveIdx(-1);
    onClear();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999] md:hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur"
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto max-w-6xl px-3 pb-3">
          <div className="overflow-hidden rounded-t-3xl border border-gray-800 bg-gray-950 shadow-2xl">
            {/* Handle */}
            <div className="flex items-center justify-between border-b border-gray-800 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-10 rounded-full bg-gray-700" />
                <div className="text-sm font-semibold text-white">
                  Search & Filters
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="text-xs font-semibold text-gray-300 hover:text-white"
              >
                Close
              </button>
            </div>

            {/* Content scroll */}
            <div className="max-h-[78vh] overflow-y-auto p-4">
              <div className="grid gap-3">
                {/* Search + suggestions */}
                <div>
                  <label className="text-xs font-semibold text-gray-300">
                    Search
                  </label>

                  <div className="relative">
                    <input
                      value={q}
                      onChange={(e) => {
                        setQ(e.target.value);
                        setShowSug(true);
                        setActiveIdx(-1);
                      }}
                      onFocus={() => {
                        if (q.trim()) setShowSug(true);
                      }}
                      onBlur={() => setTimeout(() => setShowSug(false), 120)}
                      onKeyDown={(e) => {
                        if (!showSug || suggestions.length === 0) return;

                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setActiveIdx((x) =>
                            Math.min(x + 1, suggestions.length - 1)
                          );
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setActiveIdx((x) => Math.max(x - 1, 0));
                        } else if (e.key === "Enter") {
                          if (activeIdx >= 0 && suggestions[activeIdx]) {
                            e.preventDefault();
                            openSuggestion(suggestions[activeIdx]);
                          }
                        }
                      }}
                      autoFocus
                      placeholder="Whey, creatine, vitamins..."
                      className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-gray-600"
                    />

                    {showSug && suggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-gray-800 bg-gray-950 shadow-xl">
                        {suggestions.map((p, i) => (
                          <button
                            type="button"
                            key={p.id}
                            className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${
                              i === activeIdx ? "bg-gray-900" : "bg-transparent"
                            } hover:bg-gray-900`}
                            onMouseEnter={() => setActiveIdx(i)}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => openSuggestion(p)}
                          >
                            <div className="h-10 w-10 overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
                              <img
                                src={p.images?.[0] || ""}
                                alt={p.name}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-white">
                                {p.name}
                              </div>
                              <div className="text-xs text-gray-400">
                                {p.salePrice ? (
                                  <>
                                    <span className="font-semibold text-white">
                                      {egp(p.salePrice)}
                                    </span>{" "}
                                    <span className="line-through">
                                      {egp(p.price)}
                                    </span>
                                  </>
                                ) : (
                                  <span className="font-semibold text-white">
                                    {egp(p.price)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <span className="rounded-xl border border-gray-800 bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white">
                              Fill
                            </span>
                          </button>
                        ))}

                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={applyAndClose}
                          className="w-full border-t border-gray-800 bg-gray-950 px-3 py-2.5 text-left text-xs font-semibold text-gray-300 hover:bg-gray-900"
                        >
                          Search for:{" "}
                          <span className="text-white">{q.trim()}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-semibold text-gray-300">
                    Category
                  </label>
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

                {/* Brand */}
                <div>
                  <label className="text-xs font-semibold text-gray-300">
                    Brand
                  </label>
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

                {/* Goal */}
                <div>
                  <label className="text-xs font-semibold text-gray-300">
                    Goal
                  </label>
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

                {/* Sort */}
                <div>
                  <label className="text-xs font-semibold text-gray-300">
                    Sort
                  </label>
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

                {/* Buttons */}
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={clearAndClose}
                    className="flex-1 rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800"
                  >
                    Clear
                  </button>

                  <button
                    type="button"
                    onClick={applyAndClose}
                    className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200"
                  >
                    Apply
                  </button>
                </div>

                <div className="pt-1 text-xs text-gray-500">
                  Tip: Use ↑ ↓ then Enter to pick suggestion quickly.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Safe area spacer */}
        <div className="h-2" />
      </div>
    </div>
  );
}
