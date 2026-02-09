import { NextRequest, NextResponse } from "next/server";
import { getDb } from "coze-coding-dev-sdk";

/**
 * POST /api/database/create-notifications-table
 * 创建 notifications 表（如果不存在）
 */
export async function POST() {
  try {
    const db = await getDb();

    // 检查表是否已存在
    const checkTableSQL = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_name = 'notifications'
      ) as exists;
    `;

    const result = await db.execute(checkTableSQL);
    const tableExists = result.rows[0]?.exists || false;

    if (tableExists) {
      return NextResponse.json({
        success: true,
        data: {
          exists: true,
          message: "notifications 表已存在"
        }
      });
    }

    // 创建 notifications 表
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        is_read BOOLEAN DEFAULT false NOT NULL,
        related_id VARCHAR(36),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      );
    `;

    // 创建索引
    const createIndexSQL = `
      CREATE INDEX IF NOT EXISTS notifications_created_at_idx ON notifications(created_at DESC);
      CREATE INDEX IF NOT EXISTS notifications_is_read_idx ON notifications(is_read);
    `;

    // 执行 SQL
    await db.execute(createTableSQL);
    await db.execute(createIndexSQL);

    return NextResponse.json({
      success: true,
      data: {
        exists: false,
        message: "notifications 表创建成功"
      }
    });
  } catch (error: any) {
    console.error("创建 notifications 表失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "创建表失败"
      },
      { status: 500 }
    );
  }
}
