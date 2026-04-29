import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { eq } from "drizzle-orm";
import {
  cases as casesTable,
  processCards,
  reviews as reviewsTable,
  siteSettings,
} from "../src/db/schema.ts";
import { closeDb, getDb } from "../src/db/index.ts";
import { CASE_SEED_ROWS, STACK_KEYS } from "../src/db/seed/cases-data.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function ensureDir(p: string) {
  mkdirSync(p, { recursive: true });
}

const UPLOAD_REL = "/uploads/seed";

function copyAsset(relFromSrc: string, destName: string): string {
  const src = join(root, "src", relFromSrc);
  const destDir = join(root, "public", "uploads", "seed");
  ensureDir(destDir);
  const dest = join(destDir, destName);
  copyFileSync(src, dest);
  return `${UPLOAD_REL}/${destName}`;
}

async function main() {
  const db = getDb();

  const logoUrl = copyAsset("assets/images/mr-doors-logo.png", "mr-doors-logo.png");
  const avatarUrl = copyAsset("assets/images/avatar.png", "avatar.png");

  const avatarFiles: Record<string, string> = {
    "andrey-rubtsov": copyAsset(
      "assets/images/user-avatars/andrey-rubtsov.png",
      "andrey-rubtsov.png",
    ),
    "andrey-rubtsov-2": copyAsset(
      "assets/images/user-avatars/andrey-rubtsov-2.png",
      "andrey-rubtsov-2.png",
    ),
    angelina: copyAsset("assets/images/user-avatars/angelina-rubtsova.png", "angelina-rubtsova.png"),
    evgeny: copyAsset("assets/images/user-avatars/evgeny-petrov.png", "evgeny-petrov.png"),
    irina: copyAsset("assets/images/user-avatars/irina-zubtsova.png", "irina-zubtsova.png"),
    marat: copyAsset("assets/images/user-avatars/marat-yusupov.png", "marat-yusupov.png"),
    sergey: copyAsset("assets/images/user-avatars/sergey-kishlov.png", "sergey-kishlov.png"),
    stanislav: copyAsset(
      "assets/images/user-avatars/stanislav-khodchinko.png",
      "stanislav-khodchinko.png",
    ),
    vasily: copyAsset("assets/images/user-avatars/vasily-kuznetsov.png", "vasily-kuznetsov.png"),
  };

  const stackJson = JSON.stringify([...STACK_KEYS]);

  const existing = db.select().from(siteSettings).where(eq(siteSettings.id, 1)).get();
  if (existing) {
    console.log("Database already seeded (site_settings row exists). Skip.");
    closeDb();
    return;
  }

  db.insert(siteSettings)
    .values({
      id: 1,
      phoneDisplay: "+7 (999) 999-99-99",
      phoneE164: "+79999999999",
      email: "info@ordoai.ru",
      telegramUrl: "https://t.me/ordoai",
      whatsappUrl: "https://wa.me/79999999999",
      processTitle: "Берем весь процесс на себя",
    })
    .run();

  db.insert(casesTable)
    .values(
      CASE_SEED_ROWS.map((row, i) => ({
        sortOrder: i,
        title: row.title,
        logoUrl,
        logoAlt: row.logoAlt,
        logoWidth: row.logoWidth,
        logoHeight: row.logoHeight,
        avatarUrl,
        authorName: row.authorName,
        authorRole: row.authorRole,
        quote: row.quote,
        metricsJson: JSON.stringify(row.metrics),
        stackJson,
      })),
    )
    .run();

  const processSeed = [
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

  db.insert(processCards)
    .values(processSeed.map((p, i) => ({ ...p, sortOrder: i })))
    .run();

  type Rev = {
    columnPosition: "left" | "center" | "right";
    variant: "default" | "featured";
    sortOrder: number;
    text: string;
    authorName: string;
    authorRole: string;
    avatarKey: keyof typeof avatarFiles;
  };

  const reviewSeed: Rev[] = [
    {
      columnPosition: "left",
      variant: "default",
      sortOrder: 0,
      text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
      authorName: "Андрей Рубцов",
      authorRole: "CEO МагнитТех",
      avatarKey: "andrey-rubtsov",
    },
    {
      columnPosition: "left",
      variant: "default",
      sortOrder: 1,
      text: "Благодаря разработанному ИИ-решению, мы добились ключевых результатов за 2 месяца после внедрения",
      authorName: "Сергей Кишлов",
      authorRole: "PO ПИ Unipage",
      avatarKey: "sergey",
    },
    {
      columnPosition: "left",
      variant: "default",
      sortOrder: 2,
      text: "Увеличили продажи в 5 раз благодаря экспертности Ordo AI",
      authorName: "Ангелина Рубцова",
      authorRole: "PO Буквоед",
      avatarKey: "angelina",
    },
    {
      columnPosition: "left",
      variant: "default",
      sortOrder: 3,
      text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
      authorName: "Марат Юсупов",
      authorRole: "Руководитель Schola.School",
      avatarKey: "marat",
    },
    {
      columnPosition: "center",
      variant: "featured",
      sortOrder: 0,
      text: "Мы получили не просто программное обеспечение, а стратегическое конкурентное преимущество, полностью настроенное под наши цели. Рекомендуем название вашей компании как надежного и высококвалифицированного партнера в сфере кастомной разработки ИИ.",
      authorName: "Василий Кузнецов",
      authorRole: "PR Менеджер МК",
      avatarKey: "vasily",
    },
    {
      columnPosition: "right",
      variant: "default",
      sortOrder: 0,
      text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
      authorName: "Андрей Рубцов",
      authorRole: "PO Буквоед",
      avatarKey: "andrey-rubtsov-2",
    },
    {
      columnPosition: "right",
      variant: "default",
      sortOrder: 1,
      text: "Одно из лучших решений для нашего развития, которое дало краткосрочный результат.",
      authorName: "Евгений Петров",
      authorRole: "CEO ЮгТех",
      avatarKey: "evgeny",
    },
    {
      columnPosition: "right",
      variant: "default",
      sortOrder: 2,
      text: "Создали стратегическое преимущество, а не просто продукт",
      authorName: "Ирина Зубцова",
      authorRole: "PO Буквоед",
      avatarKey: "irina",
    },
    {
      columnPosition: "right",
      variant: "default",
      sortOrder: 3,
      text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
      authorName: "Станислав Ходчинко",
      authorRole: "PO Буквоед",
      avatarKey: "stanislav",
    },
  ];

  db.insert(reviewsTable)
    .values(
      reviewSeed.map(r => ({
        columnPosition: r.columnPosition,
        variant: r.variant,
        sortOrder: r.sortOrder,
        text: r.text,
        authorName: r.authorName,
        authorRole: r.authorRole,
        avatarUrl: avatarFiles[r.avatarKey],
      })),
    )
    .run();

  console.log("Seed completed.");
  closeDb();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
