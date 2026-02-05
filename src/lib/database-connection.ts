/**
 * 数据库连接工具
 * 提供自定义的 PostgreSQL 连接方式
 */

import { Client, Pool, PoolClient, QueryResultRow } from 'pg';
import { getDatabaseUrl, getDatabaseConfig, validateDatabaseConfig } from './database-config';

let pool: Pool | null = null;

/**
 * 初始化数据库连接池
 */
export function initDatabasePool(): Pool {
  if (pool) {
    return pool;
  }

  const config = getDatabaseConfig();
  const validation = validateDatabaseConfig();

  if (!validation.valid) {
    throw new Error(`数据库配置无效: ${validation.errors.join(', ')}`);
  }

  pool = new Pool({
    connectionString: getDatabaseUrl(),
    max: config.maxConnections || 10,
    idleTimeoutMillis: config.idleTimeoutMs || 10000,
    connectionTimeoutMillis: 10000,
  });

  // 监听连接池事件
  pool.on('error', (err) => {
    console.error('[Database Pool Error]', err);
  });

  pool.on('connect', (client) => {
    console.log('[Database Pool] New client connected');
  });

  pool.on('remove', (client) => {
    console.log('[Database Pool] Client removed');
  });

  return pool;
}

/**
 * 获取数据库连接池
 */
export function getPool(): Pool {
  if (!pool) {
    pool = initDatabasePool();
  }
  return pool;
}

/**
 * 获取数据库客户端（单次连接）
 */
export async function getClient(): Promise<PoolClient> {
  const poolInstance = getPool();
  return poolInstance.connect();
}

/**
 * 执行查询（返回单行）
 */
export async function queryOne<T extends QueryResultRow = any>(sql: string, params?: any[]): Promise<T | null> {
  const client = await getClient();
  try {
    const result = await client.query<T>(sql, params);
    return result.rows[0] || null;
  } finally {
    client.release();
  }
}

/**
 * 执行查询（返回多行）
 */
export async function queryMany<T extends QueryResultRow = any>(sql: string, params?: any[]): Promise<T[]> {
  const client = await getClient();
  try {
    const result = await client.query<T>(sql, params);
    return result.rows;
  } finally {
    client.release();
  }
}

/**
 * 执行查询（返回完整结果）
 */
export async function query(sql: string, params?: any[]): Promise<any> {
  const client = await getClient();
  try {
    return await client.query(sql, params);
  } finally {
    client.release();
  }
}

/**
 * 执行事务
 */
export async function transaction<T = any>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * 测试数据库连接
 */
export async function testConnection(): Promise<{
  success: boolean;
  message: string;
  version?: string;
  latency?: number;
}> {
  const startTime = Date.now();

  try {
    const result = await queryOne<{ version: string }>('SELECT version()');
    const latency = Date.now() - startTime;

    return {
      success: true,
      message: '数据库连接成功',
      version: result?.version,
      latency,
    };
  } catch (error) {
    const latency = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : '未知错误';

    return {
      success: false,
      message: `数据库连接失败: ${errorMessage}`,
      latency,
    };
  }
}

/**
 * 关闭数据库连接池
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('[Database Pool] Connection pool closed');
  }
}

/**
 * 获取连接池状态
 */
export function getPoolStatus(): {
  totalCount: number;
  idleCount: number;
  waitingCount: number;
} {
  const poolInstance = getPool();
  return {
    totalCount: poolInstance.totalCount,
    idleCount: poolInstance.idleCount,
    waitingCount: poolInstance.waitingCount,
  };
}
