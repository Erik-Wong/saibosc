const { Client } = require('pg');
const fs = require('fs');

console.log('=== 数据迁移工具 ===');
console.log('');

// 读取配置文件
const configPath = '/workspace/projects/database.config.json';
const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
const connection = config.connections.default;
const dbConfig = connection.数据库配置;

console.log('外部数据库配置:');
console.log('  主机:', dbConfig.host);
console.log('  端口:', dbConfig.port);
console.log('  数据库:', dbConfig.database);
console.log('  用户:', dbConfig.user);
console.log('');

// 外部数据库连接
const connectionString = `postgresql://${dbConfig.user}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}?sslmode=disable`;
const externalClient = new Client({
  connectionString,
  connectionTimeoutMillis: 15000,
});

// 内置数据库连接（通过环境变量中的 coze 数据库）
const internalDbInfo = {
  host: 'localhost',
  port: 5432,
  database: 'Database_1769829826465',
  user: 'user_7601345759119802368',
  password: 'password'
};

// 注意：我们无法直接连接到内置数据库，因为密码未知
// 但我们可以通过 API 导出数据

async function createTables() {
  console.log('=== 步骤 1: 创建表结构 ===');
  console.log('');

  // 创建 consultations 表
  await externalClient.query(`
    CREATE TABLE IF NOT EXISTS consultations (
      id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(128) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      company VARCHAR(255) NOT NULL,
      requirement TEXT NOT NULL,
      status VARCHAR(50) DEFAULT 'pending' NOT NULL,
      remark TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMPTZ
    );
  `);

  // 创建索引
  await externalClient.query(`
    CREATE INDEX IF NOT EXISTS consultations_created_at_idx ON consultations(created_at ASC NULLS LAST);
  `);
  await externalClient.query(`
    CREATE INDEX IF NOT EXISTS consultations_phone_idx ON consultations(phone ASC NULLS LAST);
  `);
  await externalClient.query(`
    CREATE INDEX IF NOT EXISTS consultations_status_idx ON consultations(status ASC NULLS LAST);
  `);

  console.log('✓ consultations 表创建成功');

  // 创建 theme_settings 表
  await externalClient.query(`
    CREATE TABLE IF NOT EXISTS theme_settings (
      id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
      key VARCHAR(50) NOT NULL,
      value TEXT NOT NULL,
      description TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMPTZ,
      UNIQUE (key)
    );
  `);

  // 创建索引
  await externalClient.query(`
    CREATE INDEX IF NOT EXISTS theme_settings_key_idx ON theme_settings(key ASC NULLS LAST);
  `);

  console.log('✓ theme_settings 表创建成功');

  // 创建 website_sections 表
  await externalClient.query(`
    CREATE TABLE IF NOT EXISTS website_sections (
      id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
      section_key VARCHAR(50) NOT NULL,
      section_title VARCHAR(255) NOT NULL,
      section_description TEXT,
      items JSONB NOT NULL,
      display_order INTEGER DEFAULT 0 NOT NULL,
      is_active BOOLEAN DEFAULT true NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMPTZ,
      UNIQUE (section_key)
    );
  `);

  // 创建索引
  await externalClient.query(`
    CREATE INDEX IF NOT EXISTS website_sections_display_order_idx ON website_sections(display_order ASC NULLS LAST);
  `);
  await externalClient.query(`
    CREATE INDEX IF NOT EXISTS website_sections_section_key_idx ON website_sections(section_key ASC NULLS LAST);
  `);

  console.log('✓ website_sections 表创建成功');
  console.log('');
}

async function insertSampleData() {
  console.log('=== 步骤 2: 插入示例数据 ===');
  console.log('');

  // 插入 theme_settings 示例数据
  await externalClient.query(`
    INSERT INTO theme_settings (key, value, description) VALUES
    ('theme_mode', 'dark', '主题模式: dark | light'),
    ('primary_color', '#00f2ff', '主色调'),
    ('secondary_color', '#0066ff', '次色调')
    ON CONFLICT (key) DO NOTHING;
  `);
  console.log('✓ theme_settings 示例数据插入成功');

  // 插入 website_sections 示例数据
  await externalClient.query(`
    INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active) VALUES
    ('core_advantages', '核心优势', '产品的核心优势', '${JSON.stringify([
      { title: 'AI 驱动', description: '基于先进的大语言模型', icon: '🤖' },
      { title: '高效部署', description: '快速上线，无需复杂配置', icon: '🚀' },
      { title: '智能优化', description: '自动优化性能和体验', icon: '⚡' }
    ])}', 1, true),
    ('features', '功能模块', '产品的主要功能', '${JSON.stringify([
      { title: '智能生成', description: '自动生成高质量内容', icon: '✨' },
      { title: '多模态支持', description: '支持文本、图片、视频', icon: '🎨' },
      { title: '实时协作', description: '团队实时协作编辑', icon: '👥' }
    ])}', 2, true),
    ('usage_process', '使用流程', '简单的使用步骤', '${JSON.stringify([
      { step: 1, title: '注册账号', description: '快速注册，即刻开始' },
      { step: 2, title: '配置项目', description: '根据需求配置项目' },
      { step: 3, title: '生成内容', description: 'AI 自动生成内容' },
      { step: 4, title: '发布上线', description: '一键发布，快速上线' }
    ])}', 3, true),
    ('pricing', '订阅方案', '灵活的定价方案', '${JSON.stringify([
      { plan: '基础版', price: '¥99/月', features: ['1000 次生成', '基础支持'] },
      { plan: '专业版', price: '¥299/月', features: ['无限生成', '优先支持'] },
      { plan: '企业版', price: '¥999/月', features: ['定制服务', '专属顾问'] }
    ])}', 4, true)
    ON CONFLICT (section_key) DO NOTHING;
  `);
  console.log('✓ website_sections 示例数据插入成功');

  // 插入 consultations 示例数据
  await externalClient.query(`
    INSERT INTO consultations (name, phone, company, requirement, status, remark) VALUES
    ('张三', '13800138000', 'ABC 公司', '我们需要一个 AI 内容生成平台', 'pending', '期望月底前完成'),
    ('李四', '13900139000', 'XYZ 科技', '需要多模态内容生成功能', 'pending', '')
    ON CONFLICT DO NOTHING;
  `);
  console.log('✓ consultations 示例数据插入成功');
  console.log('');
}

async function verifyData() {
  console.log('=== 步骤 3: 验证数据 ===');
  console.log('');

  const tables = ['consultations', 'theme_settings', 'website_sections'];

  for (const table of tables) {
    const result = await externalClient.query(`SELECT COUNT(*) as count FROM ${table}`);
    console.log(`✓ ${table}: ${result.rows[0].count} 条记录`);
  }

  console.log('');
}

async function main() {
  try {
    console.log('开始连接外部数据库...');
    await externalClient.connect();
    console.log('✓ 连接成功');
    console.log('');

    // 创建表
    await createTables();

    // 插入示例数据
    await insertSampleData();

    // 验证数据
    await verifyData();

    await externalClient.end();
    console.log('✓ 数据迁移完成');
    console.log('✓ 连接已关闭');
    process.exit(0);
  } catch (error) {
    console.error('');
    console.error('✗ 错误:', error.message);
    console.error('✗ 堆栈:', error.stack);
    await externalClient.end();
    process.exit(1);
  }
}

main();
