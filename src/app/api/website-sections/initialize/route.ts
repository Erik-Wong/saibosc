import { NextResponse } from "next/server";
import { websiteSectionManager } from "@/storage/database/websiteSectionManager";

/**
 * POST /api/website-sections/initialize
 * 初始化默认网站内容数据
 */
export async function POST() {
  try {
    await websiteSectionManager.initializeDefaultData();

    return NextResponse.json({
      success: true,
      message: "初始化成功",
    });
  } catch (error: any) {
    console.error("初始化失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "初始化失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
