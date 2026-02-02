import { NextRequest, NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";
import { updateWebsiteSectionSchema } from "@/storage/database/shared/mongo-schema";

/**
 * GET /api/websiteSections/[id]
 * 获取网站区块详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const section = await websiteSectionManager.getWebsiteSectionById(id);

    if (!section) {
      return NextResponse.json(
        {
          success: false,
          error: "网站区块不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: section,
    });
  } catch (error: any) {
    console.error("获取网站区块详情失败:", error);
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
 * PATCH /api/websiteSections/[id]
 * 更新网站区块
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 验证数据
    const validatedData = updateWebsiteSectionSchema.parse(body);

    // 更新网站区块
    const section = await websiteSectionManager.updateWebsiteSection(
      id,
      validatedData
    );

    if (!section) {
      return NextResponse.json(
        {
          success: false,
          error: "网站区块不存在",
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
    console.error("更新网站区块失败:", error);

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
 * DELETE /api/websiteSections/[id]
 * 删除网站区块
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const success = await websiteSectionManager.deleteWebsiteSection(id);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "网站区块不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "删除成功",
    });
  } catch (error: any) {
    console.error("删除网站区块失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "删除失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
