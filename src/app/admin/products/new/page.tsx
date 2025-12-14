"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type UploadItem = {
  file: File;
  preview: string; // objectURL
  status: "idle" | "uploading" | "done" | "error";
  url?: string;
  error?: string;
};

type FormState = {
  name: string;
  slug: string;
  price: string;
  sale_price: string;
  in_stock: boolean;
  brand: string;
  category: string;
  goalsText: string; // comma separated
  short: string;
  description: string;
};

function slugify(s: string) {
  return String(s || "")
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

export default function AdminNewProductPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    name: "",
    slug: "",
    price: "",
    sale_price: "",
    in_stock: true,
    brand: "",
    category: "",
    goalsText: "",
    short: "",
    description: "",
  });

  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const uploadsRef = useRef<UploadItem[]>([]);
  uploadsRef.current = uploads;

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const canSubmit = useMemo(() => {
    const nameOk = form.name.trim().length > 0;
    const priceOk = Number(form.price || 0) > 0;
    return nameOk && priceOk && !saving;
  }, [form.name, form.price, saving]);

  const uploadedUrls = useMemo(() => {
    return uploads
      .filter((u) => u.status === "done" && u.url)
      .map((u) => u.url!) as string[];
  }, [uploads]);

  const totalSelected = uploads.length;
  const totalUploaded = uploadedUrls.length;

  const setField = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((s) => ({ ...s, [k]: v }));

  // ✅ add files (append) + max 8 images + allow select same file again
  function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return;

    const next: UploadItem[] = list.map((f) => ({
      file: f,
      preview: URL.createObjectURL(f),
      status: "idle",
    }));

    setUploads((prev) => [...prev, ...next].slice(0, 8));
  }

  function removeUpload(idx: number) {
    setUploads((prev) => {
      const item = prev[idx];
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((_, i) => i !== idx);
    });
  }

  function clearUploads() {
    uploadsRef.current.forEach((u) => u.preview && URL.revokeObjectURL(u.preview));
    setUploads([]);
  }

  async function uploadOne(idx: number) {
    // ✅ get latest item from ref (avoid stale state)
    const current = uploadsRef.current;
    const item = current[idx];
    if (!item?.file) return;

    setUploads((prev) =>
      prev.map((u, i) => (i === idx ? { ...u, status: "uploading", error: undefined } : u))
    );

    try {
      const fd = new FormData();
      fd.append("file", item.file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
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
      const url = String(j?.url || "").trim();
      if (!url) throw new Error("Upload returned empty url");

      setUploads((prev) =>
        prev.map((u, i) => (i === idx ? { ...u, status: "done", url } : u))
      );
    } catch (e: any) {
      setUploads((prev) =>
        prev.map((u, i) =>
          i === idx ? { ...u, status: "error", error: e?.message || "Upload failed" } : u
        )
      );
    }
  }

  async function uploadAll() {
    // upload idle/error only
    const current = uploadsRef.current;
    for (let i = 0; i < current.length; i++) {
      const st = current[i]?.status;
      if (st === "idle" || st === "error") {
        // eslint-disable-next-line no-await-in-loop
        await uploadOne(i);
      }
    }
  }

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);

    try {
      // 1) upload images first (if any)
      if (uploadsRef.current.length > 0) {
        await uploadAll();
      }

      const images = uploadsRef.current
        .filter((u) => u.status === "done" && u.url)
        .map((u) => u.url!) as string[];

      const payload = {
        name: form.name.trim(),
        slug: (form.slug || slugify(form.name)).trim(),
        price: Number(form.price || 0),
        sale_price: form.sale_price.trim() === "" ? null : Number(form.sale_price),
        in_stock: !!form.in_stock,
        brand: form.brand.trim() || null,
        category: form.category.trim() || null,
        short: form.short.trim() || null,
        description: form.description.trim() || null,
        goals: form.goalsText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        images, // ✅ multi images
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const j = await safeJson(res);
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        throw new Error(j?.error || "Create failed");
      }

      clearUploads();
      router.push("/admin/products");
    } catch (e: any) {
      setErr(e?.message || "Create failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Admin — New Product</h1>
          <p className="mt-1 text-sm text-gray-400">
            Create a product with clear fields + multiple images.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold hover:bg-gray-900"
          >
            ← Back
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/dashboard")}
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold hover:bg-gray-900"
          >
            Dashboard
          </button>
        </div>
      </div>

      {err ? (
        <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
          {err}
        </div>
      ) : null}

      <form onSubmit={createProduct} className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* LEFT: form */}
        <section className="lg:col-span-2 rounded-3xl border border-gray-800 bg-gray-950 p-5">
          <div className="text-sm font-bold">Product Details</div>
          <div className="mt-1 text-xs text-gray-500">Fields marked * are required.</div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label="Name *">
              <input
                value={form.name}
                onChange={(e) => {
                  const v = e.target.value;
                  setField("name", v);
                  if (!form.slug.trim()) setField("slug", slugify(v));
                }}
                placeholder="e.g. Life Extension Omega-3"
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
                required
              />
            </Field>

            <Field label="Slug">
              <div className="flex gap-2">
                <input
                  value={form.slug}
                  onChange={(e) => setField("slug", e.target.value)}
                  placeholder="life-extension-omega-3"
                  className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
                />
                <button
                  type="button"
                  onClick={() => setField("slug", slugify(form.name))}
                  className="shrink-0 rounded-2xl border border-gray-800 bg-gray-950 px-3 py-3 text-xs font-semibold hover:bg-gray-900"
                >
                  Generate
                </button>
              </div>
            </Field>

            <Field label="Price *">
              <input
                inputMode="numeric"
                value={form.price}
                onChange={(e) => setField("price", e.target.value)}
                placeholder="e.g. 1200"
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
                required
              />
            </Field>

            <Field label="Sale price">
              <input
                inputMode="numeric"
                value={form.sale_price}
                onChange={(e) => setField("sale_price", e.target.value)}
                placeholder="optional"
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
              />
            </Field>

            <Field label="Brand">
              <input
                value={form.brand}
                onChange={(e) => setField("brand", e.target.value)}
                placeholder="e.g. NOW Foods"
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
              />
            </Field>

            <Field label="Category">
              <input
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                placeholder="e.g. Vitamins"
                className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="Goals (comma separated)">
                <input
                  value={form.goalsText}
                  onChange={(e) => setField("goalsText", e.target.value)}
                  placeholder="e.g. omega 3, heart, joints"
                  className="w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
                />
              </Field>
            </div>

            <div className="md:col-span-2">
              <Field label="Short description">
                <textarea
                  value={form.short}
                  onChange={(e) => setField("short", e.target.value)}
                  placeholder="One-line summary (shows in cards)"
                  rows={2}
                  className="w-full resize-none rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
                />
              </Field>
            </div>

            <div className="md:col-span-2">
              <Field label="Full description">
                <textarea
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  placeholder="Full product details..."
                  rows={7}
                  className="w-full resize-none rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-gray-600"
                />
              </Field>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3">
            <div>
              <div className="text-sm font-semibold">In stock</div>
              <div className="text-xs text-gray-400">Disable if out of stock</div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.in_stock}
                onChange={(e) => setField("in_stock", e.target.checked)}
                className="h-4 w-4"
              />
              <span>{form.in_stock ? "TRUE" : "FALSE"}</span>
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              disabled={!canSubmit}
              className="rounded-2xl bg-white px-6 py-3 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Product"}
            </button>

            <button
              type="button"
              onClick={() => router.push("/admin/products")}
              className="rounded-2xl border border-gray-800 bg-gray-950 px-6 py-3 text-sm font-semibold hover:bg-gray-900"
            >
              Cancel
            </button>
          </div>

          <div className="mt-3 text-xs text-gray-500">
            Tip: Add multiple images — the first image will be used as the main product image.
          </div>
        </section>

        {/* RIGHT: images */}
        <aside className="relative z-20 rounded-3xl border border-gray-800 bg-gray-950 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold">Product Images</div>
              <div className="mt-1 text-xs text-gray-500">
                Upload up to 8 images. Remove any image. First image = MAIN.
              </div>
            </div>

            <div className="text-xs text-gray-400">
              {totalUploaded}/{totalSelected}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-gray-800 bg-gray-900 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-gray-300">Select images</div>

              {/* ✅ زرار مضمون يفتح file picker */}
              <label
                htmlFor="product_images"
                className="cursor-pointer rounded-2xl bg-white px-4 py-2 text-xs font-bold text-black hover:bg-gray-200"
              >
                + Add Images
              </label>

              <input
                id="product_images"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.currentTarget.value = ""; // يسمح بنفس الملف مرة تانية
                }}
              />
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={uploadAll}
                disabled={uploads.length === 0 || saving}
                className="flex-1 rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-xs font-semibold hover:bg-gray-900 disabled:opacity-50"
              >
                Upload images now
              </button>

              <button
                type="button"
                onClick={clearUploads}
                disabled={uploads.length === 0 || saving}
                className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-xs font-semibold hover:bg-gray-900 disabled:opacity-50"
              >
                Clear
              </button>
            </div>

            <div className="mt-3 text-[11px] text-gray-500">
              You can click “Create Product” مباشرة — الصفحة هترفع الصور تلقائيًا قبل الحفظ.
            </div>
          </div>

          {/* previews */}
          <div className="mt-4 space-y-3">
            {uploads.length === 0 ? (
              <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-400">
                No images selected yet.
              </div>
            ) : (
              uploads.map((u, i) => (
                <div
                  key={`${u.file.name}-${i}`}
                  className="flex items-start gap-3 rounded-2xl border border-gray-800 bg-gray-900 p-3"
                >
                  <div className="h-14 w-14 overflow-hidden rounded-xl border border-gray-800 bg-black/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u.preview} alt="preview" className="h-full w-full object-cover" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-white">
                      {i === 0 ? "⭐ Main image — " : ""}
                      {u.file.name}
                    </div>
                    <div className="mt-1 text-[11px] text-gray-400">
                      {Math.round(u.file.size / 1024)} KB
                    </div>

                    <div className="mt-2 text-[11px]">
                      {u.status === "idle" && (
                        <span className="text-gray-400">Not uploaded yet</span>
                      )}
                      {u.status === "uploading" && (
                        <span className="text-amber-300">Uploading…</span>
                      )}
                      {u.status === "done" && (
                        <span className="text-emerald-300">Uploaded ✅</span>
                      )}
                      {u.status === "error" && (
                        <span className="text-red-300">
                          Failed: {u.error || "Upload error"}
                        </span>
                      )}
                    </div>

                    {u.url ? (
                      <div className="mt-1 break-all text-[10px] text-gray-500">{u.url}</div>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => uploadOne(i)}
                      disabled={saving || u.status === "uploading"}
                      className="rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-[11px] font-semibold hover:bg-gray-900 disabled:opacity-50"
                    >
                      {u.status === "done" ? "Reupload" : "Upload"}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeUpload(i)}
                      disabled={saving || u.status === "uploading"}
                      className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-red-200 hover:bg-red-500/15 disabled:opacity-50"
                    >
                      ❌ Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </form>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-300">{label}</label>
      <div className="mt-2">{children}</div>
    </div>
  );
}
