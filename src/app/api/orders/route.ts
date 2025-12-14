import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendTelegramMessage } from "@/lib/telegram";

// 🔐 Supabase (Server only)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// 🔐 Admin cookie
const COOKIE_NAME = "vitacore_admin";

// 🛡️ Simple admin check
function isAdmin(req: Request) {
  const cookie = req.headers.get("cookie") || "";
  return cookie.includes(`${COOKIE_NAME}=1`);
}

// ==================================================
// ✅ POST /api/orders  → Create new order (Public)
// ==================================================
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      form,
      items,
      subtotal = 0,
      shipping = 0,
      discount = 0,
      total = 0,
      couponCode = null,
    } = body || {};

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // 1️⃣ Insert order
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        status: form?.paymentMethod === "cod" ? "pending" : "pending_payment",

        full_name: form?.fullName || "",
        email: form?.email || "",
        phone1: form?.phone1 || "",
        phone2: form?.phone2 || null,
        address: form?.address || "",
        city: form?.city || "",
        district: form?.district || "",
        notes: form?.notes || null,

        payment_method: form?.paymentMethod || "cod",
        subtotal,
        shipping,
        discount,
        total,
        coupon_code: couponCode,
      })
      .select("id")
      .single();

    if (orderErr || !order?.id) {
      return NextResponse.json(
        { error: orderErr?.message || "Failed to create order" },
        { status: 500 }
      );
    }

    // 2️⃣ Insert order items
    const orderItems = items.map((x: any) => ({
      order_id: order.id,
      product_id: String(x.id),
      name: x.name,
      slug: x.slug,
      image: x.images?.[0] || x.image_url || null,
      variant_label: x.variantLabel || null,
      unit_price: Number(x.unitPrice ?? x.price ?? 0),
      qty: Number(x.qty ?? 1),
      line_total: Number(x.unitPrice ?? x.price ?? 0) * Number(x.qty ?? 1),
    }));

    const { error: itemsErr } = await supabase.from("order_items").insert(orderItems);

    if (itemsErr) {
      return NextResponse.json(
        { error: itemsErr.message || "Failed to create order items" },
        { status: 500 }
      );
    }

    // 3️⃣ ✅ Send Telegram Notification (non-blocking)
    try {
      const safe = (v: any) => String(v ?? "").replace(/[<>]/g, "");

      const lines = orderItems
        .map((it: any) => `- ${safe(it.name)} x${it.qty} = ${it.line_total} EGP`)
        .join("\n");

      const msg =
        `<b>✅ New Order</b>\n` +
        `<b>Order ID:</b> ${safe(order.id)}\n` +
        `<b>Name:</b> ${safe(form?.fullName)}\n` +
        `<b>Phone:</b> ${safe(form?.phone1)}\n` +
        `${form?.phone2 ? `<b>Phone 2:</b> ${safe(form?.phone2)}\n` : ""}` +
        `<b>City:</b> ${safe(form?.city)} - ${safe(form?.district)}\n` +
        `<b>Address:</b> ${safe(form?.address)}\n` +
        `${form?.notes ? `<b>Notes:</b> ${safe(form?.notes)}\n` : ""}` +
        `<b>Payment:</b> ${safe(form?.paymentMethod)}\n` +
        `<b>Subtotal:</b> ${Number(subtotal)} EGP\n` +
        `<b>Shipping:</b> ${Number(shipping)} EGP\n` +
        `<b>Discount:</b> ${Number(discount)} EGP\n` +
        `<b>Total:</b> ${Number(total)} EGP\n` +
        `${couponCode ? `<b>Coupon:</b> ${safe(couponCode)}\n` : ""}` +
        `\n<b>Items:</b>\n${lines}`;

      // non-blocking: don't fail order if Telegram fails
      sendTelegramMessage(msg).catch(() => {});
    } catch {
      // ignore telegram formatting errors
    }

    // ✅ Success
    return NextResponse.json({ orderId: order.id }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Server error" },
      { status: 500 }
    );
  }
}

// ==================================================
// ✅ GET /api/orders → List orders (Admin only)
// ==================================================
export async function GET(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data || [] }, { status: 200 });
}

// ==================================================
// ✅ PATCH /api/orders → Update order status (Admin)
// ==================================================
export async function PATCH(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json(
        { error: "Missing id or status" },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("orders").update({ status }).eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Invalid request" },
      { status: 400 }
    );
  }
}
