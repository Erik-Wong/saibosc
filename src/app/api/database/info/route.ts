import { NextResponse } from "next/server";
import { getDb } from "coze-coding-dev-sdk";
import { sql } from "drizzle-orm";

/**
 * GET /api/database/info
 * 获取数据库信息
 */
export async function GET() {
  try {
    const db = await getDb();

    // 查询 PostgreSQL 版本
    const versionResult = await db.execute<{ version: string }>(sql`SELECT version()`);

    // 查询当前数据库
    const databaseResult = await db.execute<{ current_database: string }>(sql`SELECT current_database()`);

    // 查询当前用户
    const userResult = await db.execute<{ current_user: string }>(sql`SELECT current_user`);

    // 查询表信息
    const tablesResult = await db.execute<{ tablename: string }>(sql`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    // 查询表记录数
    const consultationCount = await db.execute<{ count: bigint }>(sql`
      SELECT COUNT(*) as count FROM consultations
    `);

    const websiteSectionCount = await db.execute<{ count: bigint }>(sql`
      SELECT COUNT(*) as count FROM website_sections
    `);

    const themeSettingCount = await db.execute<{ count: bigint }>(sql`
      SELECT COUNT(*) as count FROM theme_settings
    `);

    const info = {
      postgresql: {
        version: versionResult.rows[0].version,
        database: databaseResult.rows[0].current_database,
        user: userResult.rows[0].current_user,
      },
      tables: {
        total: tablesResult.rows.length,
        list: tablesResult.rows.map(row => row.tablename),
      },
      records: {
        consultations: Number(consultationCount.rows[0].count),
        websiteSections: Number(websiteSectionCount.rows[0].count),
        themeSettings: Number(themeSettingCount.rows[0].count),
      },
    };

    return NextResponse.json({
      success: true,
      data: info,
    });
  } catch (error: any) {
    console.error("获取数据库信息失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取数据库信息失败",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
