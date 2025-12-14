import Link from "next/link";
import type { DbProduct } from "@/lib/supabase/public";

export default function ShopProductCard({ p }: { p: DbProduct }) {
  const img = p.image_url || "https://via.placeholder.com/600x600?text=Product";
  const hasSale = (p.sale_price ?? 0) > 0;

  const price = p.price ?? 0;
  const sale = p.sale_price ?? 0;

  return (
    <div className="rounded-2xl border border-gray-800 bg-black/30 p-4">
      <div className="aspect-square overflow-hidden rounded-xl border border-gray-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={p.name || "Product"} className="h-full w-full object-cover" />
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">{p.name || "Unnamed product"}</p>
          <p className="mt-1 line-clamp-2 text-sm text-gray-300">
            {p.short || ""}
          </p>

          <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-300">
            {p.brand ? (
              <span className="rounded-full border border-gray-700 px-2 py-1">
                {p.brand}
              </span>
            ) : null}
            {p.category ? (
              <span className="rounded-full border border-gray-700 px-2 py-1">
                {p.category}
              </span>
            ) : null}
            {p.in_stock === false ? (
              <span className="rounded-full border border-red-500/40 px-2 py-1 text-red-300">
                Out of stock
              </span>
            ) : (
              <span className="rounded-full border border-emerald-500/30 px-2 py-1 text-emerald-300">
                In stock
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          {hasSale ? (
            <>
              <p className="text-lg font-semibold">{sale} EGP</p>
              <p className="text-sm text-gray-400 line-through">{price} EGP</p>
            </>
          ) : (
            <p className="text-lg font-semibold">{price} EGP</p>
          )}
        </div>
      </div>

      {/* لو عندك صفحة منتج لاحقًا */}
      <div className="mt-4">
        <Link
          href={p.slug ? `/product/${p.slug}` : "/shop"}
          className="inline-flex w-full justify-center rounded-xl bg-emerald-500 px-4 py-2 font-medium text-black"
        >
          View
        </Link>
      </div>
    </div>
  );
}
