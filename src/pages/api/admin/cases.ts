import type { APIRoute } from "astro";
import { getDb } from "../../../db/index";
import { cases as casesTable, technologies as technologiesTable } from "../../../db/schema";

export const prerender = false;

type CaseInput = {
  title: string;
  logoUrl: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
  avatarUrl: string;
  authorName: string;
  authorRole: string;
  quote: string;
  metrics: { value: string; unit: string; description: string; unitSmall?: boolean }[];
  stackIds: number[];
};

export const POST: APIRoute = async ({ request }) => {
  let rows: CaseInput[];
  try {
    const body = (await request.json()) as { cases?: CaseInput[] };
    if (!Array.isArray(body.cases)) throw new Error("bad");
    rows = body.cases;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  if (rows.length === 0 || rows.length > 50) {
    return new Response(JSON.stringify({ error: "Invalid cases count" }), { status: 400 });
  }

  const db = getDb();
  const validTechIds = new Set(
    db
      .select({ id: technologiesTable.id })
      .from(technologiesTable)
      .all()
      .map(r => r.id),
  );

  if (validTechIds.size === 0) {
    return new Response(JSON.stringify({ error: "Нет технологий: добавьте их в разделе «Технологии»" }), {
      status: 400,
    });
  }

  for (const r of rows) {
    if (!r.title?.trim() || !r.quote?.trim()) {
      return new Response(JSON.stringify({ error: "Invalid case fields" }), { status: 400 });
    }
    if (!r.logoUrl?.startsWith("/") || !r.avatarUrl?.startsWith("/")) {
      return new Response(JSON.stringify({ error: "Asset URLs must start with /" }), { status: 400 });
    }
    const lw = Number(r.logoWidth);
    const lh = Number(r.logoHeight);
    if (!Number.isFinite(lw) || !Number.isFinite(lh) || lw < 1 || lh < 1) {
      return new Response(JSON.stringify({ error: "Invalid logo dimensions" }), { status: 400 });
    }
    if (!Array.isArray(r.metrics) || r.metrics.length === 0) {
      return new Response(JSON.stringify({ error: "Metrics required" }), { status: 400 });
    }
    for (const m of r.metrics) {
      if (
        typeof m !== "object" ||
        m === null ||
        typeof (m as { value?: unknown }).value !== "string" ||
        typeof (m as { description?: unknown }).description !== "string"
      ) {
        return new Response(JSON.stringify({ error: "Invalid metric shape" }), { status: 400 });
      }
      const mu = m as { value: string; unit?: unknown; description: string; unitSmall?: unknown };
      const unitStr = typeof mu.unit === "string" ? mu.unit : "";
      if (mu.value.includes("<") || unitStr.includes("<")) {
        return new Response(
          JSON.stringify({ error: "В метриках поля «значение» и «единица» не должны содержать разметку" }),
          { status: 400 },
        );
      }
    }
    if (!Array.isArray(r.stackIds) || r.stackIds.length === 0) {
      return new Response(JSON.stringify({ error: "Выберите хотя бы одну технологию" }), { status: 400 });
    }
    for (const rawId of r.stackIds) {
      const id = Math.floor(Number(rawId));
      if (!Number.isFinite(id) || !validTechIds.has(id)) {
        return new Response(JSON.stringify({ error: "Неизвестная технология в стеке кейса" }), { status: 400 });
      }
    }
  }

  db.delete(casesTable).run();
  db.insert(casesTable)
    .values(
      rows.map((r, i) => ({
        sortOrder: i,
        title: r.title.trim(),
        logoUrl: r.logoUrl.trim(),
        logoAlt: String(r.logoAlt ?? "").slice(0, 200),
        logoWidth: Number(r.logoWidth),
        logoHeight: Number(r.logoHeight),
        avatarUrl: r.avatarUrl.trim(),
        authorName: r.authorName.trim(),
        authorRole: r.authorRole.trim(),
        quote: r.quote.trim(),
        metricsJson: JSON.stringify(
          r.metrics.map(m => ({
            value: m.value.trim(),
            unit: typeof m.unit === "string" ? m.unit.trim() : "",
            description: m.description.trim(),
            ...(m.unitSmall === true ? { unitSmall: true as const } : {}),
          })),
        ),
        stackJson: JSON.stringify(r.stackIds.map(id => Math.floor(Number(id)))),
      })),
    )
    .run();

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
