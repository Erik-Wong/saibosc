import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { consultationManager } from "@/storage/database/consultationManager";
import { ThemeSettingManager } from "@/storage/database/themeSettingManager";

/**
 * GET /api/database/export
 * 导出所有数据库数据
 * 用于数据备份和迁移
 */
export async function GET(request: NextRequest) {
  try {
    // 导出网站板块数据
    const sections = await websiteSectionManager.getAllSections();

    // 导出咨询记录数据
    const consultations = await consultationManager.getConsultations({
      skip: 0,
      limit: 1000, // 导出前1000条记录
    });

    // 导出主题设置
    const theme = await ThemeSettingManager.getThemeSetting('theme');

    const exportData = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      data: {
        sections,
        consultations: consultations.data,
        theme,
      },
    };

    return NextResponse.json({
      success: true,
      data: exportData,
    });
  } catch (error: any) {
    console.error("导出数据失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "导出数据失败",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
