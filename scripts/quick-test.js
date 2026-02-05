const pg = require('pg');
const { Client } = pg;

async function testConnection() {
  const connectionString = 'postgresql://sbsc_user:Kk2a3b4c5d6e7f8g@106.54.54.81:8090/website_sbsc';

  console.log('连接字符串:', connectionString.replace(/:[^:]+@/, ':***@'));
  console.log('开始连接...');

  const client = new Client({
    connectionString,
    connectionTimeoutMillis: 30000, // 增加到 30 秒
  });

  try {
    const startTime = Date.now();
    await client.connect();
    const latency = Date.now() - startTime;

    console.log('✓ 连接成功！延迟:', latency + 'ms');

    // 测试查询
    const result = await client.query('SELECT version()');
    console.log('✓ PostgreSQL 版本:', result.rows[0].version);

    const now = await client.query('SELECT NOW()');
    console.log('✓ 服务器时间:', now.rows[0].now);

    const db = await client.query('SELECT current_database()');
    console.log('✓ 当前数据库:', db.rows[0].current_database);

    const user = await client.query('SELECT current_user');
    console.log('✓ 当前用户:', user.rows[0].current_user);

    await client.end();
    console.log('✓ 连接已关闭');

    process.exit(0);
  } catch (error) {
    console.error('✗ 连接失败:', error.message);
    console.error('错误类型:', error.code);
    process.exit(1);
  }
}

testConnection();
