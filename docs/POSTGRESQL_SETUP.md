# PostgreSQL 数据库配置指南

## ✅ 当前状态

**好消息：您的项目已经配置并使用 PostgreSQL 数据库！**

### 数据库信息

- **数据库类型**: PostgreSQL
- **版本**: 17.5
- **连接方式**: 通过 `coze-coding-dev-sdk` 自动配置
- **数据表**: 3 个
  - `consultations` - 咨询记录
  - `theme_settings` - 主题设置
  - `website_sections` - 网站内容板块

### 当前记录统计

| 数据表 | 记录数 | 说明 |
|--------|--------|------|
| consultations | 2 | 咨询记录 |
| website_sections | 4 | 网站内容板块 |
| theme_settings | 1 | 主题设置 |

## 📋 数据库架构

### 1. 咨询表 (consultations)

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

-- 索引
CREATE INDEX consultations_created_at_idx ON consultations(created_at);
CREATE INDEX consultations_phone_idx ON consultations(phone);
CREATE INDEX consultations_status_idx ON consultations(status);
```

### 2. 网站板块表 (website_sections)

```sql
CREATE TABLE website_sections (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(50) UNIQUE NOT NULL,
    section_title VARCHAR(255) NOT NULL,
    section_description TEXT,
    items JSONB NOT NULL,
    display_order INTEGER DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ
);

-- 索引
CREATE INDEX website_sections_display_order_idx ON website_sections(display_order);
CREATE INDEX website_sections_section_key_idx ON website_sections(section_key);
CREATE UNIQUE INDEX website_sections_section_key_unique ON website_sections(section_key);
```

### 3. 主题设置表 (theme_settings)

```sql
CREATE TABLE theme_settings (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(50) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ
);

-- 索引
CREATE INDEX theme_settings_key_idx ON theme_settings(key);
CREATE UNIQUE INDEX theme_settings_key_key ON theme_settings(key);
```

## 🔍 数据库特性使用

### 1. PostgreSQL 特有功能

#### JSONB 数据类型
- 用于存储复杂的网站板块数据
- 支持高效的 JSON 查询和索引
- 示例：`items` 字段使用 JSONB 类型

#### 时区感知时间戳 (TIMESTAMPTZ)
- 所有时间字段使用 `TIMESTAMPTZ` 类型
- 自动处理时区转换
- 示例：`created_at`, `updated_at`

#### UUID 生成
- 使用 `gen_random_uuid()` 函数生成唯一 ID
- 比 UUID v4 更高效
- 示例：`id` 字段默认值

#### B-tree 索引
- 优化常用查询字段
- 支持排序和范围查询
- 示例：`created_at`, `phone`, `status`

#### 唯一约束
- 确保数据唯一性
- 防止重复记录
- 示例：`section_key` 唯一约束

## 🚀 数据库操作

### 查询数据库信息

```bash
# 获取数据库信息
curl http://localhost:5000/api/database/info
```

**返回示例：**
```json
{
  "success": true,
  "data": {
    "postgresql": {
      "version": "PostgreSQL 17.5",
      "database": "Database_1769829826465",
      "user": "user_7601345759119802368"
    },
    "tables": {
      "total": 3,
      "list": ["consultations", "theme_settings", "website_sections"]
    },
    "records": {
      "consultations": 2,
      "websiteSections": 4,
      "themeSettings": 1
    }
  }
}
```

### 数据库初始化

```bash
# 初始化数据库（创建默认数据）
curl -X POST http://localhost:5000/api/database/init \
  -H "Content-Type: application/json" \
  -d '{}'
```

### 数据导出

```bash
# 导出所有数据
curl http://localhost:5000/api/database/export -o database-backup.json
```

### 数据导入

```bash
# 导入数据
curl -X POST http://localhost:5000/api/database/import \
  -H "Content-Type: application/json" \
  -d @database-backup.json
```

## 🔧 数据库管理

### 通过管理平台

1. 访问管理平台：`http://localhost:5000/admin`
2. 切换到"数据管理"标签页
3. 查看数据库状态
4. 执行初始化、导出、导入操作

### 通过 API

所有数据库操作都通过 RESTful API 进行：

| API 端点 | 方法 | 说明 |
|----------|------|------|
| `/api/database/info` | GET | 获取数据库信息 |
| `/api/database/init` | POST | 初始化数据库 |
| `/api/database/export` | GET | 导出数据 |
| `/api/database/import` | POST | 导入数据 |
| `/api/consultations` | GET/POST | 咨询记录 |
| `/api/website-sections` | GET/POST | 网站板块 |
| `/api/theme-settings` | GET/POST | 主题设置 |

## 📊 数据库优化

### 1. 索引优化

项目已经为常用查询字段添加了索引：

```sql
-- 咨询表索引
CREATE INDEX consultations_created_at_idx ON consultations(created_at DESC);
CREATE INDEX consultations_phone_idx ON consultations(phone);
CREATE INDEX consultations_status_idx ON consultations(status);

-- 网站板块表索引
CREATE INDEX website_sections_display_order_idx ON website_sections(display_order);
CREATE INDEX website_sections_section_key_idx ON website_sections(section_key);

-- 主题设置表索引
CREATE INDEX theme_settings_key_idx ON theme_settings(key);
```

### 2. JSONB 查询优化

如果需要查询 JSONB 字段，可以使用 GIN 索引：

```sql
-- 为 JSONB 字段添加 GIN 索引
CREATE INDEX idx_website_sections_items_gin ON website_sections USING GIN (items);
```

### 3. 连接池配置

通过 `coze-coding-dev-sdk` 自动管理连接池，无需手动配置。

## 🔒 数据安全

### 1. 数据备份

```bash
# 通过 API 导出备份
curl http://localhost:5000/api/database/export > backup-$(date +%Y%m%d).json
```

### 2. 数据恢复

```bash
# 通过 API 导入备份
curl -X POST http://localhost:5000/api/database/import \
  -H "Content-Type: application/json" \
  -d @backup-20260204.json
```

### 3. 定期备份

建议设置定时任务自动备份数据：

```bash
# 每天凌晨 2 点备份
0 2 * * * curl http://localhost:5000/api/database/export > /backups/database-$(date +\%Y\%m\%d).json
```

## 🌐 生产环境配置

### 1. 环境变量

数据库连接由 `coze-coding-dev-sdk` 自动管理，无需手动配置环境变量。

### 2. 连接字符串格式

如果需要手动配置（例如在 Docker 或 OpenResty 环境中）：

```
postgresql://username:password@host:port/database
```

**示例：**
```
postgresql://postgres:password123@localhost:5432/saibosc
```

### 3. 性能调优

PostgreSQL 17.5 已经是一个高性能的版本，建议的配置：

```sql
-- 连接数配置（PostgreSQL 默认配置）
max_connections = 100

-- 共享缓冲区
shared_buffers = 256MB

-- 工作内存
work_mem = 4MB

-- 维护工作内存
maintenance_work_mem = 64MB

-- 检查点配置
checkpoint_completion_target = 0.9

-- WAL 配置
wal_buffers = 16MB
```

## 📝 数据库迁移

### 使用 Drizzle ORM

项目使用 Drizzle ORM 进行数据库操作：

```typescript
import { getDb } from "coze-coding-dev-sdk";
import { consultations } from "@/storage/database/shared/schema";
import { eq } from "drizzle-orm";

// 查询数据
const db = await getDb();
const results = await db.select().from(consultations);

// 插入数据
await db.insert(consultations).values({
  name: "张三",
  phone: "13800138000",
  company: "测试公司",
  requirement: "测试需求",
});

// 更新数据
await db.update(consultations)
  .set({ status: "completed" })
  .where(eq(consultations.id, "xxx"));

// 删除数据
await db.delete(consultations)
  .where(eq(consultations.id, "xxx"));
```

## 🐛 故障排查

### 1. 连接失败

**症状：** API 返回连接错误

**解决：**
- 检查网络连接
- 验证数据库服务状态
- 确认数据库凭据正确

### 2. 查询超时

**症状：** 查询响应缓慢

**解决：**
- 检查索引是否正确
- 优化查询语句
- 考虑添加分页

### 3. 数据不一致

**症状：** 数据显示不正确

**解决：**
- 使用 `/api/database/info` 检查数据库状态
- 执行数据导出和导入
- 必要时重新初始化数据库

## 📚 参考资源

- [PostgreSQL 17.5 文档](https://www.postgresql.org/docs/17/)
- [Drizzle ORM 文档](https://orm.drizzle.team/)
- [coze-coding-dev-sdk 文档](https://www.npmjs.com/package/coze-coding-dev-sdk)

## ✅ 总结

您的项目已经完全配置了 PostgreSQL 数据库：

1. ✅ 使用 PostgreSQL 17.5
2. ✅ 配置了 3 个数据表
3. ✅ 使用了 PostgreSQL 高级特性（JSONB, TIMESTAMPTZ, UUID）
4. ✅ 添加了必要的索引
5. ✅ 提供了完整的数据管理 API
6. ✅ 支持数据备份和恢复

**无需任何额外配置！** 数据库已经可以正常使用。

如果您需要自定义数据库配置或添加新表，请参考本文档中的数据库架构和操作指南。
