import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/adminAuth";

export async function POST() {
  const res = NextResponse.json({ ok: true });

  const isProd = process.env.NODE_ENV === "production";

  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProd, // ✅ localhost: false / production: true
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  return res;
}
