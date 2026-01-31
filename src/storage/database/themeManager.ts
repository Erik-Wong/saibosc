import { eq, desc, sql } from 'drizzle-orm';
import { getDb } from 'coze-coding-dev-sdk';
import { themeSettings } from '@/storage/database/shared/schema';
import type { ThemeSetting, InsertThemeSetting, UpdateThemeSetting } from '@/storage/database/shared/schema';

/**
 * 获取当前激活的主题
 */
export async function getActiveTheme(): Promise<ThemeSetting | null> {
  const db = await getDb();
  const result = await db
    .select()
    .from(themeSettings)
    .where(eq(themeSettings.isActive, true))
    .limit(1);

  return result[0] || null;
}

/**
 * 获取所有主题设置
 */
export async function getAllThemeSettings(): Promise<ThemeSetting[]> {
  const db = await getDb();
  return db
    .select()
    .from(themeSettings)
    .orderBy(desc(themeSettings.createdAt));
}

/**
 * 根据ID获取主题设置
 */
export async function getThemeSettingById(id: string): Promise<ThemeSetting | null> {
  const db = await getDb();
  const result = await db
    .select()
    .from(themeSettings)
    .where(eq(themeSettings.id, id))
    .limit(1);

  return result[0] || null;
}

/**
 * 创建主题设置
 */
export async function createThemeSetting(data: InsertThemeSetting): Promise<ThemeSetting> {
  const db = await getDb();
  const [setting] = await db
    .insert(themeSettings)
    .values({
      ...data,
      updatedAt: new Date(),
    })
    .returning();

  return setting;
}

/**
 * 更新主题设置
 */
export async function updateThemeSetting(
  id: string,
  data: UpdateThemeSetting
): Promise<ThemeSetting | null> {
  const db = await getDb();
  const [setting] = await db
    .update(themeSettings)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(themeSettings.id, id))
    .returning();

  return setting || null;
}

/**
 * 切换主题（设置指定主题为激活状态，其他主题设为非激活）
 */
export async function switchTheme(themeKey: string): Promise<ThemeSetting> {
  const db = await getDb();
  // 将所有主题设为非激活状态
  await db
    .update(themeSettings)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(themeSettings.isActive, true));

  // 查找或创建目标主题
  const existing = await db
    .select()
    .from(themeSettings)
    .where(eq(themeSettings.themeKey, themeKey))
    .limit(1);

  if (existing[0]) {
    // 更新已存在的主题为激活状态
    const [updated] = await db
      .update(themeSettings)
      .set({ isActive: true, updatedAt: new Date() })
      .where(eq(themeSettings.themeKey, themeKey))
      .returning();
    return updated;
  } else {
    // 创建新主题设置为激活状态
    return createThemeSetting({ themeKey, isActive: true });
  }
}

/**
 * 删除主题设置
 */
export async function deleteThemeSetting(id: string): Promise<boolean> {
  const db = await getDb();
  await db
    .delete(themeSettings)
    .where(eq(themeSettings.id, id));

  return true;
}

/**
 * 初始化默认主题（深空主题）
 */
export async function initializeDefaultTheme(): Promise<void> {
  const db = await getDb();
  const existing = await db
    .select()
    .from(themeSettings)
    .where(eq(themeSettings.isActive, true))
    .limit(1);

  if (!existing[0]) {
    await createThemeSetting({
      themeKey: 'deep-space',
      isActive: true,
    });
  }
}
