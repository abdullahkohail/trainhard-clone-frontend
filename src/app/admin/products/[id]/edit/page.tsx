"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";

export default function AdminEditProductPage() {
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [initial, setInitial] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let mounted = true;

    async function run() {
      setLoading(true);
      setErr("");

      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          credentials: "include",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || "Failed to load product");

        // نفس فورم الداتا (تحويلات بسيطة)
        const goals = Array.isArray(data.goals) ? data.goals.join(", ") : "";
        const images = Array.isArray(data.images) ? data.images.join(", ") : "";

        const init = {
          name: data.name ?? "",
          slug: data.slug ?? "",
          price: String(data.price ?? ""),
          sale_price: data.sale_price ? String(data.sale_price) : "",
          in_stock: Boolean(data.in_stock ?? true),
          category: data.category ?? "",
          brand: data.brand ?? "",
          goals,
          short: data.short ?? "",
          description: data.description ?? "",
          image_url: data.image_url ?? "",
          images,
          how_to_use: data.how_to_use ?? "",
          best_time: data.best_time ?? "",
          warnings: data.warnings ?? "",
        };

        if (!mounted) return;
        setInitial(init);
      } catch (e: any) {
        if (!mounted) return;
        setErr(e?.message || "Failed to load product");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }

    run();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 text-white">
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">Loading…</div>
      </main>
    );
  }

  if (err || !initial) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 text-white">
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">
          <div className="text-lg font-bold">Error</div>
          <div className="mt-2 text-sm text-red-200">{err || "Not found"}</div>
        </div>
      </main>
    );
  }

  return (
    <ProductForm
      title="Edit Product"
      initialValues={initial}
      submitText="Update Product"
      onSubmit={async (payload) => {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          credentials: "include",
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || "Update failed");

        // ممكن تعمل redirect أو toast
        window.location.assign("/admin/products");
      }}
    />
  );
}
