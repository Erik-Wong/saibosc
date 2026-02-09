import { NextRequest, NextResponse } from "next/server";
import { notificationManager } from "@/storage/database/notificationManager";

/**
 * POST /api/notifications/mark-all-read
 * 标记所有通知为已读
 */
export async function POST() {
  try {
    await notificationManager.markAllAsRead();

    return NextResponse.json({
      success: true,
      message: "所有通知已标记为已读",
    });
  } catch (error: any) {
    console.error("标记所有通知失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "操作失败",
      },
      { status: 500 }
    );
  }
}
