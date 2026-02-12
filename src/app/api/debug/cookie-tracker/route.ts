import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Cookie 追踪测试 API
// 用于诊断 Cookie 设置、读取和传递问题

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();

    // 获取服务器端的所有 Cookie
    const serverCookies = cookieStore.getAll();

    // 获取请求头中的 Cookie
    const requestCookieHeader = request.headers.get('cookie');
    const requestCookies: Record<string, string> = {};

    if (requestCookieHeader) {
      requestCookieHeader.split(';').forEach((cookie) => {
        const [name, value] = cookie.trim().split('=');
        requestCookies[name] = value;
      });
    }

    // 检查 admin_session Cookie
    const adminSession = cookieStore.get('admin_session');
    const requestAdminSession = requestCookies['admin_session'];

    return NextResponse.json({
      success: true,
      data: {
        // 服务器端读取的 Cookie
        serverSide: {
          allCookies: serverCookies.map(c => ({
            name: c.name,
            value: c.value,
            domain: c.domain,
            path: c.path,
            httpOnly: c.httpOnly,
            secure: c.secure,
            sameSite: c.sameSite,
            maxAge: c.maxAge,
            expires: c.expires,
          })),
          hasAdminSession: !!adminSession,
          adminSessionValue: adminSession?.value || null,
        },

        // 请求头中的 Cookie
        requestSide: {
          hasCookieHeader: !!requestCookieHeader,
          cookieHeaderValue: requestCookieHeader || null,
          hasAdminSession: !!requestAdminSession,
          adminSessionValue: requestAdminSession || null,
          allCookies: Object.keys(requestCookies),
        },

        // 对比分析
        analysis: {
          cookieMatch: adminSession?.value === requestAdminSession,
          serverHasSession: !!adminSession,
          requestHasSession: !!requestAdminSession,
          cookieLost: !!adminSession && !requestAdminSession,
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
          method: request.method,
          host: request.headers.get('host'),
          origin: request.headers.get('origin'),
          referer: request.headers.get('referer'),
          userAgent: request.headers.get('user-agent'),
          protocol: request.headers.get('x-forwarded-proto') || 'http',
        },
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Cookie 追踪失败',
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

    if (action === 'set-cookie') {
      // 设置测试 Cookie
      const cookieStore = await cookies();
      const { name, value, options = {} } = body;

      const cookieSecure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
      const cookieDomain = process.env.COOKIE_DOMAIN;

      cookieStore.set(name, value, {
        httpOnly: options.httpOnly ?? true,
        secure: options.secure ?? cookieSecure,
        sameSite: options.sameSite ?? 'lax',
        maxAge: options.maxAge ?? 60 * 60 * 24,
        path: options.path ?? '/',
        domain: options.domain ?? cookieDomain,
      });

      return NextResponse.json({
        success: true,
        message: `Cookie ${name} 已设置`,
        config: {
          httpOnly: true,
          secure: cookieSecure,
          sameSite: 'lax',
          maxAge: 86400,
          path: '/',
          domain: cookieDomain,
        },
      });
    }

    if (action === 'delete-cookie') {
      // 删除 Cookie
      const cookieStore = await cookies();
      const { name } = body;

      cookieStore.delete(name);

      return NextResponse.json({
        success: true,
        message: `Cookie ${name} 已删除`,
      });
    }

    if (action === 'clear-all') {
      // 清除所有 Cookie
      const cookieStore = await cookies();
      const allCookies = cookieStore.getAll();

      allCookies.forEach((cookie) => {
        cookieStore.delete(cookie.name);
      });

      return NextResponse.json({
        success: true,
        message: `已清除 ${allCookies.length} 个 Cookie`,
        deletedCookies: allCookies.map(c => c.name),
      });
    }

    return NextResponse.json(
      { success: false, error: '未知操作' },
      { status: 400 }
    );
  } catch (error) {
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
