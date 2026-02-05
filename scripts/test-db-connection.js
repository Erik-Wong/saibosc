#!/usr/bin/env node

/**
 * 数据库连接测试脚本
 *
 * 使用方法:
 *   npm run test-db
 *   node scripts/test-db-connection.js
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { Client } from 'pg';

// 读取 .env.local 文件
function loadEnvFile() {
  const envPath = resolve(process.cwd(), '.env.local');

  try {
    const content = readFileSync(envPath, 'utf-8');

    const lines = content.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=').trim();
        process.env[key] = value;
      }
    }
  } catch (err) {
    console.warn('警告: 无法读取 .env.local 文件，将使用系统环境变量');
  }
}

// 加载环境变量
loadEnvFile();

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function section(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'cyan');
  log('='.repeat(60), 'cyan');
}

function success(message) {
  log(`✓ ${message}`, 'green');
}

function error(message) {
  log(`✗ ${message}`, 'red');
}

function warning(message) {
  log(`⚠ ${message}`, 'yellow');
}

function info(message) {
  log(`ℹ ${message}`, 'blue');
}

// 检查环境变量
function checkEnvVariables() {
  section('检查环境变量');

  const requiredVars = [
    'PG_HOST',
    'PG_PORT',
    'PG_DATABASE',
    'PG_USER',
    'PG_PASSWORD',
  ];

  const optionalVars = [
    'PG_SSL',
    'PG_MAX_CONNECTIONS',
    'PG_IDLE_TIMEOUT',
  ];

  let allRequiredPresent = true;

  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (value) {
      success(`${varName}: ${varName.includes('PASSWORD') ? '***' : value}`);
    } else {
      error(`${varName}: 未设置`);
      allRequiredPresent = false;
    }
  }

  for (const varName of optionalVars) {
    const value = process.env[varName];
    if (value) {
      info(`${varName}: ${value}`);
    } else {
      warning(`${varName}: 未设置（使用默认值）`);
    }
  }

  return allRequiredPresent;
}

// 生成连接字符串
function getConnectionString() {
  let host = process.env.PG_HOST || 'localhost';
  let port = process.env.PG_PORT || '5432';
  const database = process.env.PG_DATABASE || 'postgres';
  const user = process.env.PG_USER || 'postgres';
  const password = process.env.PG_PASSWORD || '';

  // 如果 host 包含端口，从 host 中提取
  if (host.includes(':')) {
    const [hostPart, portPart] = host.split(':');
    host = hostPart;
    port = portPart;
  }

  const ssl = process.env.PG_SSL === 'true' ? '?sslmode=require' : '';

  return `postgresql://${user}:${password}@${host}:${port}/${database}${ssl}`;
}

// 测试数据库连接
async function testConnection() {
  section('测试数据库连接');

  const connectionString = getConnectionString();

  log(`连接字符串: ${connectionString.replace(/:[^:]+@/, ':***@')}`, 'cyan');

  const client = new Client({
    connectionString,
  });

  try {
    const startTime = Date.now();
    await client.connect();
    const latency = Date.now() - startTime;

    success(`连接成功！延迟: ${latency}ms`);

    // 测试查询
    section('测试查询');

    // 1. 获取版本
    const versionResult = await client.query('SELECT version()');
    success(`PostgreSQL 版本: ${versionResult.rows[0].version}`);

    // 2. 获取当前时间
    const timeResult = await client.query('SELECT NOW()');
    success(`服务器时间: ${timeResult.rows[0].now}`);

    // 3. 获取当前用户
    const userResult = await client.query('SELECT current_user');
    success(`当前用户: ${userResult.rows[0].current_user}`);

    // 4. 获取当前数据库
    const dbResult = await client.query('SELECT current_database()');
    success(`当前数据库: ${dbResult.rows[0].current_database}`);

    // 5. 列出所有数据库
    section('数据库列表');
    const databasesResult = await client.query(
      "SELECT datname, pg_size_pretty(pg_database_size(datname)) as size FROM pg_database WHERE datistemplate = false ORDER BY datname"
    );

    log('\n' + '数据库'.padEnd(30) + '大小', 'cyan');
    log('-'.repeat(50), 'cyan');
    for (const row of databasesResult.rows) {
      log(`${row.datname.padEnd(30)} ${row.size}`, 'reset');
    }

    // 6. 检查 UUID 扩展
    section('检查扩展');
    const extResult = await client.query(
      "SELECT extname, extversion FROM pg_extension WHERE extname IN ('uuid-ossp', 'pgcrypto')"
    );

    if (extResult.rows.length > 0) {
      success('已安装的扩展:');
      for (const row of extResult.rows) {
        log(`  - ${row.extname} (版本 ${row.extversion})`, 'green');
      }
    } else {
      warning('未安装扩展（uuid-ossp, pgcrypto）');
    }

    // 7. 测试 gen_random_uuid 函数
    try {
      const uuidResult = await client.query('SELECT gen_random_uuid() as uuid');
      success(`gen_random_uuid 函数可用: ${uuidResult.rows[0].uuid}`);
    } catch (err) {
      error('gen_random_uuid 函数不可用（PostgreSQL 13+ 自动可用）');
    }

    await client.end();
    success('连接已关闭');

    return true;
  } catch (err) {
    error(`连接失败: ${err.message}`);

    try {
      await client.end();
    } catch (endErr) {
      // 忽略关闭错误
    }

    return false;
  }
}

// 主函数
async function main() {
  section('PostgreSQL 数据库连接测试工具');
  log('开始测试...\n', 'cyan');

  // 检查环境变量
  const envValid = checkEnvVariables();

  if (!envValid) {
    error('环境变量配置不完整，请检查 .env.local 文件');
    process.exit(1);
  }

  log('\n', 'reset');

  // 测试连接
  const connectionSuccess = await testConnection();

  // 总结
  section('测试总结');
  if (connectionSuccess) {
    success('所有测试通过！');
    log('\n数据库配置正确，可以正常使用。', 'green');
    process.exit(0);
  } else {
    error('测试失败！');
    log('\n请检查：', 'red');
    log('1. 数据库服务器是否正在运行', 'red');
    log('2. 网络连接是否正常', 'red');
    log('3. 防火墙是否允许端口 5432', 'red');
    log('4. 用户名和密码是否正确', 'red');
    log('5. 数据库名称是否存在', 'red');
    log('\n参考文档: docs/postgresql-setup-guide.md', 'blue');
    process.exit(1);
  }
}

// 运行主函数
main().catch((err) => {
  error(`未处理的错误: ${err.message}`);
  process.exit(1);
});
