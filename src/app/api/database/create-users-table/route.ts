import { NextRequest, NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { hashPassword } from '@/lib/password';

/**
 * 创建 users 表和初始管理员账号
 * 用于修复数据库中缺少 users 表的问题
 */
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();

    // 创建 users 表的 SQL
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
          username VARCHAR(50) NOT NULL UNIQUE,
          password VARCHAR(255) NOT NULL,
          email VARCHAR(255),
          role VARCHAR(20) DEFAULT 'admin' NOT NULL,
          is_active BOOLEAN DEFAULT true NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE
      );
    `;

    // 创建索引
    const createIndexSQL = `
      CREATE INDEX IF NOT EXISTS users_username_idx ON users(username);
    `;

    // 创建更新时间触发器函数（如果不存在）
    const createTriggerFunctionSQL = `
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `;

    // 创建触发器
    const createTriggerSQL = `
      DROP TRIGGER IF EXISTS update_users_updated_at ON users;
      CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
          FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;

    // 执行 SQL
    await db.execute(createTableSQL);
    await db.execute(createIndexSQL);
    await db.execute(createTriggerFunctionSQL);
    await db.execute(createTriggerSQL);

    // 插入初始管理员账号（如果不存在）
    const checkUserSQL = `SELECT COUNT(*) as count FROM users WHERE username = 'admin';`;
    const checkResult = await db.execute(checkUserSQL);
    const userCount = parseInt(String(checkResult.rows[0]?.count || '0'));

    if (userCount === 0) {
      // 创建默认管理员账号
      const hashedPassword = await hashPassword('admin123');

      await db.execute(`
        INSERT INTO users (username, password, email, role, is_active)
        VALUES ('admin', '${hashedPassword}', 'admin@saibosc.com', 'admin', true)
      `);

      return NextResponse.json({
        success: true,
        message: 'users 表创建成功，已添加初始管理员账号',
        data: {
          initialUser: {
            username: 'admin',
            password: 'admin123',
            email: 'admin@saibosc.com',
          }
        }
      });
    } else {
      return NextResponse.json({
        success: true,
        message: 'users 表已存在，跳过创建',
        data: {
          userCount: userCount
        }
      });
    }

  } catch (error) {
    console.error('创建 users 表失败:', error);

    return NextResponse.json({
      success: false,
      error: '创建 users 表失败',
      details: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 });
  }
}

/**
 * GET - 检查 users 表是否存在
 */
export async function GET(request: NextRequest) {
  try {
    const db = await getDb();

    // 检查表是否存在
    const checkTableSQL = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_name = 'users'
      );
    `;

    const result = await db.execute(checkTableSQL);
    const tableExists = result.rows[0]?.exists || false;

    if (tableExists) {
      // 获取用户数
      const countSQL = `SELECT COUNT(*) as count FROM users;`;
      const countResult = await db.execute(countSQL);
      const count = parseInt(String(countResult.rows[0]?.count || '0'));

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

  } catch (error) {
    console.error('检查 users 表失败:', error);

    return NextResponse.json({
      success: false,
      error: '无法检查 users 表状态',
      details: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 });
  }
}
