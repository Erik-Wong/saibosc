import { NextResponse } from "next/server";
import { consultationManager } from "@/storage/database/consultationManager";

/**
 * GET /api/consultations/statistics
 * 获取咨询统计数据
 */
export async function GET() {
  try {
    const statistics = await consultationManager.getConsultationsStatistics();

    return NextResponse.json({
      success: true,
      data: statistics,
    });
  } catch (error: any) {
    console.error("获取统计数据失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据失败",
      },
      { status: 500 }
    );
  }
}
