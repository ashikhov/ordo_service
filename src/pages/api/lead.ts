import type { APIRoute } from "astro";
import { getDb } from "../../db/index";
import { leads as leadsTable } from "../../db/schema";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let body: { name?: unknown; phone?: unknown; comment?: unknown; contactMethod?: unknown; personalDataConsent?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return new Response(JSON.stringify({ error: "Некорректные данные" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const name = String(body.name ?? "").trim().slice(0, 200);
  const phone = String(body.phone ?? "").trim().slice(0, 40);
  const comment = String(body.comment ?? "").trim().slice(0, 500);
  const contactMethodRaw = String(body.contactMethod ?? "").trim().toLowerCase();
  const hasPersonalDataConsent = body.personalDataConsent === true;

  if (name.length < 2) {
    return new Response(JSON.stringify({ error: "Укажите имя" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!phone || phone.replace(/\D/g, "").length < 10) {
    return new Response(JSON.stringify({ error: "Укажите корректный телефон" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const contactMethod = contactMethodRaw;
  if (!/^[a-z0-9_-]{1,32}$/.test(contactMethod)) {
    return new Response(JSON.stringify({ error: "Выберите способ связи" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!hasPersonalDataConsent) {
    return new Response(JSON.stringify({ error: "Подтвердите согласие на обработку персональных данных" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const db = getDb();
  db.insert(leadsTable)
    .values({
      createdAt: Date.now(),
      name,
      phone,
      comment,
      contactMethod,
    })
    .run();

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
