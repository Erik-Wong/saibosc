import { NextResponse } from 'next/server';
import { ThemeSettingManager } from '@/storage/database/themeSettingManager';

/**
 * POST /api/theme-settings/initialize
 * 初始化默认主题设置
 */
export async function POST() {
  try {
    await ThemeSettingManager.initializeDefaultTheme();

    return NextResponse.json({
      success: true,
      message: '主题设置初始化完成',
    });
  } catch (error) {
    console.error('初始化主题设置失败:', error);
    return NextResponse.json(
      { success: false, error: '初始化主题设置失败' },
      { status: 500 }
    );
  }
}
