import { NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { users } from '@/storage/database/shared/schema';
import { eq } from 'drizzle-orm';

/**
 * 获取当前管理员用户信息
 * 用于 Cookie 重置工具页面显示用户 ID
 */
export async function GET() {
  try {
    // 获取数据库连接
    const db = await getDb();

    // 获取管理员用户（用户名为 admin）
    const adminUser = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.username, 'admin'))
      .limit(1);

    if (!adminUser || adminUser.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: '管理员用户不存在',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: adminUser[0],
    });
  } catch (error) {
    console.error('获取管理员用户信息失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}
