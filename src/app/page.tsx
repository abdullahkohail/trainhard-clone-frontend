import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import BrandsStrip from "@/components/BrandsStrip";

import ProductCard from "@/components/ProductCard";
import TrustBar from "@/components/TrustBar";
import PaymentMethods from "@/components/PaymentMethods";

import type { Product } from "@/lib/product";

type DbProduct = {
  id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  sale_price: number | null;
  in_stock: boolean | null;
  image_url: string | null;
  created_at: string | null;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function mapDbToProduct(p: DbProduct): Product {
  const img = String(p.image_url ?? "").trim();

  return {
    id: p.id,
    name: p.name ?? "",
    slug: p.slug ?? "",
    price: Number(p.price ?? 0),
    salePrice: p.sale_price === null ? undefined : Number(p.sale_price),
    inStock: Boolean(p.in_stock ?? true),
    images: img ? [img] : ["/placeholder.png"],
    short: "",
    description: "",
    category: "",
    brand: "",
    goals: [],
    variants: [],
  } as Product;
}

export default async function HomePage() {
  // 🔐 مؤقت – بعدين نربطه بالـ auth الحقيقي
  const isLoggedIn = false;

  const { data, error } = await supabase
    .from("products")
    .select("id,name,slug,price,sale_price,in_stock,image_url,created_at")
    .order("created_at", { ascending: false });

  const allProducts = (data || []) as DbProduct[];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-gray-800 bg-gradient-to-br from-gray-950 via-gray-900 to-black p-8 shadow-sm">
        {/* glow */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            {/* 🎁 Welcome Discount */}
            {!isLoggedIn && (
              <div className="mb-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-gray-700 bg-black/50 px-4 py-1.5 text-xs text-gray-200">
                🎁
                <span>
                  Welcome discount:
                  <b className="ml-1 text-white">10% OFF</b> on account creation
                </span>

                <Link
                  href="/register"
                  className="ml-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-black hover:bg-gray-200"
                >
                  Create Account
                </Link>
              </div>
            )}

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Real Supplements. Real Results.
            </h1>

            <p className="mt-3 max-w-xl text-sm text-gray-300 md:text-base">
              Supplements, vitamins, and performance essentials — delivered fast.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-gray-200"
              >
                Shop Now
              </Link>
            </div>
          </div>

          {/* right small stats */}
          <div className="grid w-full max-w-sm grid-cols-2 gap-3">
            <div className="rounded-2xl border border-gray-800 bg-black/40 p-4">
              <div className="text-xs text-gray-400">Delivery</div>
              <div className="mt-1 text-lg font-bold text-white">Fast</div>
            </div>
            <div className="rounded-2xl border border-gray-800 bg-black/40 p-4">
              <div className="text-xs text-gray-400">Products</div>
              <div className="mt-1 text-lg font-bold text-white">Original</div>
            </div>
          </div>
        </div>

        {/* ✅ Trust + Payment (داخل الـ Hero) */}
        <div className="relative mt-6">
          <TrustBar compact />
          <PaymentMethods variant="mini" className="mt-3" />
        </div>
      </section>

      <BrandsStrip />

      {/* ✅ All Products بدل Best Sellers */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">All Products</h2>
          <Link href="/shop" className="text-sm font-semibold text-gray-300 hover:text-white">
            View all
          </Link>
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
            Failed to load products: {error.message}
          </div>
        ) : allProducts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-gray-800 bg-gray-950 p-4 text-sm text-gray-300">
            No products found.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allProducts.map((p) => (
              <ProductCard key={p.id} p={mapDbToProduct(p)} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
