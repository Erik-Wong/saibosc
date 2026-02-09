import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const adminSession = cookieStore.get('admin_session');

    // 获取所有环境变量（仅调试相关）
    const envInfo = {
      NODE_ENV: process.env.NODE_ENV,
      PORT: process.env.PORT,
      COOKIE_SECURE: process.env.COOKIE_SECURE,
      COOKIE_DOMAIN: process.env.COOKIE_DOMAIN,
    };

    // 获取请求信息
    const requestInfo = {
      url: request.url,
      host: request.headers.get('host'),
      protocol: request.headers.get('x-forwarded-proto') || 'http',
      userAgent: request.headers.get('user-agent'),
      cookieHeader: request.headers.get('cookie'),
    };

    // 诊断建议
    const suggestions = [];

    // 检查 HTTPS
    const isHttps = requestInfo.protocol === 'https' || requestInfo.url.startsWith('https://');
    const cookieSecure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';

    if (isHttps && !cookieSecure) {
      suggestions.push({
        level: 'error',
        message: '使用 HTTPS 但 COOKIE_SECURE 未设置为 true',
        fix: '在 .env 中设置 COOKIE_SECURE=true',
      });
    } else if (!isHttps && cookieSecure) {
      suggestions.push({
        level: 'error',
        message: '使用 HTTP 但 COOKIE_SECURE 设置为 true',
        fix: '在 .env 中设置 COOKIE_SECURE=false',
      });
    }

    // 检查 Cookie Domain
    const cookieDomain = process.env.COOKIE_DOMAIN;
    if (cookieDomain) {
      const host = requestInfo.host || '';
      if (!host.includes(cookieDomain.replace(/^\./, ''))) {
        suggestions.push({
          level: 'error',
          message: `COOKIE_DOMAIN (${cookieDomain}) 与当前域名 (${host}) 不匹配`,
          fix: '设置正确的 COOKIE_DOMAIN 或留空',
        });
      }
    }

    // 检查 Cookie 是否存在
    if (!adminSession) {
      suggestions.push({
        level: 'error',
        message: 'admin_session Cookie 不存在',
        fix: '检查浏览器是否允许 Cookie，清除缓存后重试',
      });
    }

    // 检查 SameSite
    suggestions.push({
      level: 'info',
      message: 'SameSite 设置为 lax',
      note: '跨子域名访问时可能会遇到问题',
    });

    return NextResponse.json({
      success: true,
      data: {
        adminSession: adminSession ? {
          name: adminSession.name,
          value: adminSession.value.substring(0, 20) + '...',
        } : null,
        envInfo,
        requestInfo,
        suggestions,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: '诊断失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'test') {
      // 测试设置 Cookie
      const cookieStore = await cookies();

      // 获取 Cookie 配置
      const isProduction = process.env.NODE_ENV === 'production';
      const cookieSecure = process.env.COOKIE_SECURE === 'true' || isProduction;
      const cookieDomain = process.env.COOKIE_DOMAIN;

      cookieStore.set('test_cookie', 'test_value_' + Date.now(), {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: 'lax',
        maxAge: 60, // 1 分钟
        path: '/',
        domain: cookieDomain,
      });

      return NextResponse.json({
        success: true,
        message: '测试 Cookie 已设置',
        config: {
          secure: cookieSecure,
          domain: cookieDomain,
        },
      });
    }

    if (action === 'clear') {
      // 清除所有 Cookie
      const cookieStore = await cookies();
      cookieStore.delete('admin_session');
      cookieStore.delete('test_cookie');

      return NextResponse.json({
        success: true,
        message: 'Cookie 已清除',
      });
    }

    return NextResponse.json(
      { success: false, error: '未知操作' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: '操作失败' },
      { status: 500 }
    );
  }
}
