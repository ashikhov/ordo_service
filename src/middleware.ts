import { defineMiddleware } from "astro:middleware";
import { getAdminCookieName, parseCookies, verifySessionToken } from "./lib/session";

export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  const raw = context.request.headers.get("cookie");
  const adminCookie = parseCookies(raw)[getAdminCookieName()];
  const ok = verifySessionToken(adminCookie);
  context.locals.isAdmin = ok;

  if (path.startsWith("/admin") && !path.startsWith("/admin/login") && !ok) {
    return context.redirect("/admin/login");
  }

  if (
    path.startsWith("/api/admin") &&
    path !== "/api/admin/login" &&
    path !== "/api/admin/logout" &&
    !ok
  ) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  return next();
});
