import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const HMAC_SECRET = process.env.PAYMOB_HMAC_SECRET!;

// 🔐 Verify Paymob HMAC
function verifyHmac(payload: any) {
  const receivedHmac = payload.hmac;
  if (!receivedHmac) return false;

  // Paymob requires sorting keys alphabetically (excluding hmac)
  const keys = Object.keys(payload)
    .filter((k) => k !== "hmac" && payload[k] !== null && payload[k] !== undefined)
    .sort();

  const message = keys.map((k) => String(payload[k])).join("");

  const calculatedHmac = crypto
    .createHmac("sha512", HMAC_SECRET)
    .update(message)
    .digest("hex");

  return calculatedHmac === receivedHmac;
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    // 1️⃣ Verify HMAC
    const valid = verifyHmac(payload);
    if (!valid) {
      return NextResponse.json({ error: "Invalid HMAC" }, { status: 401 });
    }

    /**
     * Important Paymob fields
     */
    const success =
      payload.success === true || payload.success === "true";

    const merchantOrderId =
      payload.merchant_order_id ||
      payload.order?.merchant_order_id;

    const transactionId =
      payload.id || payload.transaction_id;

    if (!merchantOrderId) {
      return NextResponse.json(
        { error: "Missing merchant_order_id" },
        { status: 400 }
      );
    }

    // 2️⃣ Update order status
    if (success) {
      await supabase
        .from("orders")
        .update({
          status: "paid",
          paid_at: new Date().toISOString(),
          transaction_id: String(transactionId),
        })
        .eq("id", merchantOrderId);
    } else {
      await supabase
        .from("orders")
        .update({
          status: "failed",
          transaction_id: String(transactionId),
        })
        .eq("id", merchantOrderId);
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Webhook error" },
      { status: 500 }
    );
  }
}
