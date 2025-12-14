import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Server-only
);

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();

  if (!q) return NextResponse.json({ items: [] }, { status: 200 });

  // ✅ بحث بسيط بالاسم (ilike)
  const { data, error } = await supabase
    .from("products")
    .select("id,name,slug,price,sale_price,in_stock,image_url")
    .ilike("name", `%${q}%`)
    .order("created_at", { ascending: false })
    .limit(12);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data || [] }, { status: 200 });
}
