"use client";

import { useMemo, useState } from "react";

type FormData = {
  name: string;
  slug: string;
  price: string;
  sale_price: string;
  in_stock: boolean;
  category: string;
  brand: string;
  goals: string; // comma separated
  short: string;
  description: string;

  image_url: string; // main
  images: string; // comma separated urls

  how_to_use: string;
  best_time: string;
  warnings: string;
};

function toFormData(initial?: Partial<FormData>): FormData {
  return {
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    price: initial?.price ?? "",
    sale_price: initial?.sale_price ?? "",
    in_stock: initial?.in_stock ?? true,
    category: initial?.category ?? "",
    brand: initial?.brand ?? "",
    goals: initial?.goals ?? "",
    short: initial?.short ?? "",
    description: initial?.description ?? "",
    image_url: initial?.image_url ?? "",
    images: initial?.images ?? "",
    how_to_use: initial?.how_to_use ?? "",
    best_time: initial?.best_time ?? "",
    warnings: initial?.warnings ?? "",
  };
}

export default function ProductForm({
  title,
  initialValues,
  onSubmit,
  submitText = "Save",
}: {
  title: string;
  initialValues?: Partial<FormData>;
  onSubmit: (payload: any) => Promise<void>;
  submitText?: string;
}) {
  const [form, setForm] = useState<FormData>(() => toFormData(initialValues));
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const payload = useMemo(() => {
    const price = Number(form.price || 0);
    const sale_price = form.sale_price ? Number(form.sale_price) : null;

    const goalsArr = form.goals
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const imagesArr = form.images
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      name: form.name.trim(),
      slug: form.slug.trim(),
      price,
      sale_price,
      in_stock: form.in_stock,
      category: form.category.trim(),
      brand: form.brand.trim(),
      goals: goalsArr,
      short: form.short.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim() || null,
      images: imagesArr.length ? imagesArr : null,
      how_to_use: form.how_to_use.trim() || null,
      best_time: form.best_time.trim() || null,
      warnings: form.warnings.trim() || null,
    };
  }, [form]);

  const submit = async () => {
    if (loading) return;
    setErr("");
    setLoading(true);
    try {
      await onSubmit(payload);
    } catch (e: any) {
      setErr(e?.message || "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-white">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold">{title}</h1>
        </div>

        {err ? (
          <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
            {err}
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Name">
            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="Product name"
            />
          </Field>

          <Field label="Slug">
            <input
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="e.g. whey-gold-standard"
            />
          </Field>

          <Field label="Price (EGP)">
            <input
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="0"
            />
          </Field>

          <Field label="Sale Price (optional)">
            <input
              value={form.sale_price}
              onChange={(e) => setForm((p) => ({ ...p, sale_price: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="leave empty if none"
            />
          </Field>

          <Field label="Category">
            <input
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="e.g. Protein"
            />
          </Field>

          <Field label="Brand">
            <input
              value={form.brand}
              onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="e.g. Optimum Nutrition"
            />
          </Field>

          <Field label="Goals (comma separated)">
            <input
              value={form.goals}
              onChange={(e) => setForm((p) => ({ ...p, goals: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="muscle, recovery, strength"
            />
          </Field>

          <Field label="In Stock">
            <div className="flex items-center gap-3 rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3">
              <input
                type="checkbox"
                checked={form.in_stock}
                onChange={(e) => setForm((p) => ({ ...p, in_stock: e.target.checked }))}
                className="h-4 w-4"
              />
              <span className="text-sm text-gray-200">Available</span>
            </div>
          </Field>

          <Field label="Main Image URL">
            <input
              value={form.image_url}
              onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="https://..."
            />
          </Field>

          <Field label="Images URLs (comma separated)">
            <input
              value={form.images}
              onChange={(e) => setForm((p) => ({ ...p, images: e.target.value }))}
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              placeholder="url1, url2, url3"
            />
          </Field>

          <Field label="Short">
            <textarea
              value={form.short}
              onChange={(e) => setForm((p) => ({ ...p, short: e.target.value }))}
              className="min-h-[90px] w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none md:col-span-2"
              placeholder="Short summary..."
            />
          </Field>

          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="min-h-[140px] w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none md:col-span-2"
              placeholder="Full description..."
            />
          </Field>

          <Field label="How to use">
            <textarea
              value={form.how_to_use}
              onChange={(e) => setForm((p) => ({ ...p, how_to_use: e.target.value }))}
              className="min-h-[110px] w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none md:col-span-2"
            />
          </Field>

          <Field label="Best time">
            <textarea
              value={form.best_time}
              onChange={(e) => setForm((p) => ({ ...p, best_time: e.target.value }))}
              className="min-h-[110px] w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none md:col-span-2"
            />
          </Field>

          <Field label="Warnings">
            <textarea
              value={form.warnings}
              onChange={(e) => setForm((p) => ({ ...p, warnings: e.target.value }))}
              className="min-h-[110px] w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none md:col-span-2"
            />
          </Field>
        </div>

        <button
          onClick={submit}
          disabled={loading || !form.name.trim() || !form.slug.trim()}
          className="mt-6 w-full rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-50"
        >
          {loading ? "Saving..." : submitText}
        </button>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm font-semibold text-gray-200">{label}</div>
      {children}
    </div>
  );
}
