import { eq, and, desc, sql, SQL } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  websiteSections,
  insertWebsiteSectionSchema,
  updateWebsiteSectionSchema,
} from "./shared/schema";
import type {
  WebsiteSection,
  InsertWebsiteSection,
  UpdateWebsiteSection,
} from "./shared/schema";

export class WebsiteSectionManager {
  /**
   * 创建网站板块
   */
  async createSection(data: InsertWebsiteSection): Promise<WebsiteSection> {
    const db = await getDb();
    const validated = insertWebsiteSectionSchema.parse(data);
    const [section] = await db.insert(websiteSections).values(validated).returning();
    return section;
  }

  /**
   * 获取所有启用的板块
   */
  async getActiveSections(): Promise<WebsiteSection[]> {
    const db = await getDb();
    const sections = await db
      .select()
      .from(websiteSections)
      .where(eq(websiteSections.isActive, true))
      .orderBy(websiteSections.displayOrder);
    return sections;
  }

  /**
   * 根据板块 key 获取内容
   */
  async getSectionByKey(sectionKey: string): Promise<WebsiteSection | null> {
    const db = await getDb();
    const [section] = await db
      .select()
      .from(websiteSections)
      .where(eq(websiteSections.sectionKey, sectionKey));
    return section || null;
  }

  /**
   * 获取所有板块（包括未启用的，用于管理后台）
   */
  async getAllSections(): Promise<WebsiteSection[]> {
    const db = await getDb();
    const sections = await db
      .select()
      .from(websiteSections)
      .orderBy(websiteSections.displayOrder);
    return sections;
  }

  /**
   * 更新板块内容
   */
  async updateSection(
    id: string,
    data: UpdateWebsiteSection
  ): Promise<WebsiteSection | null> {
    const db = await getDb();
    const validated = updateWebsiteSectionSchema.parse(data);
    const [section] = await db
      .update(websiteSections)
      .set({ ...validated, updatedAt: new Date().toISOString() })
      .where(eq(websiteSections.id, id))
      .returning();
    return section || null;
  }

  /**
   * 删除板块
   */
  async deleteSection(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(websiteSections).where(eq(websiteSections.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 批量初始化默认数据
   */
  async initializeDefaultData(): Promise<void> {
    const db = await getDb();
    const existing = await db
      .select()
      .from(websiteSections)
      .where(eq(websiteSections.sectionKey, "advantages"));

    if (existing.length > 0) {
      return; // 已有数据，不重复初始化
    }

    const defaultData: InsertWebsiteSection[] = [
      {
        sectionKey: "advantages",
        sectionTitle: "四大维度驱动品牌增长破圈",
        sectionDescription: "传统agency模式的全面升级，效率、成本、效果、门槛全面优化",
        items: [
          {
            icon: "Zap",
            title: "效率倍增",
            desc: "1天完成推广初始化，多语言内容生产效率提升5倍",
            color: "cyan",
          },
          {
            icon: "TrendingDown",
            title: "成本优化",
            desc: "服务费用较传统agency降低70%，人力成本降低60%",
            color: "green",
          },
          {
            icon: "Target",
            title: "效果可控",
            desc: "核心指标明确达标，全渠道实时数据监控",
            color: "purple",
          },
          {
            icon: "Layers",
            title: "门槛极低",
            desc: "非专业人员1小时培训即可操作，30+行业模板",
            color: "orange",
          },
        ],
        displayOrder: 1,
        isActive: true,
      },
      {
        sectionKey: "features",
        sectionTitle: "全流程智能化推广支撑",
        sectionDescription: "从基础配置到智能执行，从数据洞察到品牌资产沉淀，一站式解决方案",
        items: [
          {
            icon: "Cpu",
            title: "基础配置矩阵",
            desc: "30+细分行业模板，自动拆分预算，品牌信息智能采集，竞品智能配置",
            delay: 0,
          },
          {
            icon: "Bot",
            title: "智能执行矩阵",
            desc: "AI用户洞察、全场景AI内容创作（文案1分钟/组、图片3分钟/张、视频5分钟/条）",
            delay: 100,
          },
          {
            icon: "BarChart3",
            title: "数据洞察矩阵",
            desc: "全渠道数据看板，实时展示\"曝光-互动-转化\"三级指标，数据延迟≤5分钟",
            delay: 200,
          },
          {
            title: "核心技术亮点",
            items: [
              "微服务拆分，高可用、灵活扩展",
              "AI模型轻量化，降低算力成本",
              "多模式数据同步，保障时效性",
              "数据可用性99.9%，故障恢复≤2小时",
            ],
          },
        ],
        displayOrder: 2,
        isActive: true,
      },
      {
        sectionKey: "workflow",
        sectionTitle: "五步开启全球智能推广",
        sectionDescription: "简单5步，从注册到效果优化，全程智能化引导",
        items: [
          { step: "01", title: "注册配置", desc: "账号注册+企业认证" },
          { step: "02", title: "智能执行", desc: "生成用户画像" },
          { step: "03", title: "数据监控", desc: "实时查看指标" },
          { step: "04", title: "优化调整", desc: "AI优化建议" },
          { step: "05", title: "资产沉淀", desc: "沉淀推广资产" },
        ],
        displayOrder: 3,
        isActive: true,
      },
      {
        sectionKey: "pricing",
        sectionTitle: "订阅方案",
        sectionDescription: "适配不同阶段品牌需求，灵活选择",
        items: [
          {
            title: "基础版",
            description: "初创跨境品牌冷启动",
            price: 9999,
            unit: "/月",
            features: [
              "基础配置矩阵",
              "AI文案/图片生成",
              "3大核心渠道投放",
              "基础数据看板",
              "7×24小时客服支持",
            ],
            variant: "secondary",
            isRecommended: false,
          },
          {
            title: "高级版",
            description: "成长期品牌多区域扩张",
            price: 29999,
            unit: "/月",
            features: [
              "全类型内容生成（含视频）",
              "8大主流渠道投放+达人推荐",
              "AI优化报告",
              "用户分层+私域引流",
              "1对1专属培训",
            ],
            variant: "primary",
            isRecommended: true,
          },
        ],
        displayOrder: 4,
        isActive: true,
      },
    ];

    await db.insert(websiteSections).values(defaultData);
  }
}

export const websiteSectionManager = new WebsiteSectionManager();
