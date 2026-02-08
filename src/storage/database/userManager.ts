import { eq, like, or } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  users,
  insertUserSchema,
  updateUserSchema,
} from "./shared/schema";
import type {
  User,
  InsertUser,
  UpdateUser,
} from "./shared/schema";

export class UserManager {
  /**
   * 根据用户名查找用户
   */
  async findByUsername(username: string): Promise<User | null> {
    const db = await getDb();
    const result = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    return result[0] || null;
  }

  /**
   * 根据ID查找用户
   */
  async findById(id: string): Promise<User | null> {
    const db = await getDb();
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return result[0] || null;
  }

  /**
   * 创建用户
   */
  async createUser(data: InsertUser): Promise<User> {
    const db = await getDb();
    const result = await db
      .insert(users)
      .values(data)
      .returning();
    return result[0];
  }

  /**
   * 更新用户
   */
  async updateUser(id: string, data: UpdateUser): Promise<User | null> {
    const db = await getDb();
    const result = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return result[0] || null;
  }

  /**
   * 删除用户
   */
  async deleteUser(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();
    return result.length > 0;
  }

  /**
   * 获取用户列表
   */
  async getUserList(options: {
    keyword?: string;
    page?: number;
    limit?: number;
  }): Promise<{ users: User[]; total: number }> {
    const db = await getDb();
    const { keyword = '', page = 1, limit = 20 } = options;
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

    return {
      users: userList,
      total,
    };
  }

  /**
   * 获取所有用户
   */
  async getAllUsers(): Promise<User[]> {
    const db = await getDb();
    return db
      .select()
      .from(users)
      .orderBy(users.createdAt);
  }
}

// 导出单例
export const userManager = new UserManager();
