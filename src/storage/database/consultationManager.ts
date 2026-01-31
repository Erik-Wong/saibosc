import { eq, and, desc, sql, SQL } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  consultations,
  insertConsultationSchema,
  updateConsultationSchema,
} from "./shared/schema";
import type {
  Consultation,
  InsertConsultation,
  UpdateConsultation,
} from "./shared/schema";

export class ConsultationManager {
  /**
   * 创建咨询记录
   */
  async createConsultation(
    data: InsertConsultation
  ): Promise<Consultation> {
    const db = await getDb();
    const validated = insertConsultationSchema.parse(data);
    const [consultation] = await db
      .insert(consultations)
      .values(validated)
      .returning();
    return consultation;
  }

  /**
   * 获取咨询列表
   */
  async getConsultations(options: {
    skip?: number;
    limit?: number;
    filters?: {
      status?: string;
      phone?: string;
      keyword?: string;
    };
  } = {}): Promise<{ data: Consultation[]; total: number }> {
    const { skip = 0, limit = 10, filters = {} } = options;
    const db = await getDb();

    // 构建查询条件
    const conditions: SQL[] = [];

    if (filters.status !== undefined) {
      conditions.push(eq(consultations.status, filters.status));
    }

    if (filters.phone !== undefined) {
      conditions.push(eq(consultations.phone, filters.phone));
    }

    // 关键词搜索（姓名、公司、需求）
    if (filters.keyword) {
      conditions.push(
        sql`(
          ${consultations.name} ILIKE ${`%${filters.keyword}%`} OR
          ${consultations.company} ILIKE ${`%${filters.keyword}%`} OR
          ${consultations.requirement} ILIKE ${`%${filters.keyword}%`}
        )`
      );
    }

    // 查询总数
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(consultations)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // 查询数据 - 使用条件查询构建
    const data = conditions.length > 0
      ? await db
          .select()
          .from(consultations)
          .where(and(...conditions))
          .orderBy(desc(consultations.createdAt))
          .limit(limit)
          .offset(skip)
      : await db
          .select()
          .from(consultations)
          .orderBy(desc(consultations.createdAt))
          .limit(limit)
          .offset(skip);

    return {
      data,
      total: Number(count),
    };
  }

  /**
   * 根据 ID 获取咨询记录
   */
  async getConsultationById(id: string): Promise<Consultation | null> {
    const db = await getDb();
    const [consultation] = await db
      .select()
      .from(consultations)
      .where(eq(consultations.id, id));
    return consultation || null;
  }

  /**
   * 更新咨询记录（状态和备注）
   */
  async updateConsultation(
    id: string,
    data: UpdateConsultation
  ): Promise<Consultation | null> {
    const db = await getDb();
    const validated = updateConsultationSchema.parse(data);
    const [consultation] = await db
      .update(consultations)
      .set({ ...validated, updatedAt: new Date() })
      .where(eq(consultations.id, id))
      .returning();
    return consultation || null;
  }

  /**
   * 删除咨询记录
   */
  async deleteConsultation(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(consultations).where(eq(consultations.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 获取统计数据
   */
  async getStatistics(): Promise<{
    total: number;
    pending: number;
    processing: number;
    completed: number;
  }> {
    const db = await getDb();

    const [total] = await db
      .select({ count: sql<number>`count(*)` })
      .from(consultations);

    const [pending] = await db
      .select({ count: sql<number>`count(*)` })
      .from(consultations)
      .where(eq(consultations.status, "pending"));

    const [processing] = await db
      .select({ count: sql<number>`count(*)` })
      .from(consultations)
      .where(eq(consultations.status, "processing"));

    const [completed] = await db
      .select({ count: sql<number>`count(*)` })
      .from(consultations)
      .where(eq(consultations.status, "completed"));

    return {
      total: Number(total.count),
      pending: Number(pending.count),
      processing: Number(processing.count),
      completed: Number(completed.count),
    };
  }
}

export const consultationManager = new ConsultationManager();
