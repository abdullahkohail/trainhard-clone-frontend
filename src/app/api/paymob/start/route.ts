import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Paymob endpoints (Accept)
const PAYMOB_BASE = "https://accept.paymob.com/api";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId, method, customer, amountEGP } = body || {};

    if (!orderId || !method || !amountEGP) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1) load our order
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (orderErr || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // 2) Auth token
    const authRes = await fetch(`${PAYMOB_BASE}/auth/tokens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: process.env.PAYMOB_API_KEY }),
    });
    const authData = await authRes.json();
    if (!authRes.ok || !authData?.token) {
      return NextResponse.json({ error: "Paymob auth failed" }, { status: 500 });
    }
    const token = authData.token;

    // Paymob amount is usually in cents
    const amountCents = Math.round(Number(amountEGP) * 100);

    // 3) Create Paymob order
    const pmOrderRes = await fetch(`${PAYMOB_BASE}/ecommerce/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        auth_token: token,
        delivery_needed: "false",
        amount_cents: amountCents,
        currency: "EGP",
        merchant_order_id: String(orderId), // مهم: ده بيربط Paymob بأوردرنا
        items: [],
      }),
    });

    const pmOrder = await pmOrderRes.json();
    if (!pmOrderRes.ok || !pmOrder?.id) {
      return NextResponse.json({ error: "Paymob order failed" }, { status: 500 });
    }

    // 4) Payment key
    const integrationId =
      method === "wallet"
        ? Number(process.env.PAYMOB_INTEGRATION_ID_WALLET)
        : Number(process.env.PAYMOB_INTEGRATION_ID_CARD);

    const billing = {
      apartment: "NA",
      email: customer?.email || order.email || "na@vitacore.com",
      floor: "NA",
      first_name: (customer?.fullName || order.full_name || "Customer").split(" ")[0],
      street: customer?.address || order.address || "NA",
      building: "NA",
      phone_number: customer?.phone || order.phone1 || "01000000000",
      shipping_method: "NA",
      postal_code: "NA",
      city: customer?.city || order.city || "Cairo",
      country: "EG",
      last_name: "NA",
      state: "NA",
    };

    const payKeyRes = await fetch(`${PAYMOB_BASE}/acceptance/payment_keys`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        auth_token: token,
        amount_cents: amountCents,
        expiration: 3600,
        order_id: pmOrder.id,
        billing_data: billing,
        currency: "EGP",
        integration_id: integrationId,
        lock_order_when_paid: "true",
      }),
    });

    const payKey = await payKeyRes.json();
    if (!payKeyRes.ok || !payKey?.token) {
      return NextResponse.json({ error: "Paymob payment key failed" }, { status: 500 });
    }

    // 5) Save provider refs in our DB (اختياري لكن مفيد)
    await supabase
      .from("orders")
      .update({
        payment_provider: "paymob",
        provider_order_id: String(pmOrder.id),
      })
      .eq("id", orderId);

    // 6) Redirect URL
    // Card: use iFrame URL
    // Wallet: often uses different flow; كبداية هنستخدم نفس iFrame (Paymob Unified checkout)
    const iframeId = process.env.PAYMOB_IFRAME_ID;
    const redirect_url = `https://accept.paymob.com/api/acceptance/iframes/${iframeId}?payment_token=${payKey.token}`;

    return NextResponse.json({ redirect_url }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}
