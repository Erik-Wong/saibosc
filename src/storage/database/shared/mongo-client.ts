import { MongoClient, Db, Collection, Document } from 'mongodb';

// 腾讯云开发 MongoDB 连接配置
const MONGODB_URL = process.env.MONGODB_URL || '';

let client: MongoClient | null = null;
let db: Db | null = null;

/**
 * 获取 MongoDB 客户端
 */
export async function getMongoClient(): Promise<MongoClient> {
  if (!client) {
    if (!MONGODB_URL) {
      throw new Error('MONGODB_URL 环境变量未设置');
    }
    client = new MongoClient(MONGODB_URL);
    await client.connect();
  }
  return client;
}

/**
 * 获取 MongoDB 数据库实例
 */
export async function getMongoDb(): Promise<Db> {
  if (!db) {
    const client = await getMongoClient();
    // 从 URL 中提取数据库名称，或使用默认名称
    const dbName = MONGODB_URL.match(/\/([^/?]+)(?:\?|$)/)?.[1] || 'tcb';
    db = client.db(dbName);
  }
  return db;
}

/**
 * 获取集合
 */
export async function getCollection<T extends Document>(name: string): Promise<Collection<T>> {
  const db = await getMongoDb();
  return db.collection<T>(name);
}

/**
 * 关闭 MongoDB 连接
 */
export async function closeMongoClient(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}

/**
 * 生成 UUID
 */
export function generateId(): string {
  return crypto.randomUUID();
}

/**
 * 验证并转换日期
 */
export function normalizeDate(date: Date | string | undefined): Date | undefined {
  if (!date) return undefined;
  return date instanceof Date ? date : new Date(date);
}
