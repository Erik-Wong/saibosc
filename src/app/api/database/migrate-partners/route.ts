import { NextRequest, NextResponse } from "next/server";
import { getDb } from "coze-coding-dev-sdk";

/**
 * POST /api/database/migrate-partners
 * 迁移partners表，添加logo字段
 */
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();

    // 检查logo字段是否已存在
    const checkResult = await db.execute(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'partners'
      AND column_name = 'logo';
    `);

    const logoExists = checkResult.rows.length > 0;

    if (logoExists) {
      return NextResponse.json({
        success: true,
        message: "logo字段已存在，无需迁移",
      });
    }

    // 添加logo字段
    await db.execute(`
      ALTER TABLE partners
      ADD COLUMN logo TEXT;
    `);

    return NextResponse.json({
      success: true,
      message: "partners表迁移成功，已添加logo字段",
    });
  } catch (error: any) {
    console.error("迁移partners表失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "迁移失败",
      },
      { status: 500 }
    );
  }
}
