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
    const collection = await getCollection<any>(this.collectionName);
    
    const now = new Date();
    const section: WebsiteSection = {
      ...validated,
      id: generateId(),
      items: validated.items || [],
      createdAt: now,
      updatedAt: undefined,
    };
    
    const result = await collection.insertOne(section);
    section.id = result.insertedId.toString();
    
    return section;
  }

  /**
   * 获取所有网站区块
   */
  async getAllWebsiteSections(): Promise<WebsiteSection[]> {
    const collection = await getCollection<any>(this.collectionName);
    return collection.find({}).sort({ order: 1, createdAt: 1 }).toArray();
  }

  /**
   * 根据 id 获取网站区块
   */
  async getWebsiteSectionById(id: string): Promise<WebsiteSection | null> {
    const collection = await getCollection<any>(this.collectionName);
    const section = await collection.findOne({ _id: id });
    return section || null;
  }

  /**
   * 根据 sectionName 获取网站区块
   */
  async getWebsiteSectionByName(sectionName: string): Promise<WebsiteSection | null> {
    const collection = await getCollection<any>(this.collectionName);
    const section = await collection.findOne({ sectionName });
    return section || null;
  }

  /**
   * 批量创建或更新网站区块（初始化数据）
   */
  async upsertWebsiteSections(
    sections: Array<{ sectionName: string; title: string; subtitle: string; items?: WebsiteSection['items'] }>
  ): Promise<void> {
    const collection = await getCollection<any>(this.collectionName);
    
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
        const now = new Date();
        const newSection: WebsiteSection = {
          ...validated,
          id: generateId(),
          items: validated.items || [],
          createdAt: now,
          updatedAt: undefined,
        };
        await collection.insertOne(newSection);
      }
    }
  }

  /**
   * 更新网站区块
   */
  async updateWebsiteSection(id: string, data: UpdateWebsiteSection): Promise<WebsiteSection | null> {
    const validated = updateWebsiteSectionSchema.parse(data);
    const collection = await getCollection<any>(this.collectionName);
    
    const updateData: Partial<WebsiteSection> = {
      ...validated,
      updatedAt: new Date(),
    };
    
    const result = await collection.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { returnDocument: 'after' }
    );
    
    return result || null;
  }

  /**
   * 删除网站区块
   */
  async deleteWebsiteSection(id: string): Promise<boolean> {
    const collection = await getCollection<any>(this.collectionName);
    const result = await collection.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  /**
   * 更新区块顺序
   */
  async updateSectionOrder(id: string, order: number): Promise<WebsiteSection | null> {
    const collection = await getCollection<any>(this.collectionName);
    
    const result = await collection.findOneAndUpdate(
      { _id: id },
      { $set: { order, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    
    return result || null;
  }
}

export const websiteSectionManager = new WebsiteSectionManager();
