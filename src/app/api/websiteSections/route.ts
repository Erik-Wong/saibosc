import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { insertWebsiteSectionSchema } from "@/storage/database/shared/mongo-schema";

/**
 * POST /api/websiteSections
 * 创建网站区块
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证数据
    const validatedData = insertWebsiteSectionSchema.parse(body);

    // 创建网站区块
    const section = await websiteSectionManager.createWebsiteSection(
      validatedData
    );

    return NextResponse.json({
      success: true,
      data: section,
      message: "创建成功",
    });
  } catch (error: any) {
    console.error("创建网站区块失败:", error);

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
 * GET /api/websiteSections
 * 获取所有网站区块
 */
export async function GET(request: NextRequest) {
  try {
    const sections = await websiteSectionManager.getAllWebsiteSections();

    return NextResponse.json({
      success: true,
      data: sections,
    });
  } catch (error: any) {
    console.error("获取网站区块失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据失败",
      },
      { status: 500 }
    );
  }
}
