import { NextRequest, NextResponse } from "next/server";
import { themeSettingManager } from "@/storage/database/themeSettingManager";
import { updateThemeSettingSchema } from "@/storage/database/shared/mongo-schema";

/**
 * GET /api/themeSettings/[id]
 * 获取主题设置详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const theme = await themeSettingManager.getThemeSettingById(id);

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
    });
  } catch (error: any) {
    console.error("获取主题设置详情失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据失败",
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/themeSettings/[id]
 * 更新主题设置
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 验证数据
    const validatedData = updateThemeSettingSchema.parse(body);

    // 更新主题设置
    const theme = await themeSettingManager.updateThemeSetting(
      id,
      validatedData
    );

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
      message: "更新成功",
    });
  } catch (error: any) {
    console.error("更新主题设置失败:", error);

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
        error: "更新失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/themeSettings/[id]
 * 删除主题设置
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const success = await themeSettingManager.deleteThemeSetting(id);

    if (!success) {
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
      message: "删除成功",
    });
  } catch (error: any) {
    console.error("删除主题设置失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "删除失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
