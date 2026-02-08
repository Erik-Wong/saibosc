import { NextRequest, NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { users } from '@/storage/database/shared/schema';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { hashPassword } from '@/lib/password';
import { z } from 'zod';

// 验证 schema
const updateUserSchema = z.object({
  password: z.string().optional(),
  email: z.string().optional(),
  role: z.enum(['admin', 'editor']).optional(),
  isActive: z.boolean().optional(),
});

// PUT - 更新用户
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    // 验证请求体
    const body = await request.json();
    const validation = updateUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const updateData: any = {};

    if (validation.data.email !== undefined) {
      updateData.email = validation.data.email;
    }
    if (validation.data.role !== undefined) {
      updateData.role = validation.data.role;
    }
    if (validation.data.isActive !== undefined) {
      updateData.isActive = validation.data.isActive;
    }
    if (validation.data.password) {
      if (validation.data.password.length < 6) {
        return NextResponse.json(
          { success: false, error: '密码至少6位' },
          { status: 400 }
        );
      }
      updateData.password = await hashPassword(validation.data.password);
    }

    // 更新用户
    const updatedUsers = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();

    if (updatedUsers.length === 0) {
      return NextResponse.json(
        { success: false, error: '用户不存在' },
        { status: 404 }
      );
    }

    const { password: _, ...updatedUser } = updatedUsers[0];

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: '用户更新成功',
    });
  } catch (error) {
    console.error('更新用户失败:', error);
    return NextResponse.json(
      { success: false, error: '更新用户失败，请稍后重试' },
      { status: 500 }
    );
  }
}

// DELETE - 删除用户
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    // 不允许删除自己
    if (id === sessionId) {
      return NextResponse.json(
        { success: false, error: '不能删除当前登录的用户' },
        { status: 400 }
      );
    }

    // 删除用户
    const deletedUsers = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();

    if (deletedUsers.length === 0) {
      return NextResponse.json(
        { success: false, error: '用户不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '用户删除成功',
    });
  } catch (error) {
    console.error('删除用户失败:', error);
    return NextResponse.json(
      { success: false, error: '删除用户失败，请稍后重试' },
      { status: 500 }
    );
  }
}
