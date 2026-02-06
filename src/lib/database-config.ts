/**
 * 数据库配置
 * 用于连接外部 PostgreSQL 服务器
 * 支持从环境变量和配置文件读取配置
 */

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
  maxConnections?: number;
  idleTimeoutMs?: number;
  connectionTimeoutMs?: number;
  minConnections?: number;
  sslmode?: string;
}

export interface DatabaseConfigFile {
  description: string;
  version: string;
  connections: Record<string, DatabaseConnectionConfig>;
}

export interface DatabaseConnectionConfig {
  name: string;
  enabled: boolean;
  数据库配置: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  };
  连接选项?: {
    ssl?: boolean;
    sslmode?: string;
    connectionTimeoutMillis?: number;
  };
  连接池配置?: {
    max?: number;
    min?: number;
    idleTimeoutMillis?: number;
    connectionTimeoutMillis?: number;
  };
}

/**
 * 从配置文件读取数据库配置
 */
function getConfigFromFile(): DatabaseConfig | null {
  const configPath = resolve(process.cwd(), 'database.config.json');

  if (!existsSync(configPath)) {
    return null;
  }

  try {
    const content = readFileSync(configPath, 'utf-8');
    const config: DatabaseConfigFile = JSON.parse(content);

    // 获取默认连接（或第一个启用的连接）
    let connection = config.connections.default;

    if (!connection || !connection.enabled) {
      // 查找第一个启用的连接
      for (const key in config.connections) {
        if (config.connections[key].enabled) {
          connection = config.connections[key];
          break;
        }
      }
    }

    if (!connection) {
      return null;
    }

    return {
      host: connection.数据库配置.host,
      port: connection.数据库配置.port,
      database: connection.数据库配置.database,
      username: connection.数据库配置.user,
      password: connection.数据库配置.password,
      ssl: connection.连接选项?.ssl,
      sslmode: connection.连接选项?.sslmode,
      connectionTimeoutMs: connection.连接选项?.connectionTimeoutMillis,
      maxConnections: connection.连接池配置?.max,
      minConnections: connection.连接池配置?.min,
      idleTimeoutMs: connection.连接池配置?.idleTimeoutMillis,
    };
  } catch (error) {
    console.warn('读取数据库配置文件失败:', error);
    return null;
  }
}

/**
 * 从环境变量读取数据库配置
 */
function getConfigFromEnv(): DatabaseConfig {
  let host = process.env.PG_HOST || process.env.DATABASE_HOST || 'localhost';
  let port = parseInt(process.env.PG_PORT || process.env.DATABASE_PORT || '5432');

  // 如果 host 包含端口，从 host 中提取
  if (host.includes(':')) {
    const [hostPart, portPart] = host.split(':');
    host = hostPart;
    port = parseInt(portPart);
  }

  return {
    host,
    port,
    database: process.env.PG_DATABASE || process.env.DATABASE_NAME || 'saibosc',
    username: process.env.PG_USER || process.env.DATABASE_USER || 'postgres',
    password: process.env.PG_PASSWORD || process.env.DATABASE_PASSWORD || '',
    ssl: process.env.PG_SSL === 'true' || process.env.DATABASE_SSL === 'true',
    sslmode: process.env.PG_SSLMODE,
    connectionTimeoutMs: parseInt(process.env.PG_CONNECTION_TIMEOUT || '10000'),
    maxConnections: parseInt(process.env.PG_MAX_CONNECTIONS || '10'),
    minConnections: parseInt(process.env.PG_MIN_CONNECTIONS || '2'),
    idleTimeoutMs: parseInt(process.env.PG_IDLE_TIMEOUT || '10000'),
  };
}

/**
 * 获取数据库配置
 * 优先级：环境变量 > 配置文件
 */
export function getDatabaseConfig(): DatabaseConfig {
  // 先从环境变量读取（优先）
  const envConfig = getConfigFromEnv();

  // 检查环境变量是否完整配置
  const hasEnvConfig = (
    process.env.PG_HOST ||
    process.env.DATABASE_HOST ||
    process.env.PG_DATABASE ||
    process.env.DATABASE_NAME ||
    process.env.PG_USER ||
    process.env.DATABASE_USER ||
    process.env.PG_PASSWORD ||
    process.env.DATABASE_PASSWORD
  );

  if (hasEnvConfig) {
    console.log('从环境变量读取数据库配置');
    return envConfig;
  }

  // 没有环境变量，从配置文件读取（后备）
  const fileConfig = getConfigFromFile();
  if (fileConfig) {
    console.log('从配置文件读取数据库配置（后备）');
    return fileConfig;
  }

  // 都没有，返回默认配置
  console.warn('未找到数据库配置，使用默认配置');
  return getConfigFromEnv();
}

/**
 * 生成 PostgreSQL 连接字符串
 */
export function getDatabaseUrl(): string {
  const config = getDatabaseConfig();

  const sslMode = config.sslmode || (config.ssl ? 'require' : 'disable');
  const params = `?sslmode=${sslMode}`;

  return `postgresql://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}${params}`;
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

  if (config.sslmode && !['disable', 'allow', 'prefer', 'require', 'verify-ca', 'verify-full'].includes(config.sslmode)) {
    errors.push(`无效的 SSL 模式: ${config.sslmode}`);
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

/**
 * 导出配置文件内容（用于编辑）
 */
export function getDatabaseConfigFile(): DatabaseConfigFile | null {
  const configPath = resolve(process.cwd(), 'database.config.json');

  if (!existsSync(configPath)) {
    return null;
  }

  try {
    const content = readFileSync(configPath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('读取配置文件失败:', error);
    return null;
  }
}

/**
 * 检查配置文件是否存在
 */
export function hasConfigFile(): boolean {
  const configPath = resolve(process.cwd(), 'database.config.json');
  return existsSync(configPath);
}
