import { NextRequest, NextResponse } from "next/server";
import { notificationManager } from "@/storage/database/notificationManager";

/**
 * GET /api/notifications
 * 获取通知列表
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const limit = parseInt(searchParams.get("limit") || "20");

    const notifications = await notificationManager.getNotifications({
      unreadOnly,
      limit,
    });

    return NextResponse.json({
      success: true,
      data: notifications,
    });
  } catch (error: any) {
    console.error("获取通知列表失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据失败",
      },
      { status: 500 }
    );
  }
}
