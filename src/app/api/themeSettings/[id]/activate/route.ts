import { NextRequest, NextResponse } from "next/server";
import { themeSettingManager } from "@/storage/database/themeSettingManager";

/**
 * POST /api/themeSettings/[id]/activate
 * 激活指定主题
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 激活主题
    const theme = await themeSettingManager.activateTheme(id);

    if (!theme) {
      return NextResponse.json(
        {
          success: false,
          error: "主题设置不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: theme,
      message: "主题已激活",
    });
  } catch (error: any) {
    console.error("激活主题失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "激活失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
