import { asc, desc, eq } from "drizzle-orm";
import type { ImageMetadata } from "astro";
import legacyPractical from "../data/practicalSolutions.js";
import { getLegacyReputation } from "../data/reputationFallback.js";
import { getDb } from "../db/index";
import { cases, leads, processCards, reviews, siteSettings, technologies } from "../db/schema";
import type { InferSelectModel } from "drizzle-orm";
import type { ReviewsEditorState, ReviewCardFields } from "./reviewsEditorTypes";
import type { CaseMetricVM } from "./caseMetrics";
import { normalizeCaseMetricsFromUnknownArr } from "./caseMetrics";

export type { CaseMetricVM } from "./caseMetrics";

export type SiteSettingsRow = InferSelectModel<typeof siteSettings>;
export type CaseRow = InferSelectModel<typeof cases>;
export type TechnologyRow = InferSelectModel<typeof technologies>;
export type ProcessCardRow = InferSelectModel<typeof processCards>;
export type ReviewRow = InferSelectModel<typeof reviews>;
export type LeadRow = InferSelectModel<typeof leads>;

/** Если SQLite недоступен (например, несовпадение версии Node и better-sqlite3), не рвём страницу — отдаём fallback. */
function withDb<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function getSiteSettings(): SiteSettingsRow | undefined {
  return getDb().select().from(siteSettings).where(eq(siteSettings.id, 1)).get();
}

export function getCasesRows(): CaseRow[] {
  return getDb().select().from(cases).orderBy(asc(cases.sortOrder)).all();
}

export function getProcessCardsRows(): ProcessCardRow[] {
  return getDb().select().from(processCards).orderBy(asc(processCards.sortOrder)).all();
}

export function getReviewsRows(): ReviewRow[] {
  return getDb().select().from(reviews).all();
}

export function getLeadsRows(): LeadRow[] {
  return getDb().select().from(leads).orderBy(desc(leads.createdAt)).all();
}

/** Заявки для страницы админки (пустой массив при недоступной БД). */
export function getLeadsForAdmin(): LeadRow[] {
  return withDb(() => getLeadsRows(), [] as LeadRow[]);
}

export function getTechnologiesRows(): TechnologyRow[] {
  return getDb().select().from(technologies).orderBy(asc(technologies.sortOrder)).all();
}

export type StackItemVM = {
  title: string;
  iconSrc: string;
  iconAlt: string;
  iconWidth: number;
  iconHeight: number;
};

export type PracticalCardVM = {
  title: string;
  logo: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
  stack: StackItemVM[];
  metrics: CaseMetricVM[];
  avatar: string;
  authorName: string;
  authorRole: string;
  quote: string;
};

function buildTechById(rows: TechnologyRow[]): Map<number, TechnologyRow> {
  return new Map(rows.map(r => [r.id, r]));
}

function buildSlugToIdMap(rows: TechnologyRow[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const r of rows) {
    if (r.slug) m.set(r.slug, r.id);
  }
  return m;
}

/** stack_json: id технологий или устаревшие строковые ключи (slug), как в старых сидах. */
export function parseCaseStackJson(stackJson: string, slugToId: Map<string, number>): number[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stackJson);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed) || parsed.length === 0) return [];
  if (parsed.every((x): x is number => typeof x === "number")) {
    return parsed.map(n => Math.floor(Number(n))).filter(n => Number.isFinite(n) && n >= 1);
  }
  if (parsed.every((x): x is string => typeof x === "string")) {
    return parsed.map(k => slugToId.get(k)).filter((id): id is number => id !== undefined);
  }
  return [];
}

export function mapCaseRowToCard(row: CaseRow, techById: Map<number, TechnologyRow>): PracticalCardVM {
  let parsedMetrics: unknown;
  try {
    parsedMetrics = JSON.parse(row.metricsJson);
  } catch {
    parsedMetrics = [];
  }
  const metrics = normalizeCaseMetricsFromUnknownArr(parsedMetrics);
  const slugToId = buildSlugToIdMap([...techById.values()]);
  const ids = parseCaseStackJson(row.stackJson, slugToId);
  const stack: StackItemVM[] = [];
  for (const id of ids) {
    const t = techById.get(id);
    if (t) {
      stack.push({
        title: t.label,
        iconSrc: t.logoUrl,
        iconAlt: t.logoAlt,
        iconWidth: t.logoWidth,
        iconHeight: t.logoHeight,
      });
    }
  }
  return {
    title: row.title,
    logo: row.logoUrl,
    logoAlt: row.logoAlt,
    logoWidth: row.logoWidth,
    logoHeight: row.logoHeight,
    stack,
    metrics,
    avatar: row.avatarUrl,
    authorName: row.authorName,
    authorRole: row.authorRole,
    quote: row.quote,
  };
}

function resolveAssetUrl(u: unknown): string {
  if (typeof u === "string") return u;
  if (u && typeof u === "object" && "src" in u) {
    return String((u as { src: string }).src);
  }
  return "";
}

function legacyCardToPracticalVM(card: (typeof legacyPractical)[number]): PracticalCardVM {
  return {
    title: card.title,
    logo: resolveAssetUrl(card.logo),
    logoAlt: card.logoAlt,
    logoWidth: card.logoWidth,
    logoHeight: card.logoHeight,
    stack: card.stack.map(s => ({
      title: s.title,
      iconSrc: resolveAssetUrl(s.icon),
      iconAlt: s.title,
      iconWidth: s.imageWidth,
      iconHeight: s.imageHeight,
    })),
    metrics: normalizeCaseMetricsFromUnknownArr(card.metrics),
    avatar: resolveAssetUrl(card.avatar),
    authorName: card.authorName,
    authorRole: card.authorRole,
    quote: card.quote,
  };
}

export function getDefaultContacts(): SiteSettingsRow {
  return {
    id: 1,
    phoneDisplay: "+7 (999) 999-99-99",
    phoneE164: "+79999999999",
    email: "info@ordoai.ru",
    telegramUrl: "https://t.me/ordoai",
    whatsappUrl: "https://wa.me/79999999999",
    processTitle: "Берем весь процесс на себя",
  };
}

const DEFAULT_PROCESS_CARDS: { title: string; description: string; theme: "light" | "dark" }[] = [
  {
    title: "Диагностика инфраструктуры",
    description:
      "Изучаем структуру бизнеса: процессы продаж, данные в CRM и ERP, структуру команды.",
    theme: "light",
  },
  {
    title: "Подбираем быстрое и эффективное решение",
    description:
      "Подбираем решение, который даст быстрый положительный результат. На основе нашего опыта и последних технологий анализируем и получаем максимальный эффект",
    theme: "light",
  },
  {
    title: "Строим системное ядро",
    description:
      "Разрабатываем основу, которая даст первые результаты. Закладываем план на дальнейшее масштабирование системы",
    theme: "dark",
  },
  {
    title: "Получаем результат",
    description:
      "Получаем результат через прикладные инструменты, связанные через построенное ядро с вашим бизнесом",
    theme: "dark",
  },
];

export type ReviewCardInput = {
  text: string;
  authorName: string;
  authorRole: string;
  avatar: string | ImageMetadata;
};

export type ReputationLayout = {
  left: ReviewCardInput[];
  center: ReviewCardInput;
  right: ReviewCardInput[];
};

function mapReviewRowsToLayout(rows: ReviewRow[]): ReputationLayout {
  const leftRows = rows
    .filter(r => r.columnPosition === "left")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const centerRows = rows.filter(r => r.columnPosition === "center").sort((a, b) => a.sortOrder - b.sortOrder);
  const rightRows = rows
    .filter(r => r.columnPosition === "right")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const mapOne = (r: ReviewRow): ReviewCardInput => ({
    text: r.text,
    authorName: r.authorName,
    authorRole: r.authorRole,
    avatar: r.avatarUrl,
  });

  const center = centerRows[0];
  if (!center) {
    throw new Error("Reputation data must include a center review");
  }

  return {
    left: leftRows.map(mapOne),
    center: mapOne(center),
    right: rightRows.map(mapOne),
  };
}

export function loadReputation(): ReputationLayout {
  const rows = withDb(() => getReviewsRows(), [] as ReviewRow[]);
  if (rows.length) return mapReviewRowsToLayout(rows);
  return getLegacyReputation();
}

export type { ReviewCardFields, ReviewPayloadRow, ReviewsEditorState } from "./reviewsEditorTypes";
export { reviewsEditorStateToPayload } from "./reviewsEditorPayload";

function rowToReviewFields(r: ReviewRow): ReviewCardFields {
  return {
    text: r.text,
    authorName: r.authorName,
    authorRole: r.authorRole,
    avatarUrl: r.avatarUrl,
  };
}

function mapReviewRowsToEditorState(rows: ReviewRow[]): ReviewsEditorState {
  const left = rows
    .filter(r => r.columnPosition === "left")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(rowToReviewFields);
  const centerRows = rows.filter(r => r.columnPosition === "center").sort((a, b) => a.sortOrder - b.sortOrder);
  const right = rows
    .filter(r => r.columnPosition === "right")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(rowToReviewFields);
  const c0 = centerRows[0];
  return {
    left,
    center: {
      text: c0?.text ?? "",
      authorName: c0?.authorName ?? "",
      authorRole: c0?.authorRole ?? "",
      avatarUrl: c0?.avatarUrl ?? "",
      variant: c0?.variant === "featured" ? "featured" : "default",
    },
    right,
  };
}

function mapLegacyToReviewEditorState(L: ReturnType<typeof getLegacyReputation>): ReviewsEditorState {
  return {
    left: L.left.map(r => ({
      text: r.text,
      authorName: r.authorName,
      authorRole: r.authorRole,
      avatarUrl: resolveAssetUrl(r.avatar),
    })),
    center: {
      text: L.center.text,
      authorName: L.center.authorName,
      authorRole: L.center.authorRole,
      avatarUrl: resolveAssetUrl(L.center.avatar),
      variant: "featured",
    },
    right: L.right.map(r => ({
      text: r.text,
      authorName: r.authorName,
      authorRole: r.authorRole,
      avatarUrl: resolveAssetUrl(r.avatar),
    })),
  };
}

/** Начальное состояние редактора: из БД или статический fallback. */
export function getReviewsEditorState(): ReviewsEditorState {
  const rows = withDb(() => getReviewsRows(), [] as ReviewRow[]);
  if (rows.length) return mapReviewRowsToEditorState(rows);
  return mapLegacyToReviewEditorState(getLegacyReputation());
}

/** Карточки кейсов: из БД или исходный статический модуль. */
export function loadPracticalCards(): PracticalCardVM[] {
  const techRows = withDb(() => getTechnologiesRows(), [] as TechnologyRow[]);
  const techById = buildTechById(techRows);
  const rows = withDb(() => getCasesRows(), [] as CaseRow[]);
  if (rows.length) return rows.map(r => mapCaseRowToCard(r, techById));
  return legacyPractical.map(legacyCardToPracticalVM);
}

export type TechnologyEditorModel = {
  id: number;
  slug?: string | null;
  sortOrder: number;
  label: string;
  logoUrl: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
};

const STATIC_TECH_FALLBACK_EDITOR: TechnologyEditorModel[] = [
  {
    id: 1,
    slug: "langchain",
    sortOrder: 0,
    label: "LangChain",
    logoUrl: "/uploads/seed/tech-langchain.svg",
    logoAlt: "LangChain",
    logoWidth: 50,
    logoHeight: 26,
  },
  {
    id: 2,
    slug: "llamaindex",
    sortOrder: 1,
    label: "LlamaIndex",
    logoUrl: "/uploads/seed/tech-llamaindex.svg",
    logoAlt: "LlamaIndex",
    logoWidth: 25,
    logoHeight: 30,
  },
  {
    id: 3,
    slug: "autogen",
    sortOrder: 2,
    label: "Autogen",
    logoUrl: "/uploads/seed/tech-autogen.svg",
    logoAlt: "Autogen",
    logoWidth: 29,
    logoHeight: 25,
  },
];

function techRowToEditorModel(r: TechnologyRow): TechnologyEditorModel {
  return {
    id: r.id,
    slug: r.slug,
    sortOrder: r.sortOrder,
    label: r.label,
    logoUrl: r.logoUrl,
    logoAlt: r.logoAlt,
    logoWidth: r.logoWidth,
    logoHeight: r.logoHeight,
  };
}

/** Список технологий для форм (кейсы и вкладка «Технологии»). */
export function getTechnologiesForEditor(): TechnologyEditorModel[] {
  const rows = withDb(() => getTechnologiesRows(), [] as TechnologyRow[]);
  if (rows.length) return rows.map(techRowToEditorModel);
  return STATIC_TECH_FALLBACK_EDITOR;
}

/** Форма редактора кейсов (совпадает с телом POST /api/admin/cases). */
export type CaseEditorModel = {
  title: string;
  logoUrl: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
  avatarUrl: string;
  authorName: string;
  authorRole: string;
  quote: string;
  metrics: CaseMetricVM[];
  stackIds: number[];
};

function slugMapFromTechList(techList: TechnologyEditorModel[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const t of techList) {
    if (t.slug) m.set(t.slug, t.id);
  }
  return m;
}

function caseRowToEditorModel(r: CaseRow, techList: TechnologyEditorModel[]): CaseEditorModel {
  const slugToId = slugMapFromTechList(techList);
  let stackIds = parseCaseStackJson(r.stackJson, slugToId);
  if (!stackIds.length && techList.length) stackIds = techList.map(t => t.id);
  let parsedMetrics: unknown;
  try {
    parsedMetrics = JSON.parse(r.metricsJson);
  } catch {
    parsedMetrics = [];
  }
  return {
    title: r.title,
    logoUrl: r.logoUrl,
    logoAlt: r.logoAlt,
    logoWidth: r.logoWidth,
    logoHeight: r.logoHeight,
    avatarUrl: r.avatarUrl,
    authorName: r.authorName,
    authorRole: r.authorRole,
    quote: r.quote,
    metrics: normalizeCaseMetricsFromUnknownArr(parsedMetrics),
    stackIds,
  };
}

function legacyCardToEditorModel(card: (typeof legacyPractical)[number], techList: TechnologyEditorModel[]): CaseEditorModel {
  const titleToId = new Map(techList.map(t => [t.label, t.id]));
  const stackIds = card.stack.map(s => titleToId.get(s.title)).filter((id): id is number => id !== undefined);
  return {
    title: card.title,
    logoUrl: resolveAssetUrl(card.logo),
    logoAlt: card.logoAlt,
    logoWidth: card.logoWidth,
    logoHeight: card.logoHeight,
    avatarUrl: resolveAssetUrl(card.avatar),
    authorName: card.authorName,
    authorRole: card.authorRole,
    quote: card.quote,
    metrics: normalizeCaseMetricsFromUnknownArr(card.metrics),
    stackIds: stackIds.length ? stackIds : techList.map(t => t.id),
  };
}

/** Данные для редактора админки: из БД или те же карточки, что в статическом модуле. */
export function getCasesForEditor(): CaseEditorModel[] {
  const techList = getTechnologiesForEditor();
  const rows = withDb(() => getCasesRows(), [] as CaseRow[]);
  if (rows.length) return rows.map(r => caseRowToEditorModel(r, techList));
  return legacyPractical.map(c => legacyCardToEditorModel(c, techList));
}

export function loadProcessSection(): {
  cards: { title: string; description: string; theme: "light" | "dark" }[];
} {
  return { cards: takeProcessCardsNormalized() };
}

function takeProcessCardsNormalized(): {
  title: string;
  description: string;
  theme: "light" | "dark";
}[] {
  const empty = (): { title: string; description: string; theme: "light" | "dark" } => ({
    title: "",
    description: "",
    theme: "light",
  });
  const raw = withDb(() => getProcessCardsRows(), [] as ProcessCardRow[]);
  let items: { title: string; description: string; theme: "light" | "dark" }[];
  if (raw.length) {
    items = raw.map(r => ({
      title: r.title,
      description: r.description,
      theme: r.theme === "dark" ? "dark" : "light",
    }));
  } else {
    items = [...DEFAULT_PROCESS_CARDS];
  }
  while (items.length < 4) items.push(empty());
  return items.slice(0, 4);
}

/** Данные для редактора админки: из БД или тот же fallback, что и на лендинге. Всегда ровно 4 карточки. */
export function getProcessCardsForEditor(): {
  title: string;
  description: string;
  theme: "light" | "dark";
}[] {
  return takeProcessCardsNormalized();
}

export function loadSiteSettings(): SiteSettingsRow {
  const row = withDb(() => getSiteSettings(), undefined);
  return row ?? getDefaultContacts();
}
