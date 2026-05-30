import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type Database from "better-sqlite3";

const root = process.cwd();

const UPLOAD_REL = "/uploads/seed";
const uploadsDir = process.env.UPLOADS_DIR || join(root, "public", "uploads");

const DEFAULT_TECH_SEED: {
  slug: string;
  label: string;
  srcRel: string;
  destName: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
}[] = [
  {
    slug: "langchain",
    label: "LangChain",
    srcRel: "assets/icons/langchain.svg",
    destName: "tech-langchain.svg",
    logoAlt: "LangChain",
    logoWidth: 50,
    logoHeight: 26,
  },
  {
    slug: "llamaindex",
    label: "LlamaIndex",
    srcRel: "assets/icons/llamaindex.svg",
    destName: "tech-llamaindex.svg",
    logoAlt: "LlamaIndex",
    logoWidth: 25,
    logoHeight: 30,
  },
  {
    slug: "autogen",
    label: "Autogen",
    srcRel: "assets/icons/autogen.svg",
    destName: "tech-autogen.svg",
    logoAlt: "Autogen",
    logoWidth: 29,
    logoHeight: 25,
  },
];

function ensureDir(p: string) {
  mkdirSync(p, { recursive: true });
}

function copySeedIcon(relFromSrc: string, destName: string): string {
  const src = join(root, "src", relFromSrc);
  const destDir = join(uploadsDir, "seed");
  ensureDir(destDir);
  const dest = join(destDir, destName);
  copyFileSync(src, dest);
  return `${UPLOAD_REL}/${destName}`;
}

/** Создаёт таблицу technologies и заполняет дефолтными тремя строками, если она пуста. */
export function ensureTechnologiesTable(sqlite: Database.Database): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS technologies (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      sort_order INTEGER NOT NULL,
      slug TEXT,
      label TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      logo_alt TEXT NOT NULL,
      logo_width INTEGER NOT NULL,
      logo_height INTEGER NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS technologies_slug_unique ON technologies (slug) WHERE slug IS NOT NULL;
  `);

  const cnt = sqlite.prepare("SELECT COUNT(*) AS c FROM technologies").get() as { c: number };
  if (cnt.c > 0) {
    DEFAULT_TECH_SEED.forEach(row => copySeedIcon(row.srcRel, row.destName));
    return;
  }

  const ins = sqlite.prepare(`
    INSERT INTO technologies (sort_order, slug, label, logo_url, logo_alt, logo_width, logo_height)
    VALUES (@sortOrder, @slug, @label, @logoUrl, @logoAlt, @logoWidth, @logoHeight)
  `);

  DEFAULT_TECH_SEED.forEach((row, i) => {
    const logoUrl = copySeedIcon(row.srcRel, row.destName);
    ins.run({
      sortOrder: i,
      slug: row.slug,
      label: row.label,
      logoUrl,
      logoAlt: row.logoAlt,
      logoWidth: row.logoWidth,
      logoHeight: row.logoHeight,
    });
  });
}
