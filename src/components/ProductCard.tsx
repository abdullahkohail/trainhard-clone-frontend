"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import type { Product } from "@/lib/product";
import { egp } from "@/lib/money";
import { useCart } from "@/store/cart";

export default function ProductCard({ p }: { p: Product }) {
  const add = useCart((s) => s.add);
  const [adding, setAdding] = useState(false);

  const price = p.salePrice ?? p.price;
  const hasSale = !!p.salePrice;

  const img = useMemo(() => {
    return (p.images?.length ? p.images[0] : "") || "/placeholder.png";
  }, [p.images]);

  const handleAdd = async () => {
    if (!p.inStock) return;
    setAdding(true);
    add(p, 1);
    setTimeout(() => setAdding(false), 400);
  };

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-gray-800 bg-gray-950 shadow-sm">
      {/* Image */}
      <Link href={`/product/${p.slug}`} className="relative block">
        <div className="aspect-[4/3] w-full overflow-hidden border-b border-gray-800 bg-black/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img}
            alt={p.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </div>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex gap-2">
          {hasSale && (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-black">
              SALE
            </span>
          )}
          {!p.inStock && (
            <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
              OUT
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Name */}
        <Link href={`/product/${p.slug}`}>
          <div className="line-clamp-2 min-h-[44px] text-sm font-semibold text-white">
            {p.name}
          </div>
        </Link>

        {/* Price */}
        <div className="mt-2">
          {hasSale ? (
            <div className="flex items-center gap-2">
              <div className="text-base font-extrabold text-white">{egp(price)}</div>
              <div className="text-xs text-gray-500 line-through">{egp(p.price)}</div>
            </div>
          ) : (
            <div className="text-base font-extrabold text-white">{egp(price)}</div>
          )}
        </div>

        {/* Optional short */}
        <div className="mt-1 line-clamp-1 text-xs text-gray-400">{p.short || ""}</div>

        {/* Actions pinned to bottom */}
        <div className="mt-auto pt-4">
          <div className="flex gap-2">
            <button
              disabled={!p.inStock || adding}
              onClick={handleAdd}
              className="flex-1 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-40"
            >
              {adding ? "Added ✅" : "Add to cart"}
            </button>

            <Link
              href={`/product/${p.slug}`}
              className="rounded-2xl border border-gray-800 bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
