import { NextRequest, NextResponse } from "next/server";
import { getDb } from "coze-coding-dev-sdk";

/**
 * POST /api/database/migrate-partners-remove-fields
 * 移除partners表的icon和color字段
 */
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();

    // 检查icon字段是否存在
    const iconExists = await db.execute(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'partners'
      AND column_name = 'icon';
    `);

    // 检查color字段是否存在
    const colorExists = await db.execute(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'partners'
      AND column_name = 'color';
    `);

    const hasIcon = iconExists.rows.length > 0;
    const hasColor = colorExists.rows.length > 0;

    if (!hasIcon && !hasColor) {
      return NextResponse.json({
        success: true,
        message: "icon和color字段已不存在，无需迁移",
      });
    }

    // 移除字段
    const sqlStatements = [];

    if (hasIcon) {
      sqlStatements.push(`ALTER TABLE partners DROP COLUMN IF EXISTS icon;`);
    }

    if (hasColor) {
      sqlStatements.push(`ALTER TABLE partners DROP COLUMN IF EXISTS color;`);
    }

    // 执行SQL
    for (const sql of sqlStatements) {
      await db.execute(sql);
    }

    return NextResponse.json({
      success: true,
      message: `partners表迁移成功，已移除${hasIcon ? 'icon' : ''}${hasIcon && hasColor ? '、' : ''}${hasColor ? 'color' : ''}字段`,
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
