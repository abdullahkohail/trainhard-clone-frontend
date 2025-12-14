"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

import type { Product } from "@/lib/product";
import { egp } from "@/lib/money";
import { useCart } from "@/store/cart";

import ProductBadges from "@/components/ProductBadges";
import TrustBar from "@/components/TrustBar";
import PaymentMethods from "@/components/PaymentMethods";
import { whatsappLink } from "@/lib/trust";
import ProductCard from "@/components/ProductCard";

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

  images?: string[] | null;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function mapDbToProduct(db: DbProduct): Product {
  const cleanImageUrl = String(db.image_url ?? "").trim();

  const imagesFromArray = Array.isArray(db.images)
    ? db.images.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const images =
    imagesFromArray.length > 0
      ? imagesFromArray
      : cleanImageUrl
      ? [cleanImageUrl]
      : ["/placeholder.png"];

  return {
    id: db.id,
    name: db.name ?? "Unnamed product",
    slug: db.slug ?? "",
    price: db.price ?? 0,
    salePrice: db.sale_price ?? undefined,
    inStock: db.in_stock ?? true,
    goals: db.goals ?? [],
    short: db.short ?? "",
    description: db.description ?? "",
    category: db.category ?? "",
    brand: db.brand ?? "",
    images,
    variants: [],
  } as Product;
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const add = useCart((s) => s.add);

  const [loading, setLoading] = useState(true);
  const [p, setP] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [notFound, setNotFound] = useState(false);

  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);

  const clampQty = (n: number) => Math.max(1, Math.min(99, n));

  useEffect(() => {
    let mounted = true;

    async function run() {
      setLoading(true);
      setNotFound(false);
      setP(null);
      setRelated([]);
      setImg(0);

      // 1) Fetch product by slug
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (!mounted) return;

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const mapped = mapDbToProduct(data as DbProduct);
      setP(mapped);

      // 2) Related products (by category + brand)
      const category = (data as DbProduct).category ?? "";
      const brand = (data as DbProduct).brand ?? "";

      const baseQuery = supabase.from("products").select("*").neq("slug", slug);

      let relQuery = baseQuery;

      if (category && brand) {
        relQuery = relQuery.or(`category.eq.${category},brand.eq.${brand}`);
      } else if (category) {
        relQuery = relQuery.eq("category", category);
      } else if (brand) {
        relQuery = relQuery.eq("brand", brand);
      } else {
        relQuery = relQuery.order("created_at", { ascending: false });
      }

      const { data: relData } = await relQuery.limit(6);

      if (!mounted) return;

      const relMapped = (relData ?? [])
        .map((x) => mapDbToProduct(x as DbProduct))
        .filter((x) => x.slug && x.slug !== mapped.slug);

      setRelated(relMapped.slice(0, 6));
      setLoading(false);
    }

    run();

    return () => {
      mounted = false;
    };
  }, [slug]);

  const unitPrice = useMemo(() => {
    if (!p) return 0;
    return p.salePrice ?? p.price;
  }, [p]);

  const hasSale = useMemo(() => {
    if (!p) return false;
    return Boolean(p.salePrice && p.salePrice !== p.price);
  }, [p]);

  const inStock = p?.inStock ?? false;

  // ✅ Description only
  const descriptionText = p?.description || p?.short || "No description available.";

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 text-white">
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">
          Loading product…
        </div>
      </main>
    );
  }

  if (notFound || !p) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 text-white">
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">
          <div className="text-lg font-bold">Product not found</div>
          <Link
            href="/shop"
            className="mt-4 inline-flex rounded-2xl border border-gray-800 bg-gray-900 px-4 py-2 text-sm font-semibold hover:bg-gray-800"
          >
            ← Back to Shop
          </Link>
        </div>
      </main>
    );
  }

  const activeSrc = p.images?.[img] || p.images?.[0] || "/placeholder.png";

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* ✅ Back to shop */}
      <div className="mb-4">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900"
        >
          ← Back to Shop
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* LEFT: images */}
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-4 shadow-sm">
          <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-gray-800">
            <Image
              src={activeSrc}
              alt={p.name}
              fill
              className="object-contain object-center"
            />
          </div>

          <div className="mt-3 flex gap-2">
            {p.images.map((src, i) => (
              <button
                key={`${src}-${i}`}
                onClick={() => setImg(i)}
                className={`relative h-16 w-16 overflow-hidden rounded-xl border ${
                  img === i ? "border-white" : "border-gray-800"
                }`}
              >
                <Image src={src} alt={`${p.name}-${i}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: info */}
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 shadow-sm text-white">
          <h1 className="text-2xl font-extrabold">{p.name}</h1>
          {!!p.short && <p className="mt-2 text-sm text-gray-300">{p.short}</p>}

          <ProductBadges variant="page" className="mt-3" />

          {/* Price */}
          <div className="mt-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl font-extrabold">{egp(unitPrice)}</span>
              {hasSale && (
                <span className="text-sm text-gray-500 line-through">{egp(p.price)}</span>
              )}
            </div>

            <div className="mt-2 text-sm">
              {inStock ? (
                <span className="font-semibold text-green-400">In stock</span>
              ) : (
                <span className="font-semibold text-red-400">Out of stock</span>
              )}
            </div>
          </div>

          <TrustBar compact className="mt-5" />
          <PaymentMethods variant="mini" className="mt-3" />

          {/* ✅ Quantity selector */}
          <div className="mt-6">
            <div className="text-sm font-semibold text-gray-200">Quantity</div>

            <div className="mt-3 inline-flex items-center rounded-2xl border border-gray-800 bg-gray-900">
              <button
                onClick={() => setQty((x) => clampQty(x - 1))}
                className="rounded-l-2xl px-4 py-2 text-lg font-bold text-white hover:bg-gray-800"
              >
                −
              </button>

              <input
                value={qty}
                onChange={(e) => setQty(clampQty(Number(e.target.value || 1)))}
                className="w-16 bg-transparent text-center text-sm font-semibold text-white outline-none"
              />

              <button
                onClick={() => setQty((x) => clampQty(x + 1))}
                className="rounded-r-2xl px-4 py-2 text-lg font-bold text-white hover:bg-gray-800"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to cart */}
          <button
            disabled={!inStock}
            onClick={() => add(p, qty, { unitPrice })}
            className="mt-6 w-full rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-40"
          >
            Add to cart
          </button>

          {/* WhatsApp */}
          <a
            href={whatsappLink(`Hi VitaCore 👋 I have a question about: ${p.name}`)}
            className="mt-3 inline-flex w-full items-center justify-center rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Ask about this product (WhatsApp)
          </a>

          {/* ✅ Description box بدل Tabs */}
          <div className="mt-6 rounded-2xl border border-gray-800 bg-black/30 p-4">
            <h3 className="mb-2 text-sm font-semibold text-white">Description</h3>
            <p className="text-sm text-gray-300 leading-relaxed">{descriptionText}</p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Related Products</h2>
            <Link href="/shop" className="text-sm font-semibold text-gray-300 hover:text-white">
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((x) => (
              <ProductCard key={x.id} p={x} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
