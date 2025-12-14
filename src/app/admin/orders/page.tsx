"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { egp } from "@/lib/money";
import { useRouter } from "next/navigation";

type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

type DbOrder = {
  id: string;
  created_at: string | null;
  status: string | null;

  full_name: string | null;
  email: string | null;
  phone1: string | null;
  phone2: string | null;

  address: string | null;
  city: string | null;
  district: string | null;
  notes: string | null;

  payment_method: string | null;

  subtotal: number | null;
  shipping: number | null;
  discount: number | null;
  total: number | null;

  coupon_code: string | null;
};

type DbOrderItem = {
  id: number;
  order_id: string;

  product_id: string;
  slug: string;
  name: string;
  image: string | null;

  variant_label: string | null;

  unit_price: number;
  qty: number;
  line_total: number;
};

const STATUS_OPTIONS: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

function shortId(id: string) {
  if (!id) return "";
  return `${id.slice(0, 8)}…${id.slice(-6)}`;
}

function niceDate(iso?: string | null) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

async function safeJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export default function AdminOrdersPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [err, setErr] = useState<string>("");

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

  const [selectedOrder, setSelectedOrder] = useState<DbOrder | null>(null);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [orderItems, setOrderItems] = useState<DbOrderItem[]>([]);
  const [savingStatus, setSavingStatus] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);

  async function fetchOrders() {
    setLoading(true);
    setErr("");

    try {
      const res = await fetch("/api/admin/orders", {
        method: "GET",
        credentials: "include", // ✅
        });


      if (!res.ok) {
        const j = await safeJson(res);
        // لو مش أدمن → ودّيه للّوجين
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        throw new Error(j?.error || "Failed to load orders.");
      }

      const j = await res.json();
      setOrders((j?.orders as DbOrder[]) ?? []);
    } catch (e: any) {
      setErr(e?.message || "Failed to load orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  async function openOrder(o: DbOrder) {
    setSelectedOrder(o);
    setItemsLoading(true);
    setOrderItems([]);
    setErr("");

    try {
      const res = await fetch(
        `/api/admin/order-items?orderId=${encodeURIComponent(o.id)}`,
        {
            method: "GET",
            credentials: "include", // ✅
        }
        );


      if (!res.ok) {
        const j = await safeJson(res);
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        throw new Error(j?.error || "Failed to load order items.");
      }

      const j = await res.json();
      setOrderItems((j?.items as DbOrderItem[]) ?? []);
    } catch (e: any) {
      setErr(e?.message || "Failed to load order items.");
    } finally {
      setItemsLoading(false);
    }
  }

  async function updateStatus(orderId: string, newStatus: OrderStatus) {
    if (!orderId) return;

    setSavingStatus(true);
    setErr("");

    // optimistic UI
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    setSelectedOrder((prev) => (prev?.id === orderId ? { ...prev, status: newStatus } : prev));

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: newStatus }),
        credentials: "include", // ✅
        });


      if (!res.ok) {
        const j = await safeJson(res);
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        throw new Error(j?.error || "Failed to update status.");
      }
    } catch (e: any) {
      setErr(e?.message || "Failed to update status.");
      // رجّع من السيرفر لضمان التطابق
      fetchOrders();
    } finally {
      setSavingStatus(false);
    }
  }

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setErr("");

    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include", // ✅
        });
        router.replace("/admin/login");

    } catch (e: any) {
      setErr(e?.message || "Logout failed.");
    } finally {
      setLoggingOut(false);
    }
  }

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return orders.filter((o) => {
      const s = (o.status || "pending") as OrderStatus;

      if (statusFilter !== "all" && s !== statusFilter) return false;
      if (!q) return true;

      const hay = [o.id, o.full_name, o.phone1, o.phone2, o.email, o.city, o.district]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [orders, query, statusFilter]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Admin — Orders</h1>
          <p className="mt-1 text-sm text-gray-400">Manage orders & update statuses.</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/products"
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900"
          >
            ← Back to products
          </Link>

          <button
            onClick={fetchOrders}
            className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            onClick={logout}
            className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:opacity-50"
            disabled={loggingOut}
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_220px]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search: name / phone / email / city / order id..."
          className="w-full rounded-2xl border border-gray-800 bg-gray-950 px-4 py-3 text-sm text-white outline-none focus:border-gray-600"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="w-full rounded-2xl border border-gray-800 bg-gray-950 px-4 py-3 text-sm text-white outline-none focus:border-gray-600"
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((x) => (
            <option key={x.key} value={x.key}>
              {x.label}
            </option>
          ))}
        </select>
      </div>

      {err ? (
        <div className="mt-4 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
          {err}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
        {/* Orders list */}
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold text-white">Orders ({filtered.length})</div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-300">
              Loading orders...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-300">
              No orders found.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((o) => {
                const st = ((o.status || "pending") as OrderStatus) || "pending";
                const isActive = selectedOrder?.id === o.id;

                return (
                  <button
                    key={o.id}
                    onClick={() => openOrder(o)}
                    className={[
                      "w-full text-left rounded-2xl border p-4 transition",
                      isActive
                        ? "border-white bg-white/5"
                        : "border-gray-800 bg-gray-900 hover:bg-gray-800",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white">{o.full_name || "—"}</div>
                        <div className="mt-1 text-xs text-gray-400">
                          {o.phone1 || "—"} {o.city ? `• ${o.city}` : ""}{" "}
                          {o.district ? `• ${o.district}` : ""}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {shortId(o.id)} • {niceDate(o.created_at)}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-extrabold text-white">
                          {egp(Number(o.total || 0))}
                        </div>
                        <div className="mt-1 inline-flex rounded-full border border-gray-700 bg-black/30 px-3 py-1 text-xs font-semibold text-gray-200">
                          {st.toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Order details */}
        <div className="rounded-3xl border border-gray-800 bg-gray-950 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold text-white">Order Details</div>
            {selectedOrder ? (
              <button
                onClick={() => {
                  setSelectedOrder(null);
                  setOrderItems([]);
                }}
                className="text-xs font-semibold text-gray-300 hover:text-white"
              >
                Close
              </button>
            ) : null}
          </div>

          {!selectedOrder ? (
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-300">
              Select an order to view details.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4">
                <div className="text-xs text-gray-400">Order ID</div>
                <div className="mt-1 break-all font-mono text-sm text-white">
                  {selectedOrder.id}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-400">Customer</div>
                    <div className="font-semibold text-white">
                      {selectedOrder.full_name || "—"}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-400">Payment</div>
                    <div className="font-semibold text-white">
                      {(selectedOrder.payment_method || "—").toUpperCase()}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <div className="text-xs text-gray-400">Phone</div>
                    <div className="font-semibold text-white">
                      {selectedOrder.phone1 || "—"}
                      {selectedOrder.phone2 ? ` / ${selectedOrder.phone2}` : ""}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <div className="text-xs text-gray-400">Address</div>
                    <div className="font-semibold text-white">
                      {selectedOrder.address || "—"}
                      {selectedOrder.district ? `, ${selectedOrder.district}` : ""}
                      {selectedOrder.city ? `, ${selectedOrder.city}` : ""}
                    </div>
                  </div>

                  {selectedOrder.notes ? (
                    <div className="col-span-2">
                      <div className="text-xs text-gray-400">Notes</div>
                      <div className="text-sm text-gray-200">{selectedOrder.notes}</div>
                    </div>
                  ) : null}
                </div>

                {/* Status */}
                <div className="mt-4">
                  <div className="text-xs font-semibold text-gray-300">Status</div>
                  <select
                    value={((selectedOrder.status || "pending") as OrderStatus) || "pending"}
                    onChange={(e) => updateStatus(selectedOrder.id, e.target.value as OrderStatus)}
                    disabled={savingStatus}
                    className="mt-2 w-full rounded-2xl border border-gray-800 bg-gray-950 px-4 py-3 text-sm text-white outline-none focus:border-gray-600 disabled:opacity-60"
                  >
                    {STATUS_OPTIONS.map((x) => (
                      <option key={x.key} value={x.key}>
                        {x.label}
                      </option>
                    ))}
                  </select>

                  {savingStatus ? (
                    <div className="mt-2 text-xs text-gray-400">Saving status...</div>
                  ) : null}
                </div>
              </div>

              {/* Items */}
              <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-white">Items</div>
                  <div className="text-xs text-gray-400">
                    {itemsLoading ? "Loading..." : `${orderItems.length} item(s)`}
                  </div>
                </div>

                {itemsLoading ? (
                  <div className="mt-3 text-sm text-gray-300">Loading items...</div>
                ) : orderItems.length === 0 ? (
                  <div className="mt-3 text-sm text-gray-300">No items found.</div>
                ) : (
                  <div className="mt-3 space-y-3">
                    {orderItems.map((it) => (
                      <div
                        key={it.id}
                        className="rounded-2xl border border-gray-800 bg-black/30 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-white">
                              {it.name}
                            </div>
                            <div className="mt-1 text-xs text-gray-400">
                              Qty: {it.qty} • {egp(it.unit_price)}
                              {it.variant_label ? ` • ${it.variant_label}` : ""}
                            </div>
                            <div className="mt-1 text-xs text-gray-500">Slug: {it.slug}</div>
                          </div>

                          <div className="text-sm font-extrabold text-white">{egp(it.line_total)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-sm">
                <div className="flex items-center justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">
                    {egp(Number(selectedOrder.subtotal || 0))}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-gray-300">
                  <span>Shipping</span>
                  <span className="font-semibold text-white">
                    {egp(Number(selectedOrder.shipping || 0))}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-gray-300">
                  <span>Discount</span>
                  <span className="font-semibold text-white">
                    {Number(selectedOrder.discount || 0)
                      ? `- ${egp(Number(selectedOrder.discount || 0))}`
                      : "—"}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-gray-300">Total</span>
                  <span className="text-base font-extrabold text-white">
                    {egp(Number(selectedOrder.total || 0))}
                  </span>
                </div>

                {selectedOrder.coupon_code ? (
                  <div className="mt-2 text-xs text-gray-400">
                    Coupon: <span className="text-gray-200">{selectedOrder.coupon_code}</span>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
