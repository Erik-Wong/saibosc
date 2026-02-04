import { eq } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import { themeSettings } from '@/storage/database/shared/schema';
import type { ThemeSetting, InsertThemeSetting, UpdateThemeSetting } from '@/storage/database/shared/schema';

/**
 * 主题设置管理器
 */
export class ThemeSettingManager {
  /**
   * 获取主题设置
   */
  static async getThemeSetting(key: string): Promise<ThemeSetting | null> {
    try {
      const db = await getDb();
      const result = await db
        .select()
        .from(themeSettings)
        .where(eq(themeSettings.key, key))
        .limit(1);

      return result[0] || null;
    } catch (error) {
      console.error('获取主题设置失败:', error);
      return null;
    }
  }

  /**
   * 获取当前主题
   */
  static async getCurrentTheme(): Promise<'dark' | 'light'> {
    try {
      const setting = await this.getThemeSetting('theme');
      return (setting?.value as 'dark' | 'light') || 'dark';
    } catch (error) {
      console.error('获取当前主题失败:', error);
      return 'dark';
    }
  }

  /**
   * 更新主题设置
   */
  static async updateThemeSetting(
    key: string,
    data: UpdateThemeSetting
  ): Promise<ThemeSetting | null> {
    try {
      const db = await getDb();
      const result = await db
        .update(themeSettings)
        .set({
          ...data,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(themeSettings.key, key))
        .returning();

      return result[0] || null;
    } catch (error) {
      console.error('更新主题设置失败:', error);
      return null;
    }
  }

  /**
   * 设置当前主题
   */
  static async setCurrentTheme(theme: 'dark' | 'light'): Promise<boolean> {
    try {
      const existing = await this.getThemeSetting('theme');
      const db = await getDb();

      if (existing) {
        // 更新现有设置
        await this.updateThemeSetting('theme', { value: theme });
      } else {
        // 创建新设置
        await db.insert(themeSettings).values({
          key: 'theme',
          value: theme,
          description: '网站主题设置：dark 或 light',
        });
      }

      return true;
    } catch (error) {
      console.error('设置当前主题失败:', error);
      return false;
    }
  }

  /**
   * 初始化默认主题设置
   */
  static async initializeDefaultTheme(): Promise<void> {
    try {
      const existing = await this.getThemeSetting('theme');

      if (!existing) {
        const db = await getDb();
        await db.insert(themeSettings).values({
          key: 'theme',
          value: 'dark',
          description: '网站主题设置：dark 或 light',
        });
        console.log('默认主题设置初始化完成');
      }
    } catch (error) {
      console.error('初始化默认主题设置失败:', error);
    }
  }

  /**
   * 获取所有主题设置
   */
  static async getAllThemeSettings(): Promise<ThemeSetting[]> {
    try {
      const db = await getDb();
      const result = await db.select().from(themeSettings);
      return result;
    } catch (error) {
      console.error('获取所有主题设置失败:', error);
      return [];
    }
  }
}
