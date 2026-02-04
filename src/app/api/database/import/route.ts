import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { consultationManager } from "@/storage/database/consultationManager";
import { ThemeSettingManager } from "@/storage/database/themeSettingManager";

/**
 * POST /api/database/import
 * 导入数据库数据
 * 用于数据恢复和迁移
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = body;

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          error: "导入数据不能为空",
        },
        { status: 400 }
      );
    }

    const { sections, consultations, theme } = data;

    let successCount = 0;
    let errorCount = 0;

    // 导入网站板块数据
    if (Array.isArray(sections)) {
      for (const section of sections) {
        try {
          // 检查是否已存在（通过 sectionKey）
          const existing = await websiteSectionManager.getSectionByKey(
            section.sectionKey
          );

          if (existing) {
            // 更新现有记录
            await websiteSectionManager.updateSection(existing.id, section);
          } else {
            // 创建新记录（移除 id 字段，让数据库自动生成）
            const { id, ...sectionData } = section;
            await websiteSectionManager.createSection(sectionData);
          }
          successCount++;
        } catch (error) {
          console.error("导入板块失败:", section, error);
          errorCount++;
        }
      }
    }

    // 导入咨询记录数据
    if (Array.isArray(consultations)) {
      for (const consultation of consultations) {
        try {
          // 检查是否已存在（通过 phone 和 createdAt）
          const existingList = await consultationManager.getConsultations({
            skip: 0,
            limit: 1,
            filters: {
              phone: consultation.phone,
            },
          });

          const existing = existingList.data.find(
            (c) => c.createdAt === consultation.createdAt
          );

          if (!existing) {
            // 创建新记录（移除 id 字段，让数据库自动生成）
            const { id, ...consultationData } = consultation;
            await consultationManager.createConsultation(consultationData);
            successCount++;
          }
        } catch (error) {
          console.error("导入咨询记录失败:", consultation, error);
          errorCount++;
        }
      }
    }

    // 导入主题设置
    if (theme && theme.value) {
      try {
        await ThemeSettingManager.updateThemeSetting('theme', { value: theme.value });
        successCount++;
      } catch (error) {
        console.error("导入主题设置失败:", theme, error);
        errorCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `导入完成：成功 ${successCount} 条，失败 ${errorCount} 条`,
      data: {
        successCount,
        errorCount,
      },
    });
  } catch (error: any) {
    console.error("导入数据失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "导入数据失败",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
