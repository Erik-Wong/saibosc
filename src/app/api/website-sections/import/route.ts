import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";

interface ImportSection {
  sectionKey: string;
  sectionTitle: string;
  sectionDescription: string;
  items: any[];
  displayOrder: number;
  isActive: boolean;
}

/**
 * POST /api/website-sections/import
 * 导入网站内容数据（从开发环境同步到部署环境）
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证数据格式
    if (!Array.isArray(body.sections)) {
      return NextResponse.json(
        {
          success: false,
          error: "数据格式错误：缺少 sections 数组",
        },
        { status: 400 }
      );
    }

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    // 逐个导入板块
    for (const section of body.sections as ImportSection[]) {
      try {
        // 检查是否已存在
        const existing = await websiteSectionManager.getSectionByKey(section.sectionKey);

        if (existing) {
          // 更新现有记录
          await websiteSectionManager.updateSection(existing.id, {
            sectionTitle: section.sectionTitle,
            sectionDescription: section.sectionDescription,
            items: section.items,
            displayOrder: section.displayOrder,
            isActive: section.isActive,
          });
          successCount++;
        } else {
          // 创建新记录
          await websiteSectionManager.createSection({
            sectionKey: section.sectionKey,
            sectionTitle: section.sectionTitle,
            sectionDescription: section.sectionDescription,
            items: section.items,
            displayOrder: section.displayOrder,
            isActive: section.isActive,
          });
          successCount++;
        }
      } catch (error: any) {
        errorCount++;
        errors.push(`${section.sectionKey}: ${error.message}`);
        console.error(`导入板块 ${section.sectionKey} 失败:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      message: `导入完成：成功 ${successCount} 条，失败 ${errorCount} 条`,
      data: {
        successCount,
        errorCount,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error: any) {
    console.error("导入失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "导入失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
