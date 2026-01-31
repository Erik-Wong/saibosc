import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { insertWebsiteSectionSchema, updateWebsiteSectionSchema } from "@/storage/database/shared/schema";

/**
 * GET /api/website-sections
 * 获取所有板块
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const activeOnly = searchParams.get("activeOnly") === "true";

    const sections = activeOnly
      ? await websiteSectionManager.getActiveSections()
      : await websiteSectionManager.getAllSections();

    return NextResponse.json({
      success: true,
      data: sections,
    });
  } catch (error: any) {
    console.error("获取板块列表失败:", error);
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
 * POST /api/website-sections
 * 创建新板块
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validatedData = insertWebsiteSectionSchema.parse(body);

    const section = await websiteSectionManager.createSection(validatedData);

    return NextResponse.json({
      success: true,
      data: section,
      message: "创建成功",
    });
  } catch (error: any) {
    console.error("创建板块失败:", error);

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
