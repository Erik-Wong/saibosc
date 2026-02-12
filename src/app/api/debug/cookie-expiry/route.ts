import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Cookie 过期时间检查 API

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const adminSession = cookieStore.get('admin_session');

    let expiryInfo = {
      exists: false,
      value: null,
      maxAge: null,
      expires: null,
      age: null,
      remainingTime: null,
      isExpired: false,
    };

    if (adminSession) {
      const now = Date.now();
      const maxAge = adminSession.maxAge; // 毫秒
      const expires = adminSession.expires ? adminSession.expires.getTime() : null;
      const createdAt = adminSession.createdAt ? adminSession.createdAt.getTime() : now;

      expiryInfo = {
        exists: true,
        value: adminSession.value.substring(0, 20) + '...',
        maxAge: maxAge ? `${maxAge / 1000}秒` : null,
        expires: expires ? new Date(expires).toISOString() : null,
        age: createdAt ? `${Math.floor((now - createdAt) / 1000)}秒` : null,
        remainingTime: expires ? `${Math.floor((expires - now) / 1000)}秒` : null,
        isExpired: expires ? expires < now : false,
      };
    }

    return NextResponse.json({
      success: true,
      data: {
        expiryInfo,
        currentTime: new Date().toISOString(),
        cookieMaxAge: 24 * 60 * 60, // 24小时（秒）
        environment: {
          NODE_ENV: process.env.NODE_ENV,
          COOKIE_SECURE: process.env.COOKIE_SECURE,
          COOKIE_DOMAIN: process.env.COOKIE_DOMAIN,
        },
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: '检查 Cookie 过期时间失败',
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

    if (action === 'set-with-expiry') {
      // 设置带有自定义过期时间的 Cookie
      const cookieStore = await cookies();
      const { name, value, maxAge } = body;

      const cookieSecure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
      const cookieDomain = process.env.COOKIE_DOMAIN;

      cookieStore.set(name, value, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: 'lax',
        maxAge: maxAge || 60 * 60 * 24, // 默认24小时
        path: '/',
        domain: cookieDomain,
      });

      return NextResponse.json({
        success: true,
        message: `Cookie ${name} 已设置，过期时间: ${maxAge || 86400}秒`,
        expiry: maxAge || 86400,
      });
    }

    if (action === 'check-server-time') {
      // 检查服务器时间
      return NextResponse.json({
        success: true,
        data: {
          serverTime: new Date().toISOString(),
          serverTimestamp: Date.now(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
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
