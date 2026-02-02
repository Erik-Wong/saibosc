import { NextRequest, NextResponse } from "next/server";
import { consultationManager } from "@/storage/database/consultationManager";
import { updateConsultationSchema } from "@/storage/database/shared/mongo-schema";

/**
 * GET /api/consultations/[id]
 * 获取咨询详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const consultation = await consultationManager.getConsultationById(id);

    if (!consultation) {
      return NextResponse.json(
        {
          success: false,
          error: "咨询记录不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: consultation,
    });
  } catch (error: any) {
    console.error("获取咨询详情失败:", error);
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
 * PATCH /api/consultations/[id]
 * 更新咨询记录（状态和备注）
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 验证数据
    const validatedData = updateConsultationSchema.parse(body);

    // 更新咨询记录
    const consultation = await consultationManager.updateConsultation(
      id,
      validatedData
    );

    if (!consultation) {
      return NextResponse.json(
        {
          success: false,
          error: "咨询记录不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: consultation,
      message: "更新成功",
    });
  } catch (error: any) {
    console.error("更新咨询记录失败:", error);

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
 * DELETE /api/consultations/[id]
 * 删除咨询记录
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const success = await consultationManager.deleteConsultation(id);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "咨询记录不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "删除成功",
    });
  } catch (error: any) {
    console.error("删除咨询记录失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "删除失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
