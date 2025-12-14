"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Product = {
  id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  sale_price: number | null;
  in_stock: boolean | null;
  short: string | null;
  description: string | null;
  category: string | null;
  brand: string | null;
  goals: string[] | null;

  // ✅ الجديد
  images: string[] | null;

  // ✅ compat (لسه موجود)
  image_url: string | null;
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "")
    .replace(/\-+/g, "-");
}

async function safeJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const [p, setP] = useState<Product>({
    id: "",
    name: "",
    slug: "",
    price: 0,
    sale_price: null,
    in_stock: true,
    short: "",
    description: "",
    category: "",
    brand: "",
    goals: [],
    images: [],
    image_url: "",
  });

  const goalsText = useMemo(() => (p.goals ? p.goals.join(", ") : ""), [p.goals]);

  // ✅ نجيب المنتج من API الأدمن
  useEffect(() => {
    async function load() {
      setErr("");
      setLoading(true);

      try {
        // مفيش GET by id في الـ API اللي كتبناه قبل كده،
        // فبنجيب list ونفلتر (سريع كفاية حاليًا)
        const res = await fetch("/api/admin/products", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          const j = await safeJson(res);
          if (res.status === 401) {
            router.replace("/admin/login");
            return;
          }
          throw new Error(j?.error || "Failed to load products");
        }

        const j = await res.json();
        const found = (j?.products || []).find((x: any) => String(x.id) === String(id));

        if (!found) {
          setErr("Product not found");
          setLoading(false);
          return;
        }

        setP({
          id: found.id,
          name: found.name ?? "",
          slug: found.slug ?? "",
          price: found.price ?? 0,
          sale_price: found.sale_price ?? null,
          in_stock: found.in_stock ?? true,
          short: found.short ?? "",
          description: found.description ?? "",
          category: found.category ?? "",
          brand: found.brand ?? "",
          goals: found.goals ?? [],
          images: found.images ?? [],
          image_url: found.image_url ?? "",
        });

        setLoading(false);
      } catch (e: any) {
        setErr(e?.message || "Failed to load");
        setLoading(false);
      }
    }

    if (id) load();
  }, [id, router]);

  // ✅ رفع صورة (يرجع url) وبعدين نضيفها لـ images[]
  async function uploadOne(file: File) {
    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      credentials: "include",
      body: fd,
    });

    if (!res.ok) {
      const j = await safeJson(res);
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      throw new Error(j?.error || "Upload failed");
    }

    const j = await res.json();
    const url = String(j?.url || "");
    if (!url) throw new Error("Upload returned empty url");

    setP((prev) => {
      const cur = Array.isArray(prev.images) ? prev.images : [];
      return { ...prev, images: [...cur, url] };
    });
  }

  // ✅ حفظ التعديلات (PATCH)
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);

    try {
      const payload: Partial<Product> = {
        name: (p.name || "").trim(),
        slug: (p.slug || "").trim(),
        price: Number(p.price || 0),
        sale_price:
          p.sale_price === null || (p.sale_price as any) === ""
            ? null
            : Number(p.sale_price),
        in_stock: !!p.in_stock,
        short: p.short ? String(p.short) : null,
        description: p.description ? String(p.description) : null,
        category: p.category ? String(p.category) : null,
        brand: p.brand ? String(p.brand) : null,
        goals: p.goals || [],
        images: Array.isArray(p.images) ? p.images : [],
      };

      if (!payload.slug) payload.slug = slugify(payload.name || "");

      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const j = await safeJson(res);
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        throw new Error(j?.error || "Failed to save");
      }

      router.push("/admin/products");
    } catch (e: any) {
      setErr(e?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 text-white">
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">
          Loading...
        </div>
      </main>
    );
  }

  const mainImg =
    (p.images && p.images.length ? p.images[0] : null) || p.image_url || "";

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-white">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold">Edit Product</h1>

          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="inline-flex rounded-2xl border border-gray-800 bg-gray-900 px-4 py-2 text-sm font-semibold hover:bg-gray-800"
          >
            ← Back
          </button>
        </div>

        {/* Error */}
        {err ? (
          <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
            {err}
          </div>
        ) : null}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <Field label="Name">
            <input
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              value={p.name ?? ""}
              onChange={(e) => setP({ ...p, name: e.target.value })}
              required
              placeholder="Product name"
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Slug">
              <input
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
                value={p.slug ?? ""}
                onChange={(e) => setP({ ...p, slug: e.target.value })}
                placeholder="centrum-women-multigummies"
              />
              <button
                type="button"
                onClick={() => setP({ ...p, slug: slugify(p.name || "") })}
                className="mt-2 inline-flex text-xs font-semibold text-gray-300 hover:text-white"
              >
                Generate from name
              </button>
            </Field>

            <Field label="In stock">
              <select
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
                value={p.in_stock ? "true" : "false"}
                onChange={(e) => setP({ ...p, in_stock: e.target.value === "true" })}
              >
                <option value="true">TRUE</option>
                <option value="false">FALSE</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Price">
              <input
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
                inputMode="numeric"
                value={String(p.price ?? 0)}
                onChange={(e) => setP({ ...p, price: Number(e.target.value || 0) })}
                required
              />
            </Field>

            <Field label="Sale price (optional)">
              <input
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
                inputMode="numeric"
                value={p.sale_price === null ? "" : String(p.sale_price)}
                onChange={(e) =>
                  setP({
                    ...p,
                    sale_price: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Category">
              <input
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
                value={p.category ?? ""}
                onChange={(e) => setP({ ...p, category: e.target.value })}
                placeholder="Supplements"
              />
            </Field>

            <Field label="Brand">
              <input
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
                value={p.brand ?? ""}
                onChange={(e) => setP({ ...p, brand: e.target.value })}
                placeholder="Centrum"
              />
            </Field>
          </div>

          <Field label="Short">
            <textarea
              className="min-h-[90px] w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              rows={2}
              value={p.short ?? ""}
              onChange={(e) => setP({ ...p, short: e.target.value })}
              placeholder="Short summary..."
            />
          </Field>

          <Field label="Description">
            <textarea
              className="min-h-[140px] w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              rows={5}
              value={p.description ?? ""}
              onChange={(e) => setP({ ...p, description: e.target.value })}
              placeholder="Full description..."
            />
          </Field>

          <Field label="Goals (comma separated)">
            <input
              className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
              value={goalsText}
              onChange={(e) =>
                setP({
                  ...p,
                  goals: e.target.value
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
                })
              }
              placeholder="women, multivitamin, gummies"
            />
          </Field>

          {/* ✅ الصور المتعددة */}
          <div className="mt-2 rounded-3xl border border-gray-800 bg-black/30 p-5">
            <div className="text-sm font-semibold text-gray-200">Images (multiple)</div>

            {mainImg ? (
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mainImg}
                  alt="Main image"
                  className="h-16 w-16 rounded-2xl border border-gray-800 object-cover"
                />
                <p className="text-xs text-gray-400 break-all">
                  Main = images[0] (fallback: image_url)
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-400">No images yet.</p>
            )}

            <div className="mt-4">
              <input
                type="file"
                accept="image/*"
                className="block w-full text-sm text-gray-300 file:mr-4 file:rounded-2xl file:border-0 file:bg-gray-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-gray-800"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  uploadOne(f).catch((x: any) => setErr(x?.message || "Upload failed"));
                  e.currentTarget.value = "";
                }}
              />
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Upload adds a new image to <b>images[]</b>. You can remove with ❌.
            </p>

            {/* thumbnails */}
            <div className="mt-4 flex flex-wrap gap-2">
              {(p.images || []).map((img) => (
                <div key={img} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt="Product"
                    className="h-20 w-20 rounded-2xl border border-gray-800 object-cover"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setP((prev) => ({
                        ...prev,
                        images: (prev.images || []).filter((x) => x !== img),
                      }))
                    }
                    className="absolute -right-2 -top-2 rounded-full border border-red-500/40 bg-red-500/20 px-2 py-1 text-xs text-red-200"
                    title="Remove"
                  >
                    ❌
                  </button>

                  {p.images?.[0] === img && (
                    <div className="absolute bottom-1 left-1 rounded-md bg-black/60 px-2 py-0.5 text-[10px] text-white">
                      Main
                    </div>
                  )}
                </div>
              ))}
            </div>

            {(p.images || []).length > 1 ? (
              <div className="mt-3 text-xs text-gray-500">
                Tip: لو عايز صورة تبقى Main: امسح الصور وارجع ارفع بالترتيب أو اعمل reorder بعدين.
              </div>
            ) : null}
          </div>

          {/* Actions */}
          <div className="pt-2">
            <button
              disabled={saving}
              className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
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
