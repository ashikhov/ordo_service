import type { APIRoute } from "astro";
import { getDb } from "../../../db/index";
import { reviews as reviewsTable } from "../../../db/schema";

export const prerender = false;

type ReviewInput = {
  columnPosition: string;
  variant: string;
  sortOrder: number;
  text: string;
  authorName: string;
  authorRole: string;
  avatarUrl: string;
};

export const POST: APIRoute = async ({ request }) => {
  let rows: ReviewInput[];
  try {
    const body = (await request.json()) as { reviews?: ReviewInput[] };
    if (!Array.isArray(body.reviews)) throw new Error("bad");
    rows = body.reviews;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  if (rows.length === 0 || rows.length > 30) {
    return new Response(JSON.stringify({ error: "Invalid reviews count" }), { status: 400 });
  }

  for (const r of rows) {
    const cp = r.columnPosition;
    if (cp !== "left" && cp !== "center" && cp !== "right") {
      return new Response(JSON.stringify({ error: "Invalid column" }), { status: 400 });
    }
    if (r.variant !== "default" && r.variant !== "featured") {
      return new Response(JSON.stringify({ error: "Invalid variant" }), { status: 400 });
    }
    if (!r.text?.trim() || !r.authorName?.trim() || !r.avatarUrl?.startsWith("/")) {
      return new Response(JSON.stringify({ error: "Invalid review row" }), { status: 400 });
    }
  }

  const db = getDb();
  db.delete(reviewsTable).run();
  db.insert(reviewsTable)
    .values(
      rows.map(r => ({
        columnPosition: r.columnPosition,
        variant: r.variant,
        sortOrder: Number(r.sortOrder) || 0,
        text: r.text.trim(),
        authorName: r.authorName.trim(),
        authorRole: r.authorRole.trim(),
        avatarUrl: r.avatarUrl.trim(),
      })),
    )
    .run();

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
