import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // مهم للـ admin
);

function isUuid(v: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}

async function getIdFromContext(context: any) {
  const p = context?.params;
  const params = typeof p?.then === "function" ? await p : p; // ✅ يدعم Next 15
  return params?.id as string | undefined;
}

export async function DELETE(_req: Request, context: any) {
  try {
    const id = await getIdFromContext(context);

    if (!id || id === "undefined") {
      return NextResponse.json({ error: "Missing product id" }, { status: 400 });
    }

    if (!isUuid(id)) {
      return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
    }

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Server error" },
      { status: 500 }
    );
  }
}
