import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * 创建 partners 表
 * 用于修复数据库中缺少 partners 表的问题
 */
export async function POST(request: NextRequest) {
  try {
    // 获取数据库连接信息
    const dbHost = process.env.PG_HOST || 'localhost';
    const dbPort = process.env.PG_PORT || '5432';
    const dbUser = process.env.PG_USER || 'saibosc_user';
    const dbName = process.env.PG_DATABASE || 'website_sbsc';

    // 创建 partners 表的 SQL
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS partners (
          id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
          name VARCHAR(255) NOT NULL,
          logo TEXT,
          display_order INTEGER DEFAULT 0 NOT NULL,
          is_active BOOLEAN DEFAULT true NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE
      );
    `;

    // 创建索引
    const createIndexSQL = `
      CREATE INDEX IF NOT EXISTS partners_display_order_idx ON partners(display_order);
    `;

    // 插入示例数据
    const insertDataSQL = `
      INSERT INTO partners (name, logo, display_order, is_active)
      SELECT
          '食为燕',
          NULL,
          1,
          true
      WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = '食为燕');

      INSERT INTO partners (name, logo, display_order, is_active)
      SELECT
          'Microsoft',
          NULL,
          2,
          true
      WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Microsoft');

      INSERT INTO partners (name, logo, display_order, is_active)
      SELECT
          'Amazon',
          NULL,
          3,
          true
      WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Amazon');

      INSERT INTO partners (name, logo, display_order, is_active)
      SELECT
          'Apple',
          NULL,
          4,
          true
      WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Apple');

      INSERT INTO partners (name, logo, display_order, is_active)
      SELECT
          'Meta',
          NULL,
          5,
          true
      WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Meta');

      INSERT INTO partners (name, logo, display_order, is_active)
      SELECT
          'Tesla',
          NULL,
          6,
          true
      WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Tesla');
    `;

    // 创建更新时间触发器
    const createTriggerSQL = `
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql';

      DROP TRIGGER IF EXISTS update_partners_updated_at ON partners;
      CREATE TRIGGER update_partners_updated_at BEFORE UPDATE ON partners
          FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;

    // 在 Docker 容器中执行 SQL
    const dockerCommand = `docker compose exec -T db psql -U ${dbUser} -d ${dbName} -c "${createTableSQL}"`;

    try {
      // 创建表
      await execAsync(dockerCommand);

      // 创建索引
      await execAsync(`docker compose exec -T db psql -U ${dbUser} -d ${dbName} -c "${createIndexSQL}"`);

      // 插入数据
      await execAsync(`docker compose exec -T db psql -U ${dbUser} -d ${dbName} -c "${insertDataSQL}"`);

      // 创建触发器
      await execAsync(`docker compose exec -T db psql -U ${dbUser} -d ${dbName} -c "${createTriggerSQL}"`);

      // 验证表是否创建成功
      const checkResult = await execAsync(`docker compose exec -T db psql -U ${dbUser} -d ${dbName} -c "SELECT COUNT(*) FROM partners;"`);

      const count = parseInt(checkResult.stdout.trim()) || 0;

      return NextResponse.json({
        success: true,
        message: 'partners 表创建成功',
        data: {
          count: count,
          tables: ['consultations', 'website_sections', 'theme_settings', 'partners']
        }
      });

    } catch (dockerError) {
      console.error('Docker 命令执行失败:', dockerError);

      return NextResponse.json({
        success: false,
        error: 'Docker 命令执行失败，请确保在服务器上运行此 API',
        details: dockerError instanceof Error ? dockerError.message : '未知错误'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('创建 partners 表失败:', error);

    return NextResponse.json({
      success: false,
      error: '创建 partners 表失败',
      details: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 });
  }
}

/**
 * GET - 检查 partners 表是否存在
 */
export async function GET(request: NextRequest) {
  try {
    const dbUser = process.env.PG_USER || 'saibosc_user';
    const dbName = process.env.PG_DATABASE || 'website_sbsc';

    // 检查表是否存在
    const checkCommand = `docker compose exec -T db psql -U ${dbUser} -d ${dbName} -c "\\dt"`;

    try {
      const result = await execAsync(checkCommand);

      const tableExists = result.stdout.includes('partners');

      if (tableExists) {
        // 获取记录数
        const countCommand = `docker compose exec -T db psql -U ${dbUser} -d ${dbName} -c "SELECT COUNT(*) FROM partners;"`;
        const countResult = await execAsync(countCommand);
        const count = parseInt(countResult.stdout.trim()) || 0;

        return NextResponse.json({
          success: true,
          data: {
            exists: true,
            count: count
          }
        });
      } else {
        return NextResponse.json({
          success: true,
          data: {
            exists: false,
            count: 0
          }
        });
      }

    } catch (dockerError) {
      console.error('Docker 命令执行失败:', dockerError);

      return NextResponse.json({
        success: false,
        error: '无法检查数据库状态',
        details: dockerError instanceof Error ? dockerError.message : '未知错误'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('检查 partners 表失败:', error);

    return NextResponse.json({
      success: false,
      error: '检查 partners 表失败',
      details: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 });
  }
}
