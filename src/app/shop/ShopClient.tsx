"use client";

import type { Product } from "@/lib/product";
import ProductCard from "@/components/ProductCard";

export default function ShopClient({
  products,
  loading,
}: {
  products: Product[];
  loading: boolean;
}) {
  return (
    <section className="mt-6">
      {loading ? (
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-10 text-center">
          <div className="text-lg font-bold text-white">Loading products...</div>
          <div className="mt-2 text-sm text-gray-400">Please wait.</div>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-10 text-center">
          <div className="text-lg font-bold text-white">No products found</div>
          <div className="mt-2 text-sm text-gray-400">
            Try clearing filters or searching with different keywords.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}
