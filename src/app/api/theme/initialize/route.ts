import { NextResponse } from 'next/server';
import { initializeDefaultTheme } from '@/storage/database/themeManager';

/**
 * POST /api/theme/initialize
 * 初始化默认主题
 */
export async function POST() {
  try {
    await initializeDefaultTheme();

    return NextResponse.json({
      success: true,
      message: '主题初始化成功',
    });
  } catch (error) {
    console.error('初始化主题失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '初始化主题失败',
      },
      { status: 500 }
    );
  }
}
