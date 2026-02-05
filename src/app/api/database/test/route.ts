import { NextRequest, NextResponse } from 'next/server';

import {
  getDatabaseConfig,
  getDatabaseConfigInfo,
  validateDatabaseConfig,
  getDatabaseUrl,
} from '@/lib/database-config';

import {
  testConnection,
  getPoolStatus,
  queryOne,
  queryMany,
} from '@/lib/database-connection';

/**
 * GET /api/database/test
 * 测试数据库连接
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const action = searchParams.get('action') || 'basic';

    switch (action) {
      case 'basic':
        return await basicTest();

      case 'full':
        return await fullTest();

      case 'config':
        return await configTest();

      case 'query':
        return await queryTest();

      default:
        return NextResponse.json(
          {
            success: false,
            message: '无效的测试操作',
            availableActions: ['basic', 'full', 'config', 'query'],
          },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('[Database Test Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `测试失败: ${error instanceof Error ? error.message : '未知错误'}`,
      },
      { status: 500 }
    );
  }
}

/**
 * 基础连接测试
 */
async function basicTest() {
  const result = await testConnection();

  return NextResponse.json({
    success: result.success,
    message: result.message,
    data: {
      version: result.version,
      latency: result.latency,
    },
  });
}

/**
 * 完整连接测试
 */
async function fullTest() {
  const configInfo = getDatabaseConfigInfo();
  const validation = validateDatabaseConfig();

  const connectionTest = await testConnection();
  const poolStatus = getPoolStatus();

  // 测试查询
  let queryTest: any = null;
  if (connectionTest.success) {
    try {
      const now = await queryOne<{ now: string }>('SELECT NOW() as now');
      queryTest = {
        success: true,
        currentTime: now?.now,
      };
    } catch (error) {
      queryTest = {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      };
    }
  }

  // 测试数据库列表
  let databasesTest: any = null;
  if (connectionTest.success) {
    try {
      const databases = await queryMany<{ datname: string }>(
        'SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname'
      );
      databasesTest = {
        success: true,
        databases: databases.map((db) => db.datname),
      };
    } catch (error) {
      databasesTest = {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      };
    }
  }

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    config: {
      valid: validation.valid,
      errors: validation.errors,
      info: configInfo,
      url: getDatabaseUrl().replace(/:[^:]+@/, ':***@'),
    },
    connection: connectionTest,
    pool: poolStatus,
    query: queryTest,
    databases: databasesTest,
  });
}

/**
 * 配置测试
 */
async function configTest() {
  const configInfo = getDatabaseConfigInfo();
  const validation = validateDatabaseConfig();
  const configUrl = getDatabaseUrl().replace(/:[^:]+@/, ':***@');

  return NextResponse.json({
    config: {
      valid: validation.valid,
      errors: validation.errors,
      info: configInfo,
      url: configUrl,
      rawUrl: getDatabaseUrl(),
    },
    environment: {
      PG_HOST: process.env.PG_HOST || '(未设置)',
      PG_PORT: process.env.PG_PORT || '(未设置)',
      PG_DATABASE: process.env.PG_DATABASE || '(未设置)',
      PG_USER: process.env.PG_USER || '(未设置)',
      PG_PASSWORD: process.env.PG_PASSWORD ? '(已设置)' : '(未设置)',
      PG_SSL: process.env.PG_SSL || '(未设置)',
      DATABASE_HOST: process.env.DATABASE_HOST || '(未设置)',
      DATABASE_PORT: process.env.DATABASE_PORT || '(未设置)',
      DATABASE_NAME: process.env.DATABASE_NAME || '(未设置)',
      DATABASE_USER: process.env.DATABASE_USER || '(未设置)',
      DATABASE_PASSWORD: process.env.DATABASE_PASSWORD ? '(已设置)' : '(未设置)',
      DATABASE_SSL: process.env.DATABASE_SSL || '(未设置)',
    },
  });
}

/**
 * 查询测试
 */
async function queryTest() {
  const connectionTest = await testConnection();

  if (!connectionTest.success) {
    return NextResponse.json({
      success: false,
      message: '数据库连接失败，无法执行查询测试',
      connection: connectionTest,
    });
  }

  const tests = [
    {
      name: 'SELECT NOW()',
      query: 'SELECT NOW() as now',
    },
    {
      name: 'SELECT version()',
      query: 'SELECT version()',
    },
    {
      name: 'SELECT current_user',
      query: 'SELECT current_user',
    },
    {
      name: 'SELECT current_database()',
      query: 'SELECT current_database()',
    },
  ];

  const results = [];

  for (const test of tests) {
    try {
      const result = await queryOne(test.query);
      results.push({
        name: test.name,
        success: true,
        result,
      });
    } catch (error) {
      results.push({
        name: test.name,
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      });
    }
  }

  return NextResponse.json({
    success: true,
    message: '查询测试完成',
    tests: results,
  });
}
