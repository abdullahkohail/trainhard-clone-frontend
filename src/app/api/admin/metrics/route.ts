// src/app/api/admin/metrics/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminRequest } from "@/lib/adminAuth";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [p, o] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
  ]);

  if (p.error) return NextResponse.json({ error: p.error.message }, { status: 500 });
  if (o.error) return NextResponse.json({ error: o.error.message }, { status: 500 });

  return NextResponse.json(
    { products: p.count || 0, orders: o.count || 0, users: null },
    { status: 200 }
  );
}
