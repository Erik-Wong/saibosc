/**
 * 登录问题诊断脚本
 * 用于检查数据库连接和用户数据
 */

const { Pool } = require('pg');
const bcrypt = require('bcrypt');

// 从环境变量获取数据库配置
const dbConfig = {
  host: process.env.PG_HOST || 'localhost',
  port: process.env.PG_PORT || 5432,
  database: process.env.PG_DATABASE || 'website_sbsc',
  user: process.env.PG_USER || 'saibosc_user',
  password: process.env.PG_PASSWORD || 'saibosc_secure_password',
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : false,
};

console.log('========================================');
console.log('登录问题诊断');
console.log('========================================\n');

console.log('数据库配置:');
console.log(`  Host: ${dbConfig.host}`);
console.log(`  Port: ${dbConfig.port}`);
console.log(`  Database: ${dbConfig.database}`);
console.log(`  User: ${dbConfig.user}`);
console.log(`  SSL: ${dbConfig.ssl ? 'Enabled' : 'Disabled'}`);
console.log('');

const pool = new Pool(dbConfig);

async function diagnose() {
  try {
    // 1. 检查数据库连接
    console.log('1. 检查数据库连接...');
    const client = await pool.connect();
    console.log('✅ 数据库连接成功\n');

    // 2. 检查用户表是否存在
    console.log('2. 检查用户表...');
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_name = 'users'
      );
    `);

    if (!tableCheck.rows[0].exists) {
      console.log('❌ users 表不存在！');
      client.release();
      pool.end();
      process.exit(1);
    }
    console.log('✅ users 表存在\n');

    // 3. 检查用户数据
    console.log('3. 检查用户数据...');
    const usersResult = await client.query('SELECT * FROM users;');
    console.log(`📊 找到 ${usersResult.rows.length} 个用户:\n`);

    for (const user of usersResult.rows) {
      console.log(`   - 用户名: ${user.username}`);
      console.log(`     ID: ${user.id}`);
      console.log(`     邮箱: ${user.email || '未设置'}`);
      console.log(`     角色: ${user.role}`);
      console.log(`     状态: ${user.is_active ? '激活' : '禁用'}`);
      console.log(`     密码哈希: ${user.password.substring(0, 20)}...`);
      console.log(`     创建时间: ${user.created_at}`);
      console.log('');
    }

    // 4. 检查默认管理员用户
    console.log('4. 检查默认管理员用户 (admin)...');
    const adminResult = await client.query(
      "SELECT * FROM users WHERE username = 'admin';"
    );

    if (adminResult.rows.length === 0) {
      console.log('⚠️  未找到管理员用户！');
      console.log('正在创建默认管理员用户...\n');

      const hashedPassword = await bcrypt.hash('admin123', 10);
      await client.query(`
        INSERT INTO users (id, username, password, email, role, is_active, created_at)
        VALUES (gen_random_uuid(), 'admin', $1, 'admin@saibosc.com', 'admin', true, NOW());
      `, [hashedPassword]);

      console.log('✅ 默认管理员用户已创建:');
      console.log(`   - 用户名: admin`);
      console.log(`   - 密码: admin123`);
    } else {
      console.log('✅ 管理员用户存在');

      const adminUser = adminResult.rows[0];

      // 测试密码验证
      console.log('\n5. 测试密码验证...');

      // 测试正确密码
      const isCorrectPassword = await bcrypt.compare('admin123', adminUser.password);
      console.log(`   密码 "admin123": ${isCorrectPassword ? '✅ 正确' : '❌ 错误'}`);

      // 测试错误密码
      const isWrongPassword = await bcrypt.compare('wrongpassword', adminUser.password);
      console.log(`   密码 "wrongpassword": ${isWrongPassword ? '❌ 错误（这是正确的）' : '✅ 正确（这是正确的）'}`);

      // 如果密码验证失败，重置密码
      if (!isCorrectPassword) {
        console.log('\n⚠️  密码验证失败！正在重置管理员密码...');
        const newHashedPassword = await bcrypt.hash('admin123', 10);
        await client.query(
          "UPDATE users SET password = $1 WHERE username = 'admin';",
          [newHashedPassword]
        );
        console.log('✅ 管理员密码已重置为: admin123');
      }

      // 检查用户状态
      console.log('\n6. 检查用户状态...');
      if (!adminUser.is_active) {
        console.log('⚠️  用户已被禁用！正在启用用户...');
        await client.query(
          "UPDATE users SET is_active = true WHERE username = 'admin';"
        );
        console.log('✅ 用户已启用');
      } else {
        console.log('✅ 用户状态正常');
      }
    }

    client.release();

    console.log('\n========================================');
    console.log('诊断完成');
    console.log('========================================');
    console.log('\n下一步检查：');
    console.log('1. ✅ 数据库连接');
    console.log('2. ✅ 用户数据');
    console.log('3. 🔍 服务器环境变量配置');
    console.log('4. 🔍 Cookie 设置 (Secure 和 Domain)');
    console.log('5. 🔍 浏览器控制台的错误信息');
    console.log('6. 🔍 网络请求的详细信息');

    console.log('\n服务器环境变量配置建议:');
    console.log('----------------------------------------');
    console.log('如果使用 HTTPS:');
    console.log('  COOKIE_SECURE=true');
    console.log('  COOKIE_DOMAIN=.your-domain.com');
    console.log('');
    console.log('如果使用 HTTP:');
    console.log('  COOKIE_SECURE=false');
    console.log('  # COOKIE_DOMAIN 可以不设置');
    console.log('----------------------------------------');

  } catch (error) {
    console.error('\n❌ 诊断失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

diagnose();
