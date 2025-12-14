import { NextResponse } from "next/server";
import crypto from "crypto";
import { COOKIE_NAME, createAdminSessionToken } from "@/lib/adminAuth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const secretInput = String(body?.secret || "");

  const ADMIN_SECRET = process.env.ADMIN_SECRET || "";
  if (!ADMIN_SECRET) {
    return NextResponse.json({ error: "Missing ADMIN_SECRET" }, { status: 500 });
  }

  const a = Buffer.from(secretInput);
  const b = Buffer.from(ADMIN_SECRET);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const token = createAdminSessionToken();
  const res = NextResponse.json({ ok: true });

  const isProd = process.env.NODE_ENV === "production";

  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,          // ✅ localhost => false ، Vercel => true
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
