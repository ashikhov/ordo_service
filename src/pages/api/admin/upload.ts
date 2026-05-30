import type { APIRoute } from "astro";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const prerender = false;

const ALLOWED = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const MAX_BYTES = 8 * 1024 * 1024;

export const POST: APIRoute = async ({ request }) => {
  const ct = request.headers.get("content-type") ?? "";
  if (!ct.includes("multipart/form-data")) {
    return new Response(JSON.stringify({ error: "Expected multipart/form-data" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const fd = await request.formData();
  const file = fd.get("file");
  if (!(file instanceof File)) {
    return new Response(JSON.stringify({ error: "Missing file" }), { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return new Response(JSON.stringify({ error: "File too large" }), { status: 400 });
  }

  const original = file.name || "upload";
  const ext = extname(original).toLowerCase();
  if (!ALLOWED.has(ext)) {
    return new Response(JSON.stringify({ error: "Unsupported type" }), { status: 400 });
  }

  const mime = file.type || MIME[ext];
  if (mime && MIME[ext] && mime !== MIME[ext] && !mime.includes("svg")) {
    return new Response(JSON.stringify({ error: "MIME mismatch" }), { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const name = `${randomBytes(16).toString("hex")}${ext}`;

  const here = dirname(fileURLToPath(import.meta.url));
  const root = resolve(here, "..", "..", "..", "..");
  const publicUploads = process.env.UPLOADS_DIR || join(root, "public", "uploads");
  mkdirSync(publicUploads, { recursive: true });
  const diskPath = join(publicUploads, name);
  writeFileSync(diskPath, buf);

  const url = `/uploads/${name}`;
  return new Response(JSON.stringify({ ok: true, url }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
