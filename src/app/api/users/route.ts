import { NextRequest, NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { users } from '@/storage/database/shared/schema';
import { cookies } from 'next/headers';
import { eq, like, or } from 'drizzle-orm';
import { hashPassword } from '@/lib/password';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('admin_session')?.value;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: '未登录' },
        { status: 401 }
      );
    }

    // 获取数据库连接
    const db = await getDb();

    // 检查当前用户权限
    const currentUserResult = await db
      .select()
      .from(users)
      .where(eq(users.id, sessionId))
      .limit(1);

    if (currentUserResult.length === 0 || currentUserResult[0].role !== 'admin') {
      return NextResponse.json(
        { success: false, error: '无权限访问' },
        { status: 403 }
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get('keyword') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    // 构建查询条件
    const conditions = keyword
      ? or(
          like(users.username, `%${keyword}%`),
          like(users.email!, `%${keyword}%`)
        )
      : undefined;

    // 查询用户列表
    const userList = await db
      .select()
      .from(users)
      .where(conditions)
      .limit(limit)
      .offset(offset)
      .orderBy(users.createdAt);

    // 查询总数
    const totalResult = await db
      .select({ count: users.id })
      .from(users)
      .where(conditions);
    const total = totalResult.length;

    // 移除密码字段
    const usersWithoutPassword = userList.map(({ password: _, ...user }) => user);

    return NextResponse.json({
      success: true,
      data: usersWithoutPassword,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    return NextResponse.json(
      { success: false, error: '获取用户列表失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('admin_session')?.value;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: '未登录' },
        { status: 401 }
      );
    }

    // 获取数据库连接
    const db = await getDb();

    // 检查当前用户权限
    const currentUserResult = await db
      .select()
      .from(users)
      .where(eq(users.id, sessionId))
      .limit(1);

    if (currentUserResult.length === 0 || currentUserResult[0].role !== 'admin') {
      return NextResponse.json(
        { success: false, error: '无权限访问' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { username, password, email, role } = body;

    // 验证输入
    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: '密码至少6位' },
        { status: 400 }
      );
    }

    // 检查用户名是否已存在
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { success: false, error: '用户名已存在' },
        { status: 400 }
      );
    }

    // 加密密码
    const hashedPassword = await hashPassword(password);

    // 创建用户
    const newUserResult = await db
      .insert(users)
      .values({
        username,
        password: hashedPassword,
        email: email || null,
        role: role || 'admin',
        isActive: true,
      })
      .returning();

    const { password: _, ...newUser } = newUserResult[0];

    return NextResponse.json({
      success: true,
      data: newUser,
      message: '用户创建成功',
    });
  } catch (error) {
    console.error('创建用户失败:', error);
    return NextResponse.json(
      { success: false, error: '创建用户失败，请稍后重试' },
      { status: 500 }
    );
  }
}
