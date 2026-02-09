import { NextRequest, NextResponse } from "next/server";
import { notificationManager } from "@/storage/database/notificationManager";

/**
 * POST /api/notifications/[id]/read
 * 标记通知为已读
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const notification = await notificationManager.markAsRead(id);

    if (!notification) {
      return NextResponse.json(
        {
          success: false,
          error: "通知不存在",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: notification,
    });
  } catch (error: any) {
    console.error("标记通知失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "操作失败",
      },
      { status: 500 }
    );
  }
}
