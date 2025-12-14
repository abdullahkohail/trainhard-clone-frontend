import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const COOKIE_NAME = "vitacore_admin";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // نحمي مسارات الأدمن فقط
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // صفحة اللوجين مسموحة دايمًا
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;

  // لو مفيش كوكي -> رجّع للوجين
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
