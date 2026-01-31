import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createSchemaFactory } from "drizzle-zod";
import { z } from "zod";

// 咨询表单数据表
export const consultations = pgTable(
  "consultations",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 128 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    company: varchar("company", { length: 255 }).notNull(),
    requirement: text("requirement").notNull(),
    status: varchar("status", { length: 50 }).notNull().default("pending"), // pending, processing, completed
    remark: text("remark"), // 备注信息
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    phoneIdx: index("consultations_phone_idx").on(table.phone),
    statusIdx: index("consultations_status_idx").on(table.status),
    createdAtIdx: index("consultations_created_at_idx").on(table.createdAt),
  })
);

// 网站内容板块表
export const websiteSections = pgTable(
  "website_sections",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    sectionKey: varchar("section_key", { length: 50 }).notNull().unique(), // 板块唯一标识：advantages, features, workflow, pricing
    sectionTitle: varchar("section_title", { length: 255 }).notNull(), // 板块标题
    sectionDescription: text("section_description"), // 板块描述
    items: jsonb("items").notNull(), // 板块内容项的JSON数组
    displayOrder: integer("display_order").notNull().default(0), // 显示顺序
    isActive: boolean("is_active").notNull().default(true), // 是否启用
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    sectionKeyIdx: index("website_sections_section_key_idx").on(
      table.sectionKey
    ),
    displayOrderIdx: index("website_sections_display_order_idx").on(
      table.displayOrder
    ),
  })
);

// 主题配置表
export const themeSettings = pgTable(
  "theme_settings",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    themeKey: varchar("theme_key", { length: 50 }).notNull().default("deep-space"), // 主题key：deep-space, midnight, ocean, twilight, dawn, light
    isActive: boolean("is_active").notNull().default(true), // 是否启用
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    themeKeyIdx: index("theme_settings_theme_key_idx").on(table.themeKey),
    isActiveIdx: index("theme_settings_is_active_idx").on(table.isActive),
  })
);

// 使用 createSchemaFactory 配置 date coercion
const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

// Zod schemas for validation - 咨询
export const insertConsultationSchema = createCoercedInsertSchema(
  consultations
).pick({
  name: true,
  phone: true,
  company: true,
  requirement: true,
});

export const updateConsultationSchema = createCoercedInsertSchema(
  consultations
)
  .pick({
    status: true,
    remark: true,
  })
  .partial();

// Zod schemas for validation - 网站板块
export const insertWebsiteSectionSchema = createCoercedInsertSchema(
  websiteSections
).pick({
  sectionKey: true,
  sectionTitle: true,
  sectionDescription: true,
  items: true,
  displayOrder: true,
  isActive: true,
});

export const updateWebsiteSectionSchema = createCoercedInsertSchema(
  websiteSections
)
  .pick({
    sectionTitle: true,
    sectionDescription: true,
    items: true,
    displayOrder: true,
    isActive: true,
  })
  .partial();

// Zod schemas for validation - 主题设置
export const insertThemeSettingSchema = createCoercedInsertSchema(
  themeSettings
).pick({
  themeKey: true,
  isActive: true,
});

export const updateThemeSettingSchema = createCoercedInsertSchema(
  themeSettings
)
  .pick({
    themeKey: true,
    isActive: true,
  })
  .partial();

// TypeScript types
export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = z.infer<typeof insertConsultationSchema>;
export type UpdateConsultation = z.infer<typeof updateConsultationSchema>;

export type WebsiteSection = typeof websiteSections.$inferSelect;
export type InsertWebsiteSection = z.infer<typeof insertWebsiteSectionSchema>;
export type UpdateWebsiteSection = z.infer<typeof updateWebsiteSectionSchema>;

export type ThemeSetting = typeof themeSettings.$inferSelect;
export type InsertThemeSetting = z.infer<typeof insertThemeSettingSchema>;
export type UpdateThemeSetting = z.infer<typeof updateThemeSettingSchema>;
