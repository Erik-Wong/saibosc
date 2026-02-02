import cloudbase from '@cloudbase/js-sdk';

// Cloudbase 应用配置
const cloudbaseConfig = {
  env: process.env.NEXT_PUBLIC_CLOUDBASE_ENV_ID || '',
};

let app: any = null;

/**
 * 获取 Cloudbase 应用实例
 */
export function getCloudbaseApp(): any {
  if (!app) {
    if (!cloudbaseConfig.env) {
      throw new Error('NEXT_PUBLIC_CLOUDBASE_ENV_ID 环境变量未设置');
    }
    app = cloudbase.init(cloudbaseConfig);
  }
  return app;
}

/**
 * 获取数据库实例
 */
export function getCloudbaseDB(): any {
  const app = getCloudbaseApp();
  return app.database();
}

/**
 * 获取集合引用
 */
export function getCollection(collectionName: string): any {
  const db = getCloudbaseDB();
  return db.collection(collectionName);
}

/**
 * 生成 UUID
 */
export function generateId(): string {
  return crypto.randomUUID();
}

/**
 * 格式化日期为 Cloudbase 日期格式
 */
export function formatDate(date: Date | string | undefined): Date | undefined {
  if (!date) return undefined;
  return date instanceof Date ? date : new Date(date);
}
