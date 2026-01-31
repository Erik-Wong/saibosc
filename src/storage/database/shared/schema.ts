import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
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

// 使用 createSchemaFactory 配置 date coercion
const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

// Zod schemas for validation
export const insertConsultationSchema = createCoercedInsertSchema(consultations).pick({
  name: true,
  phone: true,
  company: true,
  requirement: true,
});

export const updateConsultationSchema = createCoercedInsertSchema(consultations)
  .pick({
    status: true,
    remark: true,
  })
  .partial();

// TypeScript types
export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = z.infer<typeof insertConsultationSchema>;
export type UpdateConsultation = z.infer<typeof updateConsultationSchema>;
