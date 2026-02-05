/**
 * 数据库配置
 * 用于连接外部 PostgreSQL 服务器
 */

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
  maxConnections?: number;
  idleTimeoutMs?: number;
}

/**
 * 从环境变量读取数据库配置
 */
export function getDatabaseConfig(): DatabaseConfig {
  const config: DatabaseConfig = {
    host: process.env.PG_HOST || process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.PG_PORT || process.env.DATABASE_PORT || '5432'),
    database: process.env.PG_DATABASE || process.env.DATABASE_NAME || 'saibosc',
    username: process.env.PG_USER || process.env.DATABASE_USER || 'postgres',
    password: process.env.PG_PASSWORD || process.env.DATABASE_PASSWORD || '',
    ssl: process.env.PG_SSL === 'true' || process.env.DATABASE_SSL === 'true',
    maxConnections: parseInt(process.env.PG_MAX_CONNECTIONS || '10'),
    idleTimeoutMs: parseInt(process.env.PG_IDLE_TIMEOUT || '10000'),
  };

  return config;
}

/**
 * 生成 PostgreSQL 连接字符串
 */
export function getDatabaseUrl(): string {
  const config = getDatabaseConfig();
  const ssl = config.ssl ? '?sslmode=require' : '';

  return `postgresql://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}${ssl}`;
}

/**
 * 验证数据库配置
 */
export function validateDatabaseConfig(): { valid: boolean; errors: string[] } {
  const config = getDatabaseConfig();
  const errors: string[] = [];

  if (!config.host || config.host === 'localhost') {
    errors.push('数据库主机地址未配置或使用默认值 localhost');
  }

  if (!config.port || config.port < 1 || config.port > 65535) {
    errors.push(`无效的端口号: ${config.port}`);
  }

  if (!config.database) {
    errors.push('数据库名称未配置');
  }

  if (!config.username) {
    errors.push('数据库用户名未配置');
  }

  if (!config.password) {
    errors.push('数据库密码未配置');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 导出配置信息（隐藏敏感信息）
 */
export function getDatabaseConfigInfo(): Omit<DatabaseConfig, 'password'> & { password: string; hasPassword: boolean } {
  const config = getDatabaseConfig();

  return {
    ...config,
    password: '***HIDDEN***',
    hasPassword: !!config.password,
  };
}
