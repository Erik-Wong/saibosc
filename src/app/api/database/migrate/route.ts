import { NextRequest, NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { sql } from 'drizzle-orm';
import { Client } from 'pg';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

/**
 * GET /api/database/migrate
 * 从内置数据库迁移数据到外部数据库
 */
export async function GET(req: NextRequest) {
  try {
    // 检查配置文件是否存在
    const configPath = resolve(process.cwd(), 'database.config.json');

    if (!existsSync(configPath)) {
      return NextResponse.json(
        {
          success: false,
          message: '外部数据库配置文件不存在',
        },
        { status: 404 }
      );
    }

    // 读取外部数据库配置
    const configContent = readFileSync(configPath, 'utf-8');
    const config = JSON.parse(configContent);
    const connection = config.connections.default;
    const dbConfig = connection.数据库配置;

    // 连接外部数据库
    const connectionString = `postgresql://${dbConfig.user}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}?sslmode=${connection.连接选项?.sslmode || 'disable'}`;
    const externalClient = new Client({
      connectionString,
      connectionTimeoutMillis: 15000,
    });

    await externalClient.connect();

    // 从内置数据库获取数据
    const db = await getDb();

    // 迁移 consultations
    const consultationsResult = await db.execute(sql`SELECT * FROM consultations`);
    let consultationsMigrated = 0;

    for (const row of consultationsResult.rows) {
      try {
        await externalClient.query(
          `INSERT INTO consultations (id, name, phone, company, requirement, status, remark, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             phone = EXCLUDED.phone,
             company = EXCLUDED.company,
             requirement = EXCLUDED.requirement,
             status = EXCLUDED.status,
             remark = EXCLUDED.remark,
             updated_at = EXCLUDED.updated_at`,
          [
            row.id,
            row.name,
            row.phone,
            row.company,
            row.requirement,
            row.status,
            row.remark || null,
            row.created_at,
            row.updated_at || null,
          ]
        );
        consultationsMigrated++;
      } catch (err: any) {
        console.error(`迁移 consultations 失败: ${err.message}`);
      }
    }

    // 迁移 theme_settings
    const themeSettingsResult = await db.execute(sql`SELECT * FROM theme_settings`);
    let themeSettingsMigrated = 0;

    for (const row of themeSettingsResult.rows) {
      try {
        await externalClient.query(
          `INSERT INTO theme_settings (id, key, value, description, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (key) DO UPDATE SET
             value = EXCLUDED.value,
             description = EXCLUDED.description,
             updated_at = EXCLUDED.updated_at`,
          [
            row.id,
            row.key,
            row.value,
            row.description || null,
            row.created_at,
            row.updated_at || null,
          ]
        );
        themeSettingsMigrated++;
      } catch (err: any) {
        console.error(`迁移 theme_settings 失败: ${err.message}`);
      }
    }

    // 迁移 website_sections
    const websiteSectionsResult = await db.execute(sql`SELECT * FROM website_sections`);
    let websiteSectionsMigrated = 0;

    for (const row of websiteSectionsResult.rows) {
      try {
        await externalClient.query(
          `INSERT INTO website_sections (id, section_key, section_title, section_description, items, display_order, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (section_key) DO UPDATE SET
             section_title = EXCLUDED.section_title,
             section_description = EXCLUDED.section_description,
             items = EXCLUDED.items,
             display_order = EXCLUDED.display_order,
             is_active = EXCLUDED.is_active,
             updated_at = EXCLUDED.updated_at`,
          [
            row.id,
            row.section_key,
            row.section_title,
            row.section_description || null,
            JSON.stringify(row.items),
            row.display_order,
            row.is_active,
            row.created_at,
            row.updated_at || null,
          ]
        );
        websiteSectionsMigrated++;
      } catch (err: any) {
        console.error(`迁移 website_sections 失败: ${err.message}`);
      }
    }

    await externalClient.end();

    return NextResponse.json({
      success: true,
      message: '数据迁移成功',
      data: {
        consultations: consultationsMigrated,
        theme_settings: themeSettingsMigrated,
        website_sections: websiteSectionsMigrated,
        total: consultationsMigrated + themeSettingsMigrated + websiteSectionsMigrated,
      },
    });
  } catch (error: any) {
    console.error('[Database Migrate Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `数据迁移失败: ${error.message}`,
      },
      { status: 500 }
    );
  }
}
