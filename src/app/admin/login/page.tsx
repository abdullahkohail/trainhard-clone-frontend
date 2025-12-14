"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminLoginPage() {
  const [secret, setSecret] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (loading) return;
    setErr("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret }),
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Login failed");

      // ✅ تأكيد سريع إن الجلسة شغالة قبل التحويل
      const check = await fetch("/api/admin/orders", { credentials: "include" });
      if (!check.ok) throw new Error("Session cookie not set. Please try again.");

      // ✅ Redirect مضمون 100% (بدل router) -> Dashboard
      window.location.assign("/admin/dashboard");
    } catch (e: any) {
      setErr(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-16 text-white">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6">
        <h1 className="text-2xl font-extrabold">Admin Login</h1>
        <p className="mt-2 text-sm text-gray-400">Enter admin secret to continue.</p>

        <input
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="Admin secret"
          className="mt-6 w-full rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none"
          onKeyDown={(e) => {
            if (e.key === "Enter") login();
          }}
        />

        {err ? (
          <div className="mt-3 rounded-2xl border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200">
            {err}
          </div>
        ) : null}

        <button
          onClick={login}
          disabled={loading || !secret.trim()}
          className="mt-4 w-full rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black hover:bg-gray-200 disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <Link
          href="/shop"
          className="mt-4 block text-center text-sm font-semibold text-gray-300 hover:text-white"
        >
          ← Back to shop
        </Link>
      </div>
    </main>
  );
}
