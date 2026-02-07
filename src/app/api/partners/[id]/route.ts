import { NextRequest, NextResponse } from "next/server";
import { partnerManager } from "@/storage/database/partnerManager";
import { updatePartnerSchema } from "@/storage/database/shared/schema";

/**
 * GET /api/partners/[id]
 * 获取单个合作品牌
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const partner = await partnerManager.getPartnerById(id);

    if (!partner) {
      return NextResponse.json(
        {
          success: false,
          error: "合作品牌不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: partner,
    });
  } catch (error: any) {
    console.error("获取合作品牌失败:", error);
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
 * PATCH /api/partners/[id]
 * 更新合作品牌
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 验证数据
    const validatedData = updatePartnerSchema.parse(body);

    // 更新合作品牌
    const partner = await partnerManager.updatePartner(id, validatedData);

    if (!partner) {
      return NextResponse.json(
        {
          success: false,
          error: "合作品牌不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: partner,
      message: "合作品牌更新成功",
    });
  } catch (error: any) {
    console.error("更新合作品牌失败:", error);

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
 * DELETE /api/partners/[id]
 * 删除合作品牌
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 删除合作品牌
    const success = await partnerManager.deletePartner(id);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "合作品牌不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "合作品牌删除成功",
    });
  } catch (error: any) {
    console.error("删除合作品牌失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "删除失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
