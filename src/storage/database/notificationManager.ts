import { eq, desc } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  notifications,
  insertNotificationSchema,
  updateNotificationSchema,
} from "./shared/schema";
import type {
  Notification,
  InsertNotification,
  UpdateNotification,
} from "./shared/schema";

export class NotificationManager {
  /**
   * 创建通知
   */
  async createNotification(data: InsertNotification): Promise<Notification> {
    const db = await getDb();
    const result = await db
      .insert(notifications)
      .values(data)
      .returning();
    return result[0];
  }

  /**
   * 创建咨询通知
   */
  async createConsultationNotification(consultationId: string, name: string, phone: string, company: string): Promise<Notification> {
    const db = await getDb();
    const notification = await db
      .insert(notifications)
      .values({
        type: 'consultation',
        title: `新咨询：${name}`,
        content: `公司：${company}\n电话：${phone}`,
        relatedId: consultationId,
        isRead: false,
      })
      .returning();
    return notification[0];
  }

  /**
   * 获取通知列表
   */
  async getNotifications(options: {
    unreadOnly?: boolean;
    limit?: number;
  }): Promise<Notification[]> {
    const db = await getDb();
    const { unreadOnly = false, limit = 20 } = options;

    if (unreadOnly) {
      const result = await db
        .select()
        .from(notifications)
        .where(eq(notifications.isRead, false))
        .orderBy(desc(notifications.createdAt))
        .limit(limit);
      return result;
    } else {
      const result = await db
        .select()
        .from(notifications)
        .orderBy(desc(notifications.createdAt))
        .limit(limit);
      return result;
    }
  }

  /**
   * 获取未读通知数量
   */
  async getUnreadCount(): Promise<number> {
    const db = await getDb();
    const result = await db
      .select()
      .from(notifications)
      .where(eq(notifications.isRead, false));
    return result.length;
  }

  /**
   * 标记通知为已读
   */
  async markAsRead(id: string): Promise<Notification | null> {
    const db = await getDb();
    const result = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id))
      .returning();
    return result[0] || null;
  }

  /**
   * 标记所有通知为已读
   */
  async markAllAsRead(): Promise<void> {
    const db = await getDb();
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.isRead, false));
  }

  /**
   * 删除通知
   */
  async deleteNotification(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db
      .delete(notifications)
      .where(eq(notifications.id, id))
      .returning();
    return result.length > 0;
  }
}

// 导出单例
export const notificationManager = new NotificationManager();
