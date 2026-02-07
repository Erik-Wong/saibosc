import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { ThemeSettingManager } from "@/storage/database/themeSettingManager";
import { partnerManager } from "@/storage/database/partnerManager";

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

    // 初始化默认合作品牌数据（如果没有的话）
    const { data: existingPartners } = await partnerManager.getPartners({ limit: 1 });
    if (existingPartners.length === 0 || force) {
      // 如果是强制初始化，先删除所有品牌
      if (force) {
        const { data: allPartners } = await partnerManager.getPartners({ limit: 1000 });
        for (const partner of allPartners) {
          await partnerManager.deletePartner(partner.id);
        }
      }

      // 创建默认合作品牌
      const defaultPartners = [
        {
          name: 'Google',
          icon: '🔍',
          color: '#4285F4',
          displayOrder: 1,
          isActive: true,
        },
        {
          name: 'Microsoft',
          icon: '🪟',
          color: '#00A4EF',
          displayOrder: 2,
          isActive: true,
        },
        {
          name: 'Amazon',
          icon: '📦',
          color: '#FF9900',
          displayOrder: 3,
          isActive: true,
        },
        {
          name: 'Apple',
          icon: '🍎',
          color: '#A2AAAD',
          displayOrder: 4,
          isActive: true,
        },
        {
          name: 'Meta',
          icon: '👥',
          color: '#0668E1',
          displayOrder: 5,
          isActive: true,
        },
        {
          name: 'Tesla',
          icon: '⚡',
          color: '#CC0000',
          displayOrder: 6,
          isActive: true,
        },
      ];

      for (const partner of defaultPartners) {
        await partnerManager.createPartner(partner);
      }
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
    const { data: partners } = await partnerManager.getPartners({ limit: 1 });

    return NextResponse.json({
      success: true,
      data: {
        initialized: sections.length > 0 && partners.length > 0,
        sectionsCount: sections.length,
        hasTheme: !!theme,
        partnersCount: partners.length,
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
