import { NextResponse } from 'next/server';
import { getActiveTheme } from '@/storage/database/themeManager';

/**
 * GET /api/theme/current
 * 获取当前激活的主题
 */
export async function GET() {
  try {
    const activeTheme = await getActiveTheme();

    if (!activeTheme) {
      // 如果没有激活主题，返回默认主题（深空）
      return NextResponse.json({
        success: true,
        data: {
          themeKey: 'deep-space',
          isActive: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: activeTheme,
    });
  } catch (error) {
    console.error('获取激活主题失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取激活主题失败',
      },
      { status: 500 }
    );
  }
}
