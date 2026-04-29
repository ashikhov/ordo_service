import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey(),
  phoneDisplay: text("phone_display").notNull(),
  phoneE164: text("phone_e164").notNull(),
  email: text("email").notNull(),
  telegramUrl: text("telegram_url").notNull(),
  whatsappUrl: text("whatsapp_url").notNull(),
  processTitle: text("process_title").notNull(),
});

/** Логотипы технологий для блока «стек» на карточках кейсов; slug — для миграции со старых stack_json из строковых ключей. */
export const technologies = sqliteTable("technologies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sortOrder: integer("sort_order").notNull(),
  slug: text("slug"),
  label: text("label").notNull(),
  logoUrl: text("logo_url").notNull(),
  logoAlt: text("logo_alt").notNull(),
  logoWidth: integer("logo_width").notNull(),
  logoHeight: integer("logo_height").notNull(),
});

export const cases = sqliteTable("cases", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sortOrder: integer("sort_order").notNull(),
  title: text("title").notNull(),
  logoUrl: text("logo_url").notNull(),
  logoAlt: text("logo_alt").notNull(),
  logoWidth: integer("logo_width").notNull(),
  logoHeight: integer("logo_height").notNull(),
  avatarUrl: text("avatar_url").notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  quote: text("quote").notNull(),
  metricsJson: text("metrics_json").notNull(),
  stackJson: text("stack_json").notNull(),
});

export const processCards = sqliteTable("process_cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sortOrder: integer("sort_order").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  theme: text("theme").notNull(),
});

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sortOrder: integer("sort_order").notNull(),
  columnPosition: text("column_position").notNull(),
  variant: text("variant").notNull().default("default"),
  text: text("text").notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  avatarUrl: text("avatar_url").notNull(),
});

/** Заявки с форм на сайте (имя, телефон, комментарий, способ связи). */
export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  comment: text("comment").notNull().default(""),
  contactMethod: text("contact_method").notNull(),
});
