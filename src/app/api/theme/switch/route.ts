import { NextResponse } from 'next/server';
import { switchTheme } from '@/storage/database/themeManager';
import type { ThemeSetting } from '@/storage/database/shared/schema';

interface SwitchRequest {
  themeKey: string;
}

/**
 * POST /api/theme/switch
 * 切换主题
 */
export async function POST(request: Request) {
  try {
    const body: SwitchRequest = await request.json();
    const { themeKey } = body;

    if (!themeKey) {
      return NextResponse.json(
        {
          success: false,
          error: '主题key不能为空',
        },
        { status: 400 }
      );
    }

    // 验证主题key是否有效
    const validThemes = ['tech-blue', 'cyber-purple', 'forest-green', 'fire-red', 'aurora-cyan', 'starry-gold'];
    if (!validThemes.includes(themeKey)) {
      return NextResponse.json(
        {
          success: false,
          error: '无效的主题key',
        },
        { status: 400 }
      );
    }

    const newTheme: ThemeSetting = await switchTheme(themeKey);

    return NextResponse.json({
      success: true,
      data: newTheme,
      message: '主题切换成功',
    });
  } catch (error) {
    console.error('切换主题失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '切换主题失败',
      },
      { status: 500 }
    );
  }
}
