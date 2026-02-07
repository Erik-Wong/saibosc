import { eq, and, desc, sql } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  partners,
  insertPartnerSchema,
  updatePartnerSchema,
} from "./shared/schema";
import type {
  Partner,
  InsertPartner,
  UpdatePartner,
} from "./shared/schema";

export class PartnerManager {
  /**
   * 创建合作品牌
   */
  async createPartner(
    data: InsertPartner
  ): Promise<Partner> {
    const db = await getDb();
    const validated = insertPartnerSchema.parse(data);
    const [partner] = await db
      .insert(partners)
      .values(validated)
      .returning();
    return partner;
  }

  /**
   * 获取合作品牌列表
   */
  async getPartners(options: {
    skip?: number;
    limit?: number;
    filters?: {
      isActive?: boolean;
    };
  } = {}): Promise<{ data: Partner[]; total: number }> {
    const { skip = 0, limit = 100, filters = {} } = options;
    const db = await getDb();

    // 构建查询条件
    const conditions: any[] = [];

    if (filters.isActive !== undefined) {
      conditions.push(eq(partners.isActive, filters.isActive));
    }

    // 查询总数
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(partners)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // 查询数据
    const query = db
      .select()
      .from(partners)
      .orderBy(partners.displayOrder, desc(partners.createdAt));

    const data = await (conditions.length > 0
      ? query.where(and(...conditions))
      : query
    ).limit(limit).offset(skip);

    return {
      data,
      total: Number(count),
    };
  }

  /**
   * 根据 ID 获取合作品牌
   */
  async getPartnerById(id: string): Promise<Partner | null> {
    const db = await getDb();
    const [partner] = await db
      .select()
      .from(partners)
      .where(eq(partners.id, id));
    return partner || null;
  }

  /**
   * 更新合作品牌
   */
  async updatePartner(
    id: string,
    data: UpdatePartner
  ): Promise<Partner | null> {
    const db = await getDb();
    const validated = updatePartnerSchema.parse(data);
    const [partner] = await db
      .update(partners)
      .set({ ...validated, updatedAt: new Date().toISOString() })
      .where(eq(partners.id, id))
      .returning();
    return partner || null;
  }

  /**
   * 删除合作品牌
   */
  async deletePartner(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(partners).where(eq(partners.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const partnerManager = new PartnerManager();
