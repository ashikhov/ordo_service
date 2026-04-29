import type { APIRoute } from "astro";
import { eq } from "drizzle-orm";
import { getDb } from "../../../db/index";
import { siteSettings } from "../../../db/schema";
import { parseRussianPhone } from "../../../lib/phoneRu";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const phoneRaw = String(body.phone ?? "").trim();
  const parsed = phoneRaw ? parseRussianPhone(phoneRaw) : null;

  let phoneDisplay: string;
  let phoneE164: string;

  if (parsed) {
    phoneDisplay = parsed.display;
    phoneE164 = parsed.e164;
  } else if (String(body.phoneDisplay ?? "").trim() && String(body.phoneE164 ?? "").trim()) {
    phoneDisplay = String(body.phoneDisplay ?? "").slice(0, 120);
    phoneE164 = String(body.phoneE164 ?? "").slice(0, 32);
  } else {
    return new Response(
      JSON.stringify({
        error:
          "Укажите корректный телефон (Россия): например +7 999 123-45-67 или 89991234567.",
      }),
      { status: 400 },
    );
  }

  const email = String(body.email ?? "").slice(0, 200);
  const telegramUrl = String(body.telegramUrl ?? "").slice(0, 500);
  const whatsappUrl = String(body.whatsappUrl ?? "").slice(0, 500);

  if (!email || !telegramUrl || !whatsappUrl) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
  }

  const db = getDb();
  db.update(siteSettings)
    .set({
      phoneDisplay,
      phoneE164,
      email,
      telegramUrl,
      whatsappUrl,
    })
    .where(eq(siteSettings.id, 1))
    .run();

  return new Response(JSON.stringify({ ok: true, phoneDisplay, phoneE164 }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
