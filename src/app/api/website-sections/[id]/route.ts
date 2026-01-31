import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { updateWebsiteSectionSchema } from "@/storage/database/shared/schema";

/**
 * GET /api/website-sections/[id]
 * 获取板块详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const section = await websiteSectionManager.getSectionByKey(id);

    if (!section) {
      return NextResponse.json(
        {
          success: false,
          error: "板块不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: section,
    });
  } catch (error: any) {
    console.error("获取板块详情失败:", error);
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
 * PATCH /api/website-sections/[id]
 * 更新板块
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validatedData = updateWebsiteSectionSchema.parse(body);

    const section = await websiteSectionManager.updateSection(id, validatedData);

    if (!section) {
      return NextResponse.json(
        {
          success: false,
          error: "板块不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: section,
      message: "更新成功",
    });
  } catch (error: any) {
    console.error("更新板块失败:", error);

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
 * DELETE /api/website-sections/[id]
 * 删除板块
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const success = await websiteSectionManager.deleteSection(id);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "板块不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "删除成功",
    });
  } catch (error: any) {
    console.error("删除板块失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "删除失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
