import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { ThemeSettingManager } from "@/storage/database/themeSettingManager";

/**
 * POST /api/database/init
 * 初始化数据库默认数据
 * 用于部署后自动初始化或手动触发
 */
export async function POST(request: NextRequest) {
  try {
    // 尝试解析请求体，如果为空则使用默认值
    let body: { force?: boolean } = {};
    try {
      body = await request.json();
    } catch (e) {
      // 请求体为空或无效，使用默认值
      body = {};
    }

    const { force = false } = body;

    // 初始化网站板块数据
    await websiteSectionManager.initializeDefaultData();

    // 初始化主题设置（如果没有的话）
    const existingTheme = await ThemeSettingManager.getThemeSetting('theme');
    if (!existingTheme) {
      await ThemeSettingManager.updateThemeSetting('theme', { value: 'dark' });
    }

    return NextResponse.json({
      success: true,
      message: "数据库初始化完成",
      data: {
        initialized: true,
      },
    });
  } catch (error: any) {
    console.error("数据库初始化失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "数据库初始化失败",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/database/init
 * 检查数据库是否已初始化
 */
export async function GET(request: NextRequest) {
  try {
    // 检查是否有网站板块数据
    const sections = await websiteSectionManager.getActiveSections();
    const theme = await ThemeSettingManager.getThemeSetting('theme');

    return NextResponse.json({
      success: true,
      data: {
        initialized: sections.length > 0,
        sectionsCount: sections.length,
        hasTheme: !!theme,
      },
    });
  } catch (error: any) {
    console.error("检查数据库状态失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "检查数据库状态失败",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
