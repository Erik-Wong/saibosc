import { NextRequest, NextResponse } from "next/server";
import { notificationManager } from "@/storage/database/notificationManager";

/**
 * GET /api/notifications/unread-count
 * 获取未读通知数量
 */
export async function GET() {
  try {
    const count = await notificationManager.getUnreadCount();

    return NextResponse.json({
      success: true,
      data: count,
    });
  } catch (error: any) {
    console.error("获取未读通知数量失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据失败",
      },
      { status: 500 }
    );
  }
}
