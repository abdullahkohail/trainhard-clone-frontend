// src/lib/adminAuth.ts
import crypto from "crypto";

export const COOKIE_NAME = "vitacore_admin";

// 7 أيام
const MAX_AGE_SEC = 60 * 60 * 24 * 7;

function getAdminSecret() {
  const s = process.env.ADMIN_SECRET || "";
  if (!s) throw new Error("Missing ADMIN_SECRET");
  return s;
}

function sign(payloadB64: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createAdminSessionToken() {
  const secret = getAdminSecret();

  const payload = {
    iat: Date.now(),
    rnd: crypto.randomBytes(16).toString("hex"),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = sign(payloadB64, secret);

  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null) {
  if (!token) return false;

  const secret = process.env.ADMIN_SECRET || "";
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadB64, sig] = parts;
  const expected = sign(payloadB64, secret);

  // timing-safe compare
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;

  // expiry check
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    const ageSec = (Date.now() - Number(payload?.iat || 0)) / 1000;
    if (!Number.isFinite(ageSec) || ageSec < 0) return false;
    if (ageSec > MAX_AGE_SEC) return false;
    return true;
  } catch {
    return false;
  }
}

export function getCookieFromHeader(req: Request, name: string) {
  const cookie = req.headers.get("cookie") || "";
  const parts = cookie.split(";").map((c) => c.trim());
  for (const p of parts) {
    if (p.startsWith(name + "=")) return decodeURIComponent(p.slice(name.length + 1));
  }
  return null;
}

export function isAdminRequest(req: Request) {
  const token = getCookieFromHeader(req, COOKIE_NAME);
  return verifyAdminSessionToken(token);
}
