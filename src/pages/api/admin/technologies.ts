import type { APIRoute } from "astro";
import { eq } from "drizzle-orm";
import { getDb } from "../../../db/index";
import { cases as casesTable, technologies as technologiesTable } from "../../../db/schema";

export const prerender = false;

type TechInput = {
  id?: number;
  label: string;
  logoUrl: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
};

function technologyIdsUsedInCases(db: ReturnType<typeof getDb>): Set<number> {
  const slugToId = new Map<string, number>();
  for (const r of db.select().from(technologiesTable).all()) {
    if (r.slug) slugToId.set(r.slug, r.id);
  }
  const used = new Set<number>();
  const rows = db.select({ stackJson: casesTable.stackJson }).from(casesTable).all();
  for (const r of rows) {
    try {
      const parsed = JSON.parse(r.stackJson) as unknown;
      if (!Array.isArray(parsed)) continue;
      if (parsed.every((x): x is number => typeof x === "number")) {
        for (const n of parsed) {
          const id = Math.floor(Number(n));
          if (Number.isFinite(id) && id >= 1) used.add(id);
        }
      } else if (parsed.every((x): x is string => typeof x === "string")) {
        for (const k of parsed) {
          const id = slugToId.get(k);
          if (id !== undefined) used.add(id);
        }
      }
    } catch {
      /* ignore */
    }
  }
  return used;
}

export const POST: APIRoute = async ({ request }) => {
  let body: { technologies?: TechInput[] };
  try {
    body = (await request.json()) as { technologies?: TechInput[] };
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const list = body.technologies;
  if (!Array.isArray(list) || list.length === 0 || list.length > 50) {
    return new Response(JSON.stringify({ error: "Invalid technologies count" }), { status: 400 });
  }

  const db = getDb();

  for (const t of list) {
    if (!t.label?.trim() || !t.logoUrl?.startsWith("/")) {
      return new Response(JSON.stringify({ error: "Invalid technology fields" }), { status: 400 });
    }
    const lw = Number(t.logoWidth);
    const lh = Number(t.logoHeight);
    if (!Number.isFinite(lw) || !Number.isFinite(lh) || lw < 1 || lh < 1) {
      return new Response(JSON.stringify({ error: "Invalid logo dimensions" }), { status: 400 });
    }
  }

  const usedInCases = technologyIdsUsedInCases(db);

  try {
    db.transaction(tx => {
      const kept = new Set<number>();

      list.forEach((t, sortOrder) => {
        const lw = Number(t.logoWidth);
        const lh = Number(t.logoHeight);
        const label = t.label.trim();
        const logoUrl = t.logoUrl.trim();
        const logoAlt = String(t.logoAlt ?? "").slice(0, 200);

        const existingId = typeof t.id === "number" && t.id >= 1 ? Math.floor(t.id) : undefined;
        const row =
          existingId !== undefined
            ? tx.select().from(technologiesTable).where(eq(technologiesTable.id, existingId)).get()
            : undefined;

        if (row) {
          tx.update(technologiesTable)
            .set({
              sortOrder,
              label,
              logoUrl,
              logoAlt,
              logoWidth: lw,
              logoHeight: lh,
            })
            .where(eq(technologiesTable.id, existingId!))
            .run();
          kept.add(existingId!);
        } else {
          const inserted = tx
            .insert(technologiesTable)
            .values({
              sortOrder,
              slug: null,
              label,
              logoUrl,
              logoAlt,
              logoWidth: lw,
              logoHeight: lh,
            })
            .returning({ id: technologiesTable.id })
            .get();
          if (inserted?.id !== undefined) kept.add(inserted.id);
        }
      });

      const allIds = tx.select({ id: technologiesTable.id }).from(technologiesTable).all();
      for (const { id } of allIds) {
        if (kept.has(id)) continue;
        if (usedInCases.has(id)) {
          throw new Error("TECH_IN_USE");
        }
        tx.delete(technologiesTable).where(eq(technologiesTable.id, id)).run();
      }
    });
  } catch (e) {
    if (e instanceof Error && e.message === "TECH_IN_USE") {
      return new Response(
        JSON.stringify({
          error:
            "Нельзя удалить технологию: она указана в кейсе. Снимите её в разделе «Кейсы» и сохраните.",
        }),
        { status: 400 },
      );
    }
    throw e;
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
