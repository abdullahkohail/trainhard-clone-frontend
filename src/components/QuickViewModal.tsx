"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Product } from "@/lib/product";
import { egp } from "@/lib/money";
import { useCart } from "@/store/cart";

type Props = {
  open: boolean;
  onClose: () => void;
  product: Product | null;
};

export default function QuickViewModal({ open, onClose, product }: Props) {
  const add = useCart((s) => s.add);
  const [img, setImg] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    setImg(0);
  }, [product?.id]);

  const price = useMemo(() => {
    if (!product) return 0;
    return product.salePrice ?? product.price;
  }, [product]);

  const hasSale = !!product?.salePrice;

  if (!open || !product) return null;

  const activeSrc = product.images?.[img] || product.images?.[0] || "/placeholder.png";

  return (
    <div className="fixed inset-0 z-[999]">
      <div className="absolute inset-0 bg-black/70 backdrop-blur" onClick={onClose} />

      <div className="relative mx-auto mt-16 max-w-4xl px-4">
        <div className="rounded-3xl border border-gray-800 bg-gray-950 shadow-xl">
          <div className="flex items-center justify-between border-b border-gray-800 px-5 py-4">
            <div className="text-sm font-semibold text-white">View Details</div>

            <button
              onClick={onClose}
              className="rounded-xl p-2 hover:bg-gray-900"
              aria-label="Close"
            >
              <X className="h-5 w-5 text-white" />
            </button>
          </div>

          <div className="grid gap-6 p-5 lg:grid-cols-2">
            {/* LEFT images */}
            <div className="rounded-3xl border border-gray-800 bg-black/30 p-4">
              <div className="relative overflow-hidden rounded-2xl border border-gray-800">
                <div className="aspect-[4/3] w-full">
                  <img
                    src={activeSrc}
                    alt={product.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>

                {hasSale && (
                  <div className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-black">
                    SALE
                  </div>
                )}
                {!product.inStock && (
                  <div className="absolute inset-0 grid place-items-center bg-black/60">
                    <div className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black">
                      OUT OF STOCK
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3 flex gap-2">
                {(product.images || []).slice(0, 6).map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    onClick={() => setImg(i)}
                    className={`h-14 w-14 overflow-hidden rounded-xl border ${
                      img === i ? "border-white" : "border-gray-800"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${product.name}-${i}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT info */}
            <div className="text-white">
              <div className="text-xl font-extrabold">{product.name}</div>
              <div className="mt-2 text-sm text-gray-300">{product.short || ""}</div>

              <div className="mt-4">
                {hasSale ? (
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-extrabold">{egp(price)}</span>
                    <span className="text-sm text-gray-500 line-through">
                      {egp(product.price)}
                    </span>
                  </div>
                ) : (
                  <span className="text-2xl font-extrabold">{egp(price)}</span>
                )}

                <div className="mt-2 text-sm">
                  {product.inStock ? (
                    <span className="font-semibold text-green-400">In stock</span>
                  ) : (
                    <span className="font-semibold text-red-400">Out of stock</span>
                  )}
                </div>
              </div>

              <button
                disabled={!product.inStock}
                onClick={() => add(product, 1)}
                className="mt-5 w-full rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-40"
              >
                Add to cart
              </button>

              <Link
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="mt-3 block w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-gray-800"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
