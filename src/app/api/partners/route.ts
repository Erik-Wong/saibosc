import { NextRequest, NextResponse } from "next/server";
import { partnerManager } from "@/storage/database/partnerManager";
import { insertPartnerSchema, updatePartnerSchema } from "@/storage/database/shared/schema";

/**
 * GET /api/partners
 * 获取合作品牌列表
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "100");
    const isActive = searchParams.get("isActive");

    const skip = (page - 1) * limit;

    const { data, total } = await partnerManager.getPartners({
      skip,
      limit,
      filters: {
        isActive: isActive === "true" ? true : isActive === "false" ? false : undefined,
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
    console.error("获取合作品牌列表失败:", error);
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
 * POST /api/partners
 * 创建合作品牌
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证数据
    const validatedData = insertPartnerSchema.parse(body);

    // 创建合作品牌
    const partner = await partnerManager.createPartner(validatedData);

    return NextResponse.json({
      success: true,
      data: partner,
      message: "合作品牌创建成功",
    });
  } catch (error: any) {
    console.error("创建合作品牌失败:", error);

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
