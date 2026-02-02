import {
  WebsiteSection,
  InsertWebsiteSection,
  UpdateWebsiteSection,
  insertWebsiteSectionSchema,
  updateWebsiteSectionSchema,
} from './shared/mongo-schema';
import { getCollection, generateId } from './shared/cloudbase-client';

export class WebsiteSectionManager {
  private collectionName = 'websiteSections';

  /**
   * 创建网站区块
   */
  async createWebsiteSection(data: InsertWebsiteSection): Promise<WebsiteSection> {
    const validated = insertWebsiteSectionSchema.parse(data);
    const collection = getCollection(this.collectionName);
    
    const now = new Date();
    const section: WebsiteSection = {
      ...validated,
      id: generateId(),
      items: validated.items || [],
      createdAt: now,
      updatedAt: undefined,
    };
    
    const result = await collection.add(section);
    section.id = result.id;
    
    return section;
  }

  /**
   * 获取所有网站区块
   */
  async getAllWebsiteSections(): Promise<WebsiteSection[]> {
    const collection = getCollection(this.collectionName);
    
    const result = await collection
      .orderBy('order', 'asc')
      .orderBy('createdAt', 'asc')
      .get();
    
    return result.data.map((item: any) => this.normalizeData(item));
  }

  /**
   * 根据 id 获取网站区块
   */
  async getWebsiteSectionById(id: string): Promise<WebsiteSection | null> {
    const collection = getCollection(this.collectionName);
    const result = await collection.doc(id).get();
    
    if (result.data.length === 0) {
      return null;
    }
    
    return this.normalizeData(result.data[0]);
  }

  /**
   * 根据 sectionName 获取网站区块
   */
  async getWebsiteSectionByName(sectionName: string): Promise<WebsiteSection | null> {
    const collection = getCollection(this.collectionName);
    const result = await collection.where({ sectionName }).get();
    
    if (result.data.length === 0) {
      return null;
    }
    
    return this.normalizeData(result.data[0]);
  }

  /**
   * 批量创建或更新网站区块（初始化数据）
   */
  async upsertWebsiteSections(
    sections: Array<{ sectionName: string; title: string; subtitle: string; items?: WebsiteSection['items'] }>
  ): Promise<void> {
    const collection = getCollection(this.collectionName);
    
    for (const section of sections) {
      const existingResult = await collection.where({ sectionName: section.sectionName }).get();
      
      if (existingResult.data.length > 0) {
        const existingId = existingResult.data[0]._id;
        await collection.doc(existingId).update({
          title: section.title,
          subtitle: section.subtitle,
          items: section.items || [],
          updatedAt: new Date(),
        });
      } else {
        const validated = insertWebsiteSectionSchema.parse(section);
        const now = new Date();
        const newSection: WebsiteSection = {
          ...validated,
          id: generateId(),
          items: validated.items || [],
          createdAt: now,
          updatedAt: undefined,
        };
        await collection.add(newSection);
      }
    }
  }

  /**
   * 更新网站区块
   */
  async updateWebsiteSection(id: string, data: UpdateWebsiteSection): Promise<WebsiteSection | null> {
    const validated = updateWebsiteSectionSchema.parse(data);
    const collection = getCollection(this.collectionName);
    
    const updateData: Partial<WebsiteSection> = {
      ...validated,
      updatedAt: new Date(),
    };
    
    const result = await collection.doc(id).update(updateData);
    
    if (result.updated === 0) {
      return null;
    }
    
    return this.getWebsiteSectionById(id);
  }

  /**
   * 删除网站区块
   */
  async deleteWebsiteSection(id: string): Promise<boolean> {
    const collection = getCollection(this.collectionName);
    const result = await collection.doc(id).remove();
    return result.deleted > 0;
  }

  /**
   * 更新区块顺序
   */
  async updateSectionOrder(id: string, order: number): Promise<WebsiteSection | null> {
    const collection = getCollection(this.collectionName);
    
    const result = await collection.doc(id).update({
      order,
      updatedAt: new Date()
    });
    
    if (result.updated === 0) {
      return null;
    }
    
    return this.getWebsiteSectionById(id);
  }

  /**
   * 规范化数据（处理日期格式）
   */
  private normalizeData(data: any): WebsiteSection {
    return {
      ...data,
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : undefined,
    };
  }
}

export const websiteSectionManager = new WebsiteSectionManager();
