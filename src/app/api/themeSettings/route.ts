import { NextRequest, NextResponse } from "next/server";
import { themeSettingManager } from "@/storage/database/themeSettingManager";
import { insertThemeSettingSchema } from "@/storage/database/shared/mongo-schema";

/**
 * POST /api/themeSettings
 * 创建主题设置
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证数据
    const validatedData = insertThemeSettingSchema.parse(body);

    // 创建主题设置
    const theme = await themeSettingManager.createThemeSetting(
      validatedData
    );

    return NextResponse.json({
      success: true,
      data: theme,
      message: "创建成功",
    });
  } catch (error: any) {
    console.error("创建主题设置失败:", error);

    // Zod 验证错误
    if (error.name === "ZodError") {
      return NextResponse.json(
        {
          success: false,
          error: "数据验证失败",
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "创建失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/themeSettings
 * 获取所有主题设置
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const activeOnly = searchParams.get("active") === "true";

    // 如果只请求激活的主题
    if (activeOnly) {
      const theme = await themeSettingManager.getActiveThemeSetting();
      return NextResponse.json({
        success: true,
        data: theme,
      });
    }

    // 获取所有主题
    const themes = await themeSettingManager.getAllThemeSettings();

    return NextResponse.json({
      success: true,
      data: themes,
    });
  } catch (error: any) {
    console.error("获取主题设置失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据失败",
      },
      { status: 500 }
    );
  }
}
