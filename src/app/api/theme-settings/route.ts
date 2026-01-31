import { NextRequest, NextResponse } from 'next/server';
import { ThemeSettingManager } from '@/storage/database/themeSettingManager';

/**
 * GET /api/theme-settings
 * 获取主题设置
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (key) {
      // 获取特定主题设置
      const setting = await ThemeSettingManager.getThemeSetting(key);

      if (!setting) {
        return NextResponse.json(
          { success: false, error: '主题设置不存在' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: setting,
      });
    } else {
      // 获取当前主题
      const currentTheme = await ThemeSettingManager.getCurrentTheme();

      return NextResponse.json({
        success: true,
        data: { theme: currentTheme },
      });
    }
  } catch (error) {
    console.error('获取主题设置失败:', error);
    return NextResponse.json(
      { success: false, error: '获取主题设置失败' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/theme-settings
 * 设置主题
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { theme } = body;

    if (!theme || (theme !== 'dark' && theme !== 'light')) {
      return NextResponse.json(
        { success: false, error: '无效的主题值，必须是 dark 或 light' },
        { status: 400 }
      );
    }

    const success = await ThemeSettingManager.setCurrentTheme(theme);

    if (!success) {
      return NextResponse.json(
        { success: false, error: '设置主题失败' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { theme },
      message: '主题设置成功',
    });
  } catch (error) {
    console.error('设置主题失败:', error);
    return NextResponse.json(
      { success: false, error: '设置主题失败' },
      { status: 500 }
    );
  }
}
