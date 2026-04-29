import type { APIRoute } from "astro";
import { getAdminCookieName } from "../../../lib/session";

export const prerender = false;

export const POST: APIRoute = async () => {
  const secure = import.meta.env.PROD ? "; Secure" : "";
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${getAdminCookieName()}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    },
  });
};
