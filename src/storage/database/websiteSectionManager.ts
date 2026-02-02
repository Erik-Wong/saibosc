import { Collection } from 'mongodb';
import { getCollection, generateId } from './shared/mongo-client';
import {
  WebsiteSection,
  InsertWebsiteSection,
  UpdateWebsiteSection,
  insertWebsiteSectionSchema,
  updateWebsiteSectionSchema,
} from './shared/mongo-schema';

export class WebsiteSectionManager {
  private async getCollection(): Promise<Collection<WebsiteSection>> {
    return getCollection<WebsiteSection>('websiteSections');
  }

  /**
   * 创建网站区块
   */
  async createWebsiteSection(data: InsertWebsiteSection): Promise<WebsiteSection> {
    const validated = insertWebsiteSectionSchema.parse(data);
    const collection = await this.getCollection();
    
    const now = new Date();
    const section: WebsiteSection = {
      ...validated,
      id: generateId(),
      items: validated.items || [],
      createdAt: now,
      updatedAt: undefined,
    };
    
    await collection.insertOne(section);
    return section;
  }

  /**
   * 获取所有网站区块
   */
  async getAllWebsiteSections(): Promise<WebsiteSection[]> {
    const collection = await this.getCollection();
    return collection.find({}).sort({ order: 1, createdAt: 1 }).toArray();
  }

  /**
   * 根据 sectionId 获取网站区块
   */
  async getWebsiteSectionById(id: string): Promise<WebsiteSection | null> {
    const collection = await this.getCollection();
    const section = await collection.findOne({ id });
    return section || null;
  }

  /**
   * 根据 sectionName 获取网站区块
   */
  async getWebsiteSectionByName(sectionName: string): Promise<WebsiteSection | null> {
    const collection = await this.getCollection();
    const section = await collection.findOne({ sectionName });
    return section || null;
  }

  /**
   * 批量创建或更新网站区块（初始化数据）
   */
  async upsertWebsiteSections(
    sections: Array<{ sectionName: string; title: string; subtitle: string; items?: WebsiteSection['items'] }>
  ): Promise<void> {
    const collection = await this.getCollection();
    
    for (const section of sections) {
      const existing = await collection.findOne({ sectionName: section.sectionName });
      
      if (existing) {
        await collection.updateOne(
          { sectionName: section.sectionName },
          {
            $set: {
              title: section.title,
              subtitle: section.subtitle,
              items: section.items || [],
              updatedAt: new Date(),
            },
          }
        );
      } else {
        const validated = insertWebsiteSectionSchema.parse(section);
        await collection.insertOne({
          ...validated,
          id: generateId(),
          items: validated.items || [],
          order: validated.order || 0,
          createdAt: new Date(),
          updatedAt: undefined,
        });
      }
    }
  }

  /**
   * 更新网站区块
   */
  async updateWebsiteSection(id: string, data: UpdateWebsiteSection): Promise<WebsiteSection | null> {
    const validated = updateWebsiteSectionSchema.parse(data);
    const collection = await this.getCollection();
    
    const updateData: Partial<WebsiteSection> = {
      ...validated,
      updatedAt: new Date(),
    };
    
    const result = await collection.findOneAndUpdate(
      { id },
      { $set: updateData },
      { returnDocument: 'after' }
    );
    
    return result || null;
  }

  /**
   * 删除网站区块
   */
  async deleteWebsiteSection(id: string): Promise<boolean> {
    const collection = await this.getCollection();
    const result = await collection.deleteOne({ id });
    return result.deletedCount > 0;
  }

  /**
   * 更新区块顺序
   */
  async updateSectionOrder(id: string, order: number): Promise<WebsiteSection | null> {
    const collection = await this.getCollection();
    
    const result = await collection.findOneAndUpdate(
      { id },
      { $set: { order, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    
    return result || null;
  }
}

export const websiteSectionManager = new WebsiteSectionManager();
