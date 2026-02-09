import { NextRequest, NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { users } from '@/storage/database/shared/schema';
import { eq } from 'drizzle-orm';
import { verifyPassword } from '@/lib/password';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // 添加调试日志
    console.log(`[LOGIN] 尝试登录: ${username}`);

    // 验证输入
    if (!username || !password) {
      console.log('[LOGIN] 失败: 用户名或密码为空');
      return NextResponse.json(
        { success: false, error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    // 获取数据库连接
    console.log('[LOGIN] 正在连接数据库...');
    const db = await getDb();

    // 查询用户
    console.log(`[LOGIN] 查询用户: ${username}`);
    const userResult = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (userResult.length === 0) {
      console.log(`[LOGIN] 失败: 用户不存在 - ${username}`);
      return NextResponse.json(
        { success: false, error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    const user = userResult[0];
    console.log(`[LOGIN] 用户已找到: ${user.username}, ID: ${user.id}, Active: ${user.isActive}`);

    // 检查用户是否激活
    if (!user.isActive) {
      console.log(`[LOGIN] 失败: 用户已被禁用 - ${username}`);
      return NextResponse.json(
        { success: false, error: '账号已被禁用' },
        { status: 403 }
      );
    }

    // 验证密码
    console.log(`[LOGIN] 正在验证密码...`);
    const isPasswordValid = await verifyPassword(password, user.password);

    if (!isPasswordValid) {
      console.log(`[LOGIN] 失败: 密码错误 - ${username}`);
      return NextResponse.json(
        { success: false, error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    console.log(`[LOGIN] 密码验证成功`);

    // 设置会话 cookie
    const cookieStore = await cookies();

    // 获取 cookie 配置
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieSecure = process.env.COOKIE_SECURE === 'true' || isProduction;
    const cookieDomain = process.env.COOKIE_DOMAIN;

    console.log(`[LOGIN] 设置 Cookie 配置:`);
    console.log(`  - httpOnly: true`);
    console.log(`  - secure: ${cookieSecure} (COOKIE_SECURE=${process.env.COOKIE_SECURE}, NODE_ENV=${process.env.NODE_ENV})`);
    console.log(`  - sameSite: lax`);
    console.log(`  - maxAge: 86400 (24小时)`);
    console.log(`  - path: /`);
    console.log(`  - domain: ${cookieDomain || '未设置'}`);

    cookieStore.set('admin_session', user.id, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 小时
      path: '/',
      domain: cookieDomain,
    });

    console.log(`[LOGIN] 登录成功: ${username}`);

    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({
      success: true,
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('[LOGIN] 登录失败:', error);
    return NextResponse.json(
      { success: false, error: '登录失败，请稍后重试' },
      { status: 500 }
    );
  }
}
