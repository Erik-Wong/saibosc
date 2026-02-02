import { z } from "zod";

/**
 * 咨询表单数据模型
 */
export interface Consultation {
  id: string;
  name: string;
  phone: string;
  company: string;
  requirement: string;
  status: 'pending' | 'processing' | 'completed';
  remark?: string;
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Zod schemas for validation - 咨询
 */
export const insertConsultationSchema = z.object({
  name: z.string().min(1).max(128),
  phone: z.string().min(1).max(20),
  company: z.string().min(1).max(255),
  requirement: z.string().min(1),
});

export const updateConsultationSchema = z.object({
  status: z.enum(['pending', 'processing', 'completed']).optional(),
  remark: z.string().optional(),
});

/**
 * 网站内容板块数据模型
 */
export interface WebsiteSection {
  id: string;
  sectionName: string; // 'coreAdvantages', 'coreFeatures', 'workflow', 'subscriptions'
  title: string;
  subtitle?: string;
  items: any[];
  order: number;
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Zod schemas for validation - 网站板块
 */
export const insertWebsiteSectionSchema = z.object({
  sectionName: z.string().min(1).max(50),
  title: z.string().min(1).max(255),
  subtitle: z.string().optional(),
  items: z.array(z.any()).optional(),
  order: z.number().default(0),
});

export const updateWebsiteSectionSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  items: z.array(z.any()).optional(),
  order: z.number().optional(),
});

/**
 * 网站主题设置数据模型
 */
export interface ThemeSetting {
  id: string;
  mode: 'light' | 'dark'; // 主题模式
  primaryColor?: string; // 主色调
  isActive: boolean; // 是否激活
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Zod schemas for validation - 主题设置
 */
export const insertThemeSettingSchema = z.object({
  mode: z.enum(['light', 'dark']),
  primaryColor: z.string().optional(),
  isActive: z.boolean().default(false),
});

export const updateThemeSettingSchema = z.object({
  mode: z.enum(['light', 'dark']).optional(),
  primaryColor: z.string().optional(),
  isActive: z.boolean().optional(),
});

/**
 * TypeScript types
 */
export type InsertConsultation = z.infer<typeof insertConsultationSchema>;
export type UpdateConsultation = z.infer<typeof updateConsultationSchema>;
export type InsertWebsiteSection = z.infer<typeof insertWebsiteSectionSchema>;
export type UpdateWebsiteSection = z.infer<typeof updateWebsiteSectionSchema>;
export type InsertThemeSetting = z.infer<typeof insertThemeSettingSchema>;
export type UpdateThemeSetting = z.infer<typeof updateThemeSettingSchema>;
