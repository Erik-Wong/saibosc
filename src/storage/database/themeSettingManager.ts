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
    const collection = await getCollection<any>(this.collectionName);
    
    const now = new Date();
    const themeSetting: ThemeSetting = {
      ...validated,
      id: generateId(),
      createdAt: now,
      updatedAt: undefined,
    };
    
    const result = await collection.insertOne(themeSetting);
    themeSetting.id = result.insertedId.toString();
    
    return themeSetting;
  }

  /**
   * 获取所有主题设置
   */
  async getAllThemeSettings(): Promise<ThemeSetting[]> {
    const collection = await getCollection<any>(this.collectionName);
    return collection.find({}).sort({ createdAt: 1 }).toArray();
  }

  /**
   * 获取当前激活的主题设置
   */
  async getActiveThemeSetting(): Promise<ThemeSetting | null> {
    const collection = await getCollection<any>(this.collectionName);
    const theme = await collection.findOne({ isActive: true });
    return theme || null;
  }

  /**
   * 根据 ID 获取主题设置
   */
  async getThemeSettingById(id: string): Promise<ThemeSetting | null> {
    const collection = await getCollection<any>(this.collectionName);
    const theme = await collection.findOne({ _id: id });
    return theme || null;
  }

  /**
   * 更新主题设置
   */
  async updateThemeSetting(id: string, data: UpdateThemeSetting): Promise<ThemeSetting | null> {
    const validated = updateThemeSettingSchema.parse(data);
    const collection = await getCollection<any>(this.collectionName);
    
    const updateData: Partial<ThemeSetting> = {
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
   * 删除主题设置
   */
  async deleteThemeSetting(id: string): Promise<boolean> {
    const collection = await getCollection<any>(this.collectionName);
    const result = await collection.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  /**
   * 激活指定主题
   */
  async activateTheme(id: string): Promise<ThemeSetting | null> {
    const collection = await getCollection<any>(this.collectionName);
    
    // 取消所有其他主题的激活状态
    await collection.updateMany(
      { isActive: true },
      { $set: { isActive: false, updatedAt: new Date() } }
    );
    
    // 激活指定主题
    const result = await collection.findOneAndUpdate(
      { _id: id },
      { $set: { isActive: true, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    
    return result || null;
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
    const collection = await getCollection<any>(this.collectionName);
    
    const [total, active, light, dark] = await Promise.all([
      collection.countDocuments({}),
      collection.countDocuments({ isActive: true }),
      collection.countDocuments({ mode: 'light' }),
      collection.countDocuments({ mode: 'dark' }),
    ]);
    
    return { total, active, light, dark };
  }
}

export const themeSettingManager = new ThemeSettingManager();
