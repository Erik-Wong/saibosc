import { pgTable, index, varchar, text, timestamp, unique, jsonb, integer, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { createSchemaFactory } from "drizzle-zod"
import { z } from "zod"

const gen_random_uuid = () => sql`gen_random_uuid()`



export const consultations = pgTable("consultations", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	name: varchar({ length: 128 }).notNull(),
	phone: varchar({ length: 20 }).notNull(),
	company: varchar({ length: 255 }).notNull(),
	requirement: text().notNull(),
	status: varchar({ length: 50 }).default('pending').notNull(),
	remark: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("consultations_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	index("consultations_phone_idx").using("btree", table.phone.asc().nullsLast().op("text_ops")),
	index("consultations_status_idx").using("btree", table.status.asc().nullsLast().op("text_ops")),
]);

export const themeSettings = pgTable("theme_settings", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	key: varchar({ length: 50 }).notNull(),
	value: text().notNull(),
	description: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("theme_settings_key_idx").using("btree", table.key.asc().nullsLast().op("text_ops")),
	unique("theme_settings_key_key").on(table.key),
]);

export const websiteSections = pgTable("website_sections", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	sectionKey: varchar("section_key", { length: 50 }).notNull(),
	sectionTitle: varchar("section_title", { length: 255 }).notNull(),
	sectionDescription: text("section_description"),
	items: jsonb().notNull(),
	displayOrder: integer("display_order").default(0).notNull(),
	isActive: boolean("is_active").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("website_sections_display_order_idx").using("btree", table.displayOrder.asc().nullsLast().op("int4_ops")),
	index("website_sections_section_key_idx").using("btree", table.sectionKey.asc().nullsLast().op("text_ops")),
	unique("website_sections_section_key_unique").on(table.sectionKey),
]);

export const partners = pgTable("partners", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	name: varchar({ length: 255 }).notNull(),
	logo: text("logo").$type<string>(),
	displayOrder: integer("display_order").default(0).notNull(),
	isActive: boolean("is_active").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("partners_display_order_idx").using("btree", table.displayOrder.asc().nullsLast().op("int4_ops")),
]);

export const users = pgTable("users", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	username: varchar({ length: 50 }).notNull(),
	password: varchar({ length: 255 }).notNull(),
	email: varchar({ length: 255 }),
	role: varchar({ length: 20 }).default('admin').notNull(),
	isActive: boolean("is_active").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("users_username_idx").using("btree", table.username.asc().nullsLast().op("text_ops")),
	unique("users_username_unique").on(table.username),
]);

export const notifications = pgTable("notifications", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	type: varchar({ length: 50 }).notNull(),
	title: varchar({ length: 255 }).notNull(),
	content: text().notNull(),
	isRead: boolean("is_read").default(false).notNull(),
	relatedId: varchar("related_id", { length: 36 }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("notifications_created_at_idx").using("btree", table.createdAt.desc().nullsLast().op("timestamptz_ops")),
	index("notifications_is_read_idx").using("btree", table.isRead.asc().nullsLast().op("bool_ops")),
]);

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
  key: true,
  value: true,
  description: true,
});

export const updateThemeSettingSchema = createCoercedInsertSchema(
  themeSettings
)
  .pick({
    value: true,
    description: true,
  })
  .partial();

// Zod schemas for validation - 合作品牌
export const insertPartnerSchema = createCoercedInsertSchema(
  partners
).pick({
  name: true,
  logo: true,
  displayOrder: true,
  isActive: true,
});

export const updatePartnerSchema = createCoercedInsertSchema(
  partners
)
  .pick({
    name: true,
    logo: true,
    displayOrder: true,
    isActive: true,
  })
  .partial();

// Zod schemas for validation - 用户
export const insertUserSchema = createCoercedInsertSchema(
  users
).pick({
  username: true,
  password: true,
  email: true,
  role: true,
  isActive: true,
});

export const updateUserSchema = createCoercedInsertSchema(
  users
)
  .pick({
    password: true,
    email: true,
    role: true,
    isActive: true,
  })
  .partial();

// Zod schemas for validation - 通知
export const insertNotificationSchema = createCoercedInsertSchema(
  notifications
).pick({
  type: true,
  title: true,
  content: true,
  isRead: true,
  relatedId: true,
});

export const updateNotificationSchema = createCoercedInsertSchema(
  notifications
)
  .pick({
    isRead: true,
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

export type Partner = typeof partners.$inferSelect;
export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type UpdatePartner = z.infer<typeof updatePartnerSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type UpdateNotification = z.infer<typeof updateNotificationSchema>;
