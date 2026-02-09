import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();

    // 获取 cookie 配置（与登录时保持一致）
    const cookieDomain = process.env.COOKIE_DOMAIN;

    console.log('[LOGOUT] 正在登出...');

    // 删除 cookie 时需要指定相同的 domain 和 path
    cookieStore.set('admin_session', '', {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // 立即过期
      path: '/',
      domain: cookieDomain,
    });

    console.log('[LOGOUT] 登出成功');

    return NextResponse.json({
      success: true,
      message: '登出成功',
    });
  } catch (error) {
    console.error('[LOGOUT] 登出失败:', error);
    return NextResponse.json(
      { success: false, error: '登出失败' },
      { status: 500 }
    );
  }
}
