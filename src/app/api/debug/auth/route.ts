import { NextRequest, NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { users } from '@/storage/database/shared/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('admin_session')?.value;

    // 获取所有 Cookie
    const allCookies = cookieStore.getAll();

    // 获取请求头中的 Cookie
    const requestCookie = request.headers.get('cookie');

    // 查询数据库中的所有用户
    const db = await getDb();
    const allUsers = await db.select().from(users);

    // 检查会话 ID 是否匹配用户
    let matchedUser = null;
    if (sessionId) {
      const userResult = await db
        .select()
        .from(users)
        .where(eq(users.id, sessionId))
        .limit(1);

      if (userResult.length > 0) {
        matchedUser = {
          username: userResult[0].username,
          email: userResult[0].email,
          role: userResult[0].role,
          isActive: userResult[0].isActive,
        };
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        // Cookie 信息
        cookies: {
          sessionId: sessionId || '未找到 admin_session Cookie',
          allCookies: allCookies.map(c => ({
            name: c.name,
            value: c.value.substring(0, 20) + (c.value.length > 20 ? '...' : ''),
          })),
          requestCookie: requestCookie || '请求头中无 Cookie',
        },

        // 用户信息
        users: {
          total: allUsers.length,
          admins: allUsers.filter(u => u.role === 'admin').map(u => ({
            username: u.username,
            email: u.email,
            id: u.id.substring(0, 20) + '...',
            isActive: u.isActive,
          })),
        },

        // 会话状态
        session: {
          hasSessionId: !!sessionId,
          matchedUser: matchedUser || '会话 ID 不匹配任何用户',
          isAuthenticated: !!matchedUser,
        },

        // 环境信息
        environment: {
          NODE_ENV: process.env.NODE_ENV,
          COOKIE_SECURE: process.env.COOKIE_SECURE,
          COOKIE_DOMAIN: process.env.COOKIE_DOMAIN,
        },

        // 请求信息
        request: {
          url: request.url,
          host: request.headers.get('host'),
          protocol: request.headers.get('x-forwarded-proto') || 'http',
          origin: request.headers.get('origin'),
          referer: request.headers.get('referer'),
        },
      },
    });
  } catch (error) {
    console.error('[DEBUG] 认证调试失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '调试失败',
        details: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'test-login') {
      // 模拟登录测试
      const { username, password } = body;

      if (!username || !password) {
        return NextResponse.json(
          { success: false, error: '用户名和密码不能为空' },
          { status: 400 }
        );
      }

      const db = await getDb();

      // 查询用户
      const userResult = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);

      if (userResult.length === 0) {
        return NextResponse.json(
          { success: false, error: '用户不存在' },
          { status: 401 }
        );
      }

      const user = userResult[0];

      // 验证密码
      const { verifyPassword } = await import('@/lib/password');
      const isPasswordValid = await verifyPassword(password, user.password);

      if (!isPasswordValid) {
        return NextResponse.json(
          { success: false, error: '密码错误' },
          { status: 401 }
        );
      }

      // 设置 Cookie
      const cookieStore = await cookies();
      const cookieSecure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
      const cookieDomain = process.env.COOKIE_DOMAIN;

      cookieStore.set('admin_session', user.id, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24,
        path: '/',
        domain: cookieDomain,
      });

      return NextResponse.json({
        success: true,
        message: '测试登录成功',
        cookieConfig: {
          secure: cookieSecure,
          domain: cookieDomain,
          sameSite: 'lax',
        },
        userId: user.id.substring(0, 20) + '...',
      });
    }

    if (action === 'clear-session') {
      // 清除会话
      const cookieStore = await cookies();
      cookieStore.delete('admin_session');

      return NextResponse.json({
        success: true,
        message: '会话已清除',
      });
    }

    return NextResponse.json(
      { success: false, error: '未知操作' },
      { status: 400 }
    );
  } catch (error) {
    console.error('[DEBUG] 操作失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '操作失败',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
