import type { APIRoute } from "astro";
import { getDb } from "../../../db/index";
import { processCards as processCardsTable } from "../../../db/schema";

export const prerender = false;

type Row = {
  title: string;
  description: string;
  theme: string;
};

export const POST: APIRoute = async ({ request }) => {
  let rows: Row[];
  try {
    const body = (await request.json()) as { cards?: Row[] };
    if (!Array.isArray(body.cards)) throw new Error("bad");
    rows = body.cards;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  if (rows.length !== 4) {
    return new Response(JSON.stringify({ error: "Нужно ровно 4 карточки" }), { status: 400 });
  }

  for (const r of rows) {
    if (!r.title?.trim() || !r.description?.trim()) {
      return new Response(JSON.stringify({ error: "Empty title or description" }), { status: 400 });
    }
    if (r.theme !== "light" && r.theme !== "dark") {
      return new Response(JSON.stringify({ error: "Invalid theme" }), { status: 400 });
    }
  }

  const db = getDb();
  db.delete(processCardsTable).run();
  db.insert(processCardsTable)
    .values(
      rows.map((r, i) => ({
        sortOrder: i,
        title: r.title.trim(),
        description: r.description.trim(),
        theme: r.theme,
      })),
    )
    .run();

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
