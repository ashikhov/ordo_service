import type { APIRoute } from "astro";
import { verifyAdminPassword } from "../../../lib/auth";
import { createSessionToken, getAdminCookieName } from "../../../lib/session";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let password = "";
  const ct = request.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    try {
      const j = (await request.json()) as { password?: string };
      password = j.password ?? "";
    } catch {
      password = "";
    }
  } else {
    const fd = await request.formData();
    password = String(fd.get("password") ?? "");
  }

  if (!verifyAdminPassword(password)) {
    return new Response(JSON.stringify({ ok: false, error: "Invalid password" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const token = createSessionToken();
  const maxAge = 7 * 24 * 60 * 60;
  const secure = import.meta.env.PROD ? "; Secure" : "";

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${getAdminCookieName()}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`,
    },
  });
};
