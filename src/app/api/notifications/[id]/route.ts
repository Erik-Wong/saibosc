import { NextRequest, NextResponse } from "next/server";
import { notificationManager } from "@/storage/database/notificationManager";

/**
 * DELETE /api/notifications/[id]
 * 删除通知
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const success = await notificationManager.deleteNotification(id);

    if (!success) {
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
      message: "通知已删除",
    });
  } catch (error: any) {
    console.error("删除通知失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "操作失败",
      },
      { status: 500 }
    );
  }
}
