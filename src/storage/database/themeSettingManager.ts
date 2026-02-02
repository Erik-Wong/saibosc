import {
  ThemeSetting,
  InsertThemeSetting,
  UpdateThemeSetting,
  insertThemeSettingSchema,
  updateThemeSettingSchema,
} from './shared/mongo-schema';
import { getCollection, generateId } from './shared/cloudbase-client';

export class ThemeSettingManager {
  private collectionName = 'themeSettings';

  /**
   * 创建主题设置
   */
  async createThemeSetting(data: InsertThemeSetting): Promise<ThemeSetting> {
    const validated = insertThemeSettingSchema.parse(data);
    const collection = getCollection(this.collectionName);
    
    const now = new Date();
    const themeSetting: ThemeSetting = {
      ...validated,
      id: generateId(),
      createdAt: now,
      updatedAt: undefined,
    };
    
    const result = await collection.add(themeSetting);
    themeSetting.id = result.id;
    
    return themeSetting;
  }

  /**
   * 获取所有主题设置
   */
  async getAllThemeSettings(): Promise<ThemeSetting[]> {
    const collection = getCollection(this.collectionName);
    
    const result = await collection
      .orderBy('createdAt', 'asc')
      .get();
    
    return result.data.map((item: any) => this.normalizeData(item));
  }

  /**
   * 获取当前激活的主题设置
   */
  async getActiveThemeSetting(): Promise<ThemeSetting | null> {
    const collection = getCollection(this.collectionName);
    const result = await collection.where({ isActive: true }).get();
    
    if (result.data.length === 0) {
      return null;
    }
    
    return this.normalizeData(result.data[0]);
  }

  /**
   * 根据 ID 获取主题设置
   */
  async getThemeSettingById(id: string): Promise<ThemeSetting | null> {
    const collection = getCollection(this.collectionName);
    const result = await collection.doc(id).get();
    
    if (result.data.length === 0) {
      return null;
    }
    
    return this.normalizeData(result.data[0]);
  }

  /**
   * 更新主题设置
   */
  async updateThemeSetting(id: string, data: UpdateThemeSetting): Promise<ThemeSetting | null> {
    const validated = updateThemeSettingSchema.parse(data);
    const collection = getCollection(this.collectionName);
    
    const updateData: Partial<ThemeSetting> = {
      ...validated,
      updatedAt: new Date(),
    };
    
    const result = await collection.doc(id).update(updateData);
    
    if (result.updated === 0) {
      return null;
    }
    
    return this.getThemeSettingById(id);
  }

  /**
   * 删除主题设置
   */
  async deleteThemeSetting(id: string): Promise<boolean> {
    const collection = getCollection(this.collectionName);
    const result = await collection.doc(id).remove();
    return result.deleted > 0;
  }

  /**
   * 激活指定主题
   */
  async activateTheme(id: string): Promise<ThemeSetting | null> {
    const collection = getCollection(this.collectionName);
    
    // 取消所有其他主题的激活状态
    await collection.where({ isActive: true }).update({
      isActive: false,
      updatedAt: new Date()
    });
    
    // 激活指定主题
    const result = await collection.doc(id).update({
      isActive: true,
      updatedAt: new Date()
    });
    
    if (result.updated === 0) {
      return null;
    }
    
    return this.getThemeSettingById(id);
  }

  /**
   * 获取主题设置统计
   */
  async getThemeStatistics(): Promise<{
    total: number;
    active: number;
    light: number;
    dark: number;
  }> {
    const collection = getCollection(this.collectionName);
    
    const [total, active, light, dark] = await Promise.all([
      collection.count(),
      collection.where({ isActive: true }).count(),
      collection.where({ mode: 'light' }).count(),
      collection.where({ mode: 'dark' }).count(),
    ]);
    
    return { 
      total: total.total, 
      active: active.total, 
      light: light.total, 
      dark: dark.total 
    };
  }

  /**
   * 规范化数据（处理日期格式）
   */
  private normalizeData(data: any): ThemeSetting {
    return {
      ...data,
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : undefined,
    };
  }
}

export const themeSettingManager = new ThemeSettingManager();
