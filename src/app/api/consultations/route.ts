import { NextRequest, NextResponse } from "next/server";
import { consultationManager } from "@/storage/database/consultationManager";
import { notificationManager } from "@/storage/database/notificationManager";
import { insertConsultationSchema } from "@/storage/database/shared/schema";

/**
 * POST /api/consultations
 * 提交咨询表单
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证数据
    const validatedData = insertConsultationSchema.parse(body);

    // 创建咨询记录
    const consultation = await consultationManager.createConsultation(
      validatedData
    );

    // 创建通知
    await notificationManager.createConsultationNotification(
      consultation.id,
      consultation.name,
      consultation.phone,
      consultation.company
    );

    return NextResponse.json({
      success: true,
      data: consultation,
      message: "咨询提交成功",
    });
  } catch (error: any) {
    console.error("提交咨询失败:", error);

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
        error: "提交失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/consultations
 * 获取咨询列表
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status") || undefined;
    const phone = searchParams.get("phone") || undefined;
    const keyword = searchParams.get("keyword") || undefined;

    const skip = (page - 1) * limit;

    const { data, total } = await consultationManager.getConsultations({
      skip,
      limit,
      filters: {
        status,
        phone,
        keyword,
      },
    });

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("获取咨询列表失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据失败",
      },
      { status: 500 }
    );
  }
}
