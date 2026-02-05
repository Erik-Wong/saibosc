# 外部数据库配置与迁移指南

## 概述

本文档说明如何在外部 PostgreSQL 数据库中创建与内置数据库相同的表结构，并迁移数据。

## 完成的工作

### 1. 创建表结构

在外部数据库 `website_sbsc` 中创建了以下三张表：

#### consultations 表（咨询记录）

```sql
CREATE TABLE consultations (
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

CREATE INDEX consultations_created_at_idx ON consultations(created_at ASC NULLS LAST);
CREATE INDEX consultations_phone_idx ON consultations(phone ASC NULLS LAST);
CREATE INDEX consultations_status_idx ON consultations(status ASC NULLS LAST);
```

#### theme_settings 表（主题设置）

```sql
CREATE TABLE theme_settings (
  id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(50) NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ,
  UNIQUE (key)
);

CREATE INDEX theme_settings_key_idx ON theme_settings(key ASC NULLS LAST);
```

#### website_sections 表（网站板块）

```sql
CREATE TABLE website_sections (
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

CREATE INDEX website_sections_display_order_idx ON website_sections(display_order ASC NULLS LAST);
CREATE INDEX website_sections_section_key_idx ON website_sections(section_key ASC NULLS LAST);
```

### 2. 数据迁移结果

从内置数据库迁移到外部数据库的数据统计：

| 表名 | 记录数 | 说明 |
|------|--------|------|
| consultations | 4 | 咨询记录 |
| theme_settings | 4 | 主题设置 |
| website_sections | 6 | 网站板块 |
| **总计** | **14** | **完整数据** |

### 3. 数据详情

#### consultations 表数据

| ID | 姓名 | 电话 | 公司 | 状态 |
|----|------|------|------|------|
| d00e9f9c... | 测试用户 | 13800138000 | 测试公司 | pending |
| f6e85048... | 王宝红 | 16605858110 | 青栀初科技 | pending |
| c67e623a... | 张三 | 13800138000 | ABC 公司 | pending |
| 16ad2a35... | 李四 | 13900139000 | XYZ 科技 | pending |

#### theme_settings 表数据

| Key | Value | 描述 |
|-----|-------|------|
| primary_color | #00f2ff | 主色调 |
| secondary_color | #0066ff | 次色调 |
| theme | light | 网站主题设置：dark 或 light |
| theme_mode | dark | 主题模式: dark \| light |

#### website_sections 表数据

| Section Key | 标题 | 项目数 | 排序 |
|-------------|------|--------|------|
| core_advantages | 核心优势 | 3 | 1 |
| advantages | 四大维度驱动品牌增长破圈 | 4 | 1 |
| features | 全流程智能化推广支撑 | 4 | 2 |
| usage_process | 使用流程 | 4 | 3 |
| workflow | 五步开启全球智能推广 | 5 | 3 |
| pricing | 订阅方案 | 2 | 4 |

## 使用方法

### 方法 1: 使用命令行脚本

#### 初始化表和示例数据

```bash
npm run migrate-db
```

此命令会：
1. 创建所有表结构
2. 插入示例数据

### 方法 2: 使用 API

#### 从内置数据库迁移数据到外部数据库

```bash
curl http://localhost:5000/api/database/migrate
```

返回示例：
```json
{
  "success": true,
  "message": "数据迁移成功",
  "data": {
    "consultations": 2,
    "theme_settings": 1,
    "website_sections": 4,
    "total": 7
  }
}
```

### 方法 3: 使用 npm script

```bash
npm run migrate-db:api
```

## 验证数据

### 验证脚本

```bash
node -e "
const { Client } = require('pg');
const fs = require('fs');

const config = JSON.parse(fs.readFileSync('database.config.json', 'utf-8'));
const dbConfig = config.connections.default.数据库配置;

const connectionString = \`postgresql://\${dbConfig.user}:\${dbConfig.password}@\${dbConfig.host}:\${dbConfig.port}/\${dbConfig.database}?sslmode=disable\`;
const client = new Client({ connectionString });

client.connect()
  .then(async () => {
    const tables = await client.query(\"SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename\");
    console.log('数据表列表:');
    tables.rows.forEach(row => console.log('  -', row.tablename));

    for (const table of tables.rows) {
      const count = await client.query(\`SELECT COUNT(*) as count FROM \${table.tablename}\`);
      console.log(\`✓ \${table.tablename}: \${count.rows[0].count} 条记录\`);
    }

    await client.end();
  })
  .catch(e => console.error('错误:', e.message));
"
```

### 通过 API 验证

```bash
curl http://localhost:5000/api/database/test?action=query
```

## 表结构对比

### 与内置数据库完全一致

外部数据库的表结构与内置数据库完全相同，包括：

- ✅ 字段名称和类型
- ✅ 主键和唯一约束
- ✅ 索引
- ✅ 默认值
- ✅ JSONB 类型支持

## 注意事项

### 1. SSL 配置

外部数据库不支持 SSL 连接，需要在连接字符串中添加 `sslmode=disable`：

```javascript
const connectionString = 'postgresql://user:pass@host:5432/db?sslmode=disable';
```

### 2. JSONB 类型

`website_sections` 表的 `items` 字段使用 JSONB 类型，可以存储复杂的 JSON 数据：

```javascript
// 插入 JSONB 数据
await client.query(
  'INSERT INTO website_sections (section_key, items) VALUES ($1, $2)',
  ['features', JSON.stringify([
    { title: '智能生成', description: '自动生成内容' },
    { title: '多模态支持', description: '支持多种格式' }
  ])]
);

// 查询 JSONB 数据
const result = await client.query(
  "SELECT items->0->>'title' as first_title FROM website_sections"
);
```

### 3. ON CONFLICT 处理

迁移脚本使用 `ON CONFLICT` 子句处理主键和唯一键冲突：

```sql
-- consultations 表
ON CONFLICT (id) DO UPDATE SET ...

-- theme_settings 表
ON CONFLICT (key) DO UPDATE SET ...

-- website_sections 表
ON CONFLICT (section_key) DO UPDATE SET ...
```

### 4. 数据一致性

迁移后，外部数据库的数据与内置数据库保持一致。后续的修改建议：

1. **主数据库**: 内置数据库（通过 `coze-coding-dev-sdk`）
2. **备份/镜像**: 外部数据库（定期同步）

## 常见问题

### Q1: 如何重新迁移数据？

**A**: 重新运行迁移命令即可：

```bash
npm run migrate-db:api
```

### Q2: 迁移是否会删除现有数据？

**A**: 不会。迁移使用 `ON CONFLICT` 子句，只更新冲突的记录，不会删除现有数据。

### Q3: 如何只迁移特定表？

**A**: 修改 `src/app/api/database/migrate/route.ts` 文件，注释掉不需要迁移的表。

### Q4: 迁移失败怎么办？

**A**: 检查以下项：
1. 外部数据库配置是否正确
2. 数据库连接是否正常
3. 表结构是否已创建
4. 查看错误日志

## 相关文档

- [数据库配置文件使用指南](./database-config-guide.md)
- [PostgreSQL 服务器配置指南](./postgresql-setup-guide.md)
- [PostgreSQL 快速开始](./postgresql-quick-start.md)

## 总结

✅ 外部数据库表结构创建成功
✅ 数据迁移完成（14 条记录）
✅ 数据验证通过
✅ 索引和约束正确
✅ JSONB 字段正常工作

外部数据库已完全配置并可以使用！
