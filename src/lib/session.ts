import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "ordo_admin";

function getSecret(): string {
  const s = import.meta.env.SESSION_SECRET;
  if (s && typeof s === "string") return s;
  if (import.meta.env.DEV) return "dev-only-session-secret";
  throw new Error("SESSION_SECRET is required in production");
}

export function signSessionPayload(payload: string): string {
  const sig = createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function createSessionToken(): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ exp }), "utf8").toString("base64url");
  return signSessionPayload(payload);
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== "string") return false;
  const dot = token.indexOf(".");
  if (dot === -1) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", getSecret()).update(payload).digest("base64url");
  try {
    if (!timingSafeEqual(Buffer.from(sig, "utf8"), Buffer.from(expected, "utf8"))) return false;
  } catch {
    return false;
  }
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp: number };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (!name) continue;
    out[name] = decodeURIComponent(rest.join("=").trim());
  }
  return out;
}

export function getAdminCookieName(): typeof COOKIE {
  return COOKIE;
}
