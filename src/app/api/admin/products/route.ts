// src/app/api/admin/products/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminRequest } from "@/lib/adminAuth";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function toGoalsArray(input: any): string[] {
  if (Array.isArray(input)) return input.map(String).map((s) => s.trim()).filter(Boolean);
  if (typeof input === "string") return input.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("products")
    .select(
      "id,name,slug,price,sale_price,in_stock,brand,category,short,description,image_url,images,goals,created_at"
    )
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data || [] }, { status: 200 });
}

export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    const name = String(body?.name || "").trim();
    const slug = String(body?.slug || "").trim();
    const price = Number(body?.price || 0);

    const sale_price =
      body?.sale_price === null || body?.sale_price === "" || typeof body?.sale_price === "undefined"
        ? null
        : Number(body?.sale_price);

    const in_stock = body?.in_stock === false ? false : true;

    const images: string[] = Array.isArray(body?.images) ? body.images : [];
    const goals: string[] = toGoalsArray(body?.goals);

    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!slug) return NextResponse.json({ error: "Slug is required" }, { status: 400 });

    const payload: any = {
      name,
      slug,
      price,
      sale_price,
      in_stock,
      brand: body?.brand ? String(body.brand) : null,
      category: body?.category ? String(body.category) : null,
      short: body?.short ? String(body.short) : null,
      description: body?.description ? String(body.description) : null,
      goals,
      images: images.length ? images : null,
      // compatibility
      image_url: images.length ? images[0] : (body?.image_url ?? null),
    };

    const { data, error } = await supabase
      .from("products")
      .insert(payload)
      .select("id")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ id: data?.id }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}
