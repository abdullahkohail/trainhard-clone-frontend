"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

import { useCart } from "@/store/cart";
import { egp } from "@/lib/money";
import PaymentMethods from "@/components/PaymentMethods";
import { whatsappLink } from "@/lib/trust";

type PaymentMethod = "card" | "wallet" | "cod";

type CheckoutForm = {
  fullName: string;
  email: string;
  phone1: string;
  phone2: string;
  address: string;
  city: string;
  district: string;
  notes: string;
  paymentMethod: PaymentMethod;
};

type CouponApplied =
  | null
  | {
      code: string;
      type: "percent" | "fixed";
      value: number; // percent or EGP
    };

const STORAGE_KEY = "vitacore_checkout_v1";
const COUPON_KEY = "vitacore_coupon_v1";

// ✅ Supabase (Client-side) using ANON KEY
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function Steps({ active = 2 }: { active?: 1 | 2 | 3 | 4 }) {
  const steps = ["Cart", "Details", "Payment", "Done"];
  return (
    <div className="mt-4 rounded-3xl border border-gray-800 bg-gray-950 p-4">
      <div className="grid grid-cols-4 gap-2">
        {steps.map((s, i) => {
          const idx = i + 1;
          const done = idx < active;
          const isActive = idx === active;

          return (
            <div key={s} className="flex items-center gap-2">
              <div
                className={[
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                  done ? "bg-white text-black" : "",
                  isActive ? "border border-white text-white" : "",
                  !done && !isActive ? "border border-gray-700 text-gray-400" : "",
                ].join(" ")}
              >
                {done ? "✓" : idx}
              </div>
              <div
                className={[
                  "text-xs font-semibold",
                  done ? "text-white" : "",
                  isActive ? "text-white" : "",
                  !done && !isActive ? "text-gray-400" : "",
                ].join(" ")}
              >
                {s}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 h-1.5 w-full rounded-full bg-gray-900">
        <div
          className="h-1.5 rounded-full bg-white transition-all"
          style={{
            width:
              active === 1
                ? "10%"
                : active === 2
                ? "40%"
                : active === 3
                ? "70%"
                : "100%",
          }}
        />
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();

  // ✅ add remove
  const { items, clear, remove } = useCart();

  const [form, setForm] = useState<CheckoutForm>({
    fullName: "",
    email: "",
    phone1: "",
    phone2: "",
    address: "",
    city: "",
    district: "",
    notes: "",
    paymentMethod: "card",
  });

  const [agree, setAgree] = useState(true);
  const [error, setError] = useState<string>("");
  const [placing, setPlacing] = useState(false);

  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState<CouponApplied>(null);
  const [couponMsg, setCouponMsg] = useState<string>("");

  const subtotal = useMemo(
    () => items.reduce((sum, x) => sum + x.unitPrice * x.qty, 0),
    [items]
  );

  const shipping = useMemo(() => {
    if (!items.length) return 0;
    const city = form.city.trim().toLowerCase();
    if (!city) return 0;
    if (city.includes("cairo") || city.includes("القاهرة")) return 50;
    if (city.includes("giza") || city.includes("الجيزة")) return 60;
    return 80;
  }, [form.city, items.length]);

  const discount = useMemo(() => {
    if (!couponApplied) return 0;
    if (couponApplied.type === "percent") {
      return Math.round((subtotal * couponApplied.value) / 100);
    }
    return Math.min(couponApplied.value, subtotal);
  }, [couponApplied, subtotal]);

  const total = subtotal + shipping;
  const totalAfterDiscount = Math.max(0, total - discount);

  const waConfirmText = useMemo(() => {
    const lines = items
      .map(
        (x) =>
          `- ${x.name}${x.variantLabel ? ` (${x.variantLabel})` : ""} x${x.qty} = ${egp(
            x.unitPrice * x.qty
          )}`
      )
      .join("\n");

    const paymentLabel =
      form.paymentMethod === "card"
        ? "Card"
        : form.paymentMethod === "wallet"
        ? "Mobile Wallet (Vodafone Cash)"
        : "Cash on Delivery";

    return `Hi VitaCore 👋\n\nI placed an order.\n\nName: ${form.fullName}\nPhone: ${
      form.phone1
    }${form.phone2 ? ` / ${form.phone2}` : ""}\nEmail: ${form.email}\nAddress: ${
      form.address
    }, ${form.district}, ${form.city}\nPayment: ${paymentLabel}\nCoupon: ${
      couponApplied ? couponApplied.code : "-"
    }\n\nItems:\n${lines}\n\nTotal: ${egp(totalAfterDiscount)}`;
  }, [items, form, couponApplied, totalAfterDiscount]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setForm((prev) => ({ ...prev, ...JSON.parse(raw) }));
    } catch {}

    try {
      const cRaw = localStorage.getItem(COUPON_KEY);
      if (cRaw) {
        const savedCoupon = JSON.parse(cRaw);
        if (savedCoupon?.coupon) setCoupon(savedCoupon.coupon);
        if (savedCoupon?.couponApplied) setCouponApplied(savedCoupon.couponApplied);
        if (savedCoupon?.couponMsg) setCouponMsg(savedCoupon.couponMsg);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {}
  }, [form]);

  useEffect(() => {
    try {
      localStorage.setItem(COUPON_KEY, JSON.stringify({ coupon, couponApplied, couponMsg }));
    } catch {}
  }, [coupon, couponApplied, couponMsg]);

  const update = (k: keyof CheckoutForm, v: string | PaymentMethod) => {
    setForm((p) => ({ ...p, [k]: v } as CheckoutForm));
  };

  const validate = () => {
    if (!items.length) return "Your cart is empty.";
    if (!form.fullName.trim()) return "Full name is required.";
    if (!form.phone1.trim()) return "Phone number is required.";
    if (!form.address.trim()) return "Address is required.";
    if (!form.city.trim()) return "City is required.";
    if (!form.district.trim()) return "District is required.";

    if (!form.email.trim()) return "Email is required.";
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!emailOk) return "Please enter a valid email.";

    if (!agree) return "Please agree to the terms to continue.";
    return "";
  };

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) {
      setCouponApplied(null);
      setCouponMsg("❌ Enter a coupon code");
      return;
    }

    if (code === "WELCOME10") {
      setCouponApplied({ code, type: "percent", value: 10 });
      setCouponMsg("✅ Coupon applied: 10% off");
      return;
    }

    if (code === "VITACORE50") {
      setCouponApplied({ code, type: "fixed", value: 50 });
      setCouponMsg("✅ Coupon applied: EGP 50 off");
      return;
    }

    setCouponApplied(null);
    setCouponMsg("❌ Invalid coupon");
  };

  const removeCoupon = () => {
    setCouponApplied(null);
    setCouponMsg("Coupon removed");
  };

  // ✅ (C) Validate cart against DB (remove deleted/out-of-stock)
  const validateCartAgainstDB = async () => {
    const ids = Array.from(new Set(items.map((x) => String(x.id)).filter(Boolean)));
    if (!ids.length) return { removed: 0 };

    const { data, error } = await supabase
      .from("products")
      .select("id,in_stock")
      .in("id", ids);

    if (error) return { removed: 0 };

    const rows = (data || []) as { id: string; in_stock: boolean | null }[];
    const existing = new Map(rows.map((r) => [String(r.id), Boolean(r.in_stock ?? true)]));

    const toRemoveKeys: string[] = [];
    for (const it of items) {
      const pid = String(it.id);
      const exists = existing.has(pid);
      const inStock = existing.get(pid);
      if (!exists || inStock === false) toRemoveKeys.push(it.key);
    }

    toRemoveKeys.forEach((k) => remove(k));
    return { removed: toRemoveKeys.length };
  };

  // ✅ Place order -> COD: finish / Online: redirect to Paymob
  const placeOrder = async () => {
    if (placing) return;

    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }

    setError("");
    setPlacing(true);

    try {
      // ✅ (D) validate before creating order
      const v = await validateCartAgainstDB();
      if (v.removed > 0) {
        setError(
          "Some items were removed because they are no longer available. Please review your cart."
        );
        setPlacing(false);
        return;
      }

      // 1) Create order in DB
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form: {
            ...form,
            paymentMethod: form.paymentMethod,
          },
          items,
          subtotal,
          shipping,
          discount,
          total: totalAfterDiscount,
          couponCode: couponApplied?.code || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to place order");

      const orderId = data.orderId;

      // 2) COD => Done
      if (form.paymentMethod === "cod") {
        clear();
        router.push(`/checkout/success?order=${orderId}`);
        return;
      }

      // 3) Online => start Paymob session + redirect
      const payRes = await fetch("/api/paymob/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          method: form.paymentMethod, // "card" | "wallet"
          customer: {
            fullName: form.fullName,
            email: form.email,
            phone: form.phone1,
            city: form.city,
            address: `${form.address}, ${form.district}, ${form.city}`,
          },
          amountEGP: totalAfterDiscount,
        }),
      });

      const payData = await payRes.json();
      if (!payRes.ok) throw new Error(payData?.error || "Failed to start payment");

      // ⚠️ لا نمسح الكارت هنا (هنمسحه بعد التأكيد)
      window.location.href = payData.redirect_url;
    } catch (e: any) {
      setError(e?.message || "Something went wrong. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">Checkout</h1>

        <Link href="/cart" className="text-sm font-semibold text-gray-300 hover:text-white">
          ← Back to cart
        </Link>
      </div>

      <Steps active={2} />

      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-gray-800 bg-gray-950 p-6 text-gray-300">
          Your cart is empty.{" "}
          <Link href="/shop" className="font-semibold text-white hover:underline">
            Go shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* LEFT */}
          <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 shadow-sm">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-300">Full Name *</label>
                <input
                  value={form.fullName}
                  onChange={(e) => update("fullName", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  placeholder="Mohamed Kohail"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300">Phone *</label>
                <input
                  value={form.phone1}
                  onChange={(e) => update("phone1", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  placeholder="01xxxxxxxxx"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300">Phone 2 (optional)</label>
                <input
                  value={form.phone2}
                  onChange={(e) => update("phone2", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  placeholder="Optional"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-300">Email *</label>
                <input
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  placeholder="name@email.com"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-300">Address *</label>
                <input
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  placeholder="Street, building, floor, apartment..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300">City *</label>
                <input
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  placeholder="Cairo"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300">District *</label>
                <input
                  value={form.district}
                  onChange={(e) => update("district", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  placeholder="Nasr City"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-300">Notes (optional)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                  rows={3}
                  placeholder="Any notes for delivery..."
                />
              </div>
            </div>

            {/* Coupon */}
            <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900 p-4">
              <div className="text-sm font-semibold text-white">Have a coupon?</div>

              <div className="mt-3 flex gap-2">
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="e.g. WELCOME10"
                  className="w-full rounded-2xl border border-gray-800 bg-gray-950 px-3 py-3 text-sm text-white outline-none focus:border-gray-600"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200"
                >
                  Apply
                </button>
              </div>

              {couponMsg ? <div className="mt-2 text-xs text-gray-300">{couponMsg}</div> : null}

              {couponApplied ? (
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="mt-3 text-xs font-semibold text-gray-300 hover:text-white"
                >
                  Remove coupon
                </button>
              ) : null}
            </div>

            {/* Payment */}
            <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900 p-4">
              <div className="text-sm font-semibold text-white">Payment Method</div>
              <p className="mt-1 text-xs text-gray-400">
                (Card & Wallet will redirect to secure payment gateway)
              </p>

              <div className="mt-3">
                <PaymentMethods variant="mini" />
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-gray-800 bg-black/30 p-4 hover:bg-black/40">
                  <input
                    type="radio"
                    checked={form.paymentMethod === "card"}
                    onChange={() => update("paymentMethod", "card")}
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">Card</div>
                    <div className="text-xs text-gray-400">VISA / MasterCard</div>
                  </div>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-gray-800 bg-black/30 p-4 hover:bg-black/40">
                  <input
                    type="radio"
                    checked={form.paymentMethod === "wallet"}
                    onChange={() => update("paymentMethod", "wallet")}
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">Vodafone Cash / Wallet</div>
                    <div className="text-xs text-gray-400">Pay with mobile wallet</div>
                  </div>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-gray-800 bg-black/30 p-4 hover:bg-black/40 md:col-span-2">
                  <input
                    type="radio"
                    checked={form.paymentMethod === "cod"}
                    onChange={() => update("paymentMethod", "cod")}
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">Cash on Delivery</div>
                    <div className="text-xs text-gray-400">Pay when you receive</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Terms */}
            <div className="mt-5 flex items-start gap-3">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-1"
              />
              <p className="text-xs text-gray-400">
                I confirm my details are correct and agree to the store policies.
              </p>
            </div>

            {error ? (
              <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button
              onClick={placeOrder}
              disabled={placing}
              className="mt-5 w-full rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-50"
            >
              {placing ? "Placing..." : form.paymentMethod === "cod" ? "Place Order" : "Pay Now"}
            </button>

            <p className="mt-3 text-xs text-gray-400">
              By placing an order, you agree to our{" "}
              <Link href="/terms" className="underline hover:text-white">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-white">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          {/* RIGHT */}
          <div className="h-fit rounded-3xl border border-gray-800 bg-gray-950 p-6 shadow-sm">
            <div className="text-sm font-semibold text-white">Order Summary</div>

            <div className="mt-4 space-y-3">
              {items.map((x) => (
                <div
                  key={x.key}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-gray-800 bg-gray-900 p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{x.name}</div>
                    {x.variantLabel ? <div className="text-xs text-gray-400">{x.variantLabel}</div> : null}
                    <div className="text-xs text-gray-400">Qty: {x.qty}</div>
                  </div>

                  <div className="text-sm font-semibold text-white">{egp(x.unitPrice * x.qty)}</div>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-gray-800 pt-4 text-sm">
              <div className="flex items-center justify-between text-gray-300">
                <span>Subtotal</span>
                <span className="font-semibold text-white">{egp(subtotal)}</span>
              </div>

              <div className="flex items-center justify-between text-gray-300">
                <span>Shipping</span>
                <span className="font-semibold text-white">
                  {form.city.trim() ? egp(shipping) : "—"}
                </span>
              </div>

              <div className="flex items-center justify-between text-gray-300">
                <span>Discount</span>
                <span className="font-semibold text-white">
                  {discount ? `- ${egp(discount)}` : "—"}
                </span>
              </div>

              <div className="flex items-center justify-between text-gray-300">
                <span>Total</span>
                <span className="text-base font-extrabold text-white">
                  {form.city.trim() ? egp(totalAfterDiscount) : egp(subtotal - discount)}
                </span>
              </div>
            </div>

            <Link
              href="/cart"
              className="mt-4 block w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-gray-800"
            >
              Edit cart
            </Link>

            <a
              href={whatsappLink(waConfirmText)}
              className="mt-3 block w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-gray-800"
            >
              Confirm via WhatsApp
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
