# 修复 PGDATABASE_URL 环境变量未配置问题

## 问题描述

应用启动或运行 API 时出现错误：

```
Database URL not configured. Set PGDATABASE_URL environment variable.
```

## 根本原因

### coze-coding-dev-sdk 的要求

项目使用的 `coze-coding-dev-sdk` 需要一个完整的数据库连接字符串环境变量 `PGDATABASE_URL`，而 Docker Compose 配置中只提供了单独的 `PG_*` 环境变量。

### 原始配置

原始的 `docker-compose.yml` 配置只有单独的环境变量：

```yaml
environment:
  PG_HOST: db
  PG_PORT: 5432
  PG_DATABASE: website_sbsc
  PG_USER: saibosc_user
  PG_PASSWORD: ${DB_PASSWORD:-saibosc_secure_password}
  PG_SSL: "false"
```

但缺少 `PGDATABASE_URL` 环境变量。

## 解决方案

### 添加 PGDATABASE_URL 环境变量

在 Docker Compose 配置中添加完整的数据库连接字符串：

```yaml
environment:
  # 数据库配置
  PG_HOST: db
  PG_PORT: 5432
  PG_DATABASE: website_sbsc
  PG_USER: saibosc_user
  PG_PASSWORD: ${DB_PASSWORD:-saibosc_secure_password}
  PG_SSL: "false"
  PGDATABASE_URL: postgresql://saibosc_user:${DB_PASSWORD:-saibosc_secure_password}@db:5432/website_sbsc

  # 应用配置
  NODE_ENV: production
  PORT: 5000
  NEXT_TELEMETRY_DISABLED: 1
  NEXT_PUBLIC_SITE_URL: ${SITE_URL:-https://saibosc.com}
  LOG_LEVEL: info
```

### 连接字符串格式

```
postgresql://username:password@host:port/database
```

**参数说明：**
- `postgresql://` - 协议
- `username` - 数据库用户名
- `password` - 数据库密码
- `host` - 数据库主机（Docker 服务名）
- `port` - 数据库端口
- `database` - 数据库名称

## 修改的文件

### 1. docker-compose.yml

添加了 `PGDATABASE_URL` 环境变量。

### 2. docker-compose-alt-ports.yml

添加了 `PGDATABASE_URL` 环境变量。

## 部署步骤

### 如果服务已运行

```bash
# 1. 重新创建容器（应用新的环境变量）
docker compose down

# 2. 启动服务
docker compose up -d

# 3. 验证服务状态
docker compose ps

# 4. 查看应用日志
docker compose logs app

# 5. 测试 API 连接
curl http://localhost:5000/api/database/test?action=basic
```

### 如果使用备用端口配置

```bash
# 1. 重新创建容器
docker compose -f docker-compose-alt-ports.yml down

# 2. 启动服务
docker compose -f docker-compose-alt-ports.yml up -d

# 3. 验证服务状态
docker compose -f docker-compose-alt-ports.yml ps
```

## 验证修复

### 1. 检查环境变量

```bash
# 检查应用容器中的环境变量
docker compose exec app env | grep -E "^(PG_|DATABASE_)"
```

应该看到：

```
PG_HOST=db
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=***
PG_SSL=false
PGDATABASE_URL=postgresql://saibosc_user:***@db:5432/website_sbsc
```

### 2. 测试数据库连接

```bash
# 测试基础连接
curl http://localhost:5000/api/database/test?action=basic

# 完整测试
curl http://localhost:5000/api/database/test?action=full

# 查看配置
curl http://localhost:5000/api/database/test?action=config
```

应该返回成功的响应：

```json
{
  "success": true,
  "message": "数据库连接成功",
  "data": {
    "version": "PostgreSQL 16.x...",
    "latency": 10
  }
}
```

### 3. 测试 API 端点

```bash
# 测试咨询列表 API
curl http://localhost:5000/api/consultations

# 测试统计数据 API
curl http://localhost:5000/api/consultations/statistics
```

## 常见问题

### 问题 1：密码包含特殊字符

如果密码包含特殊字符（如 `@`、`:`、`/` 等），需要进行 URL 编码：

```yaml
# 示例：密码包含 @ 符号
# 原密码：pass@word
# 编码后：pass%40word
PGDATABASE_URL: postgresql://saibosc_user:pass%40word@db:5432/website_sbsc
```

### 问题 2：密码从环境变量读取

确保 `.env` 文件中的 `DB_PASSWORD` 已设置：

```bash
# .env 文件
DB_PASSWORD=your_secure_password_here
SITE_URL=https://your-domain.com
```

### 问题 3：连接字符串格式错误

常见错误：
- ❌ `postgresql://saibosc_user@db:5432/website_sbsc` （缺少密码）
- ❌ `postgresql://saibosc_user:password@db/website_sbsc` （缺少端口）
- ❌ `postgres://saibosc_user:password@db:5432/website_sbsc` （协议错误，应为 postgresql）

正确格式：
- ✅ `postgresql://saibosc_user:password@db:5432/website_sbsc`

## 环境变量对比

### 单独的环境变量（兼容性）

```yaml
PG_HOST: db
PG_PORT: 5432
PG_DATABASE: website_sbsc
PG_USER: saibosc_user
PG_PASSWORD: ${DB_PASSWORD:-saibosc_secure_password}
PG_SSL: "false"
```

这些变量用于：
- 自定义数据库连接逻辑
- `src/lib/database-config.ts`
- `src/lib/database-connection.ts`

### 连接字符串环境变量（SDK 需要）

```yaml
PGDATABASE_URL: postgresql://saibosc_user:${DB_PASSWORD:-saibosc_secure_password}@db:5432/website_sbsc
```

这个变量用于：
- `coze-coding-dev-sdk` 的 `getDb()` 函数
- 所有 Manager 类的数据库操作

## 最佳实践

### 1. 保持两种配置同时存在

为了兼容性和灵活性，建议同时配置：
- 单独的 `PG_*` 环境变量（用于自定义连接）
- `PGDATABASE_URL` 环境变量（用于 SDK）

### 2. 使用环境变量引用

不要硬编码密码，使用 `.env` 文件：

```yaml
# ❌ 错误：硬编码密码
PGDATABASE_URL: postgresql://saibosc_user:password123@db:5432/website_sbsc

# ✅ 正确：使用环境变量
PGDATABASE_URL: postgresql://saibosc_user:${DB_PASSWORD:-saibosc_secure_password}@db:5432/website_sbsc
```

### 3. 定期测试连接

部署后运行测试：

```bash
# 测试连接
curl http://localhost:5000/api/database/test?action=basic

# 查看配置
curl http://localhost:5000/api/database/test?action=config
```

## 相关文档

- [api-database-connection-failure.md](./api-database-connection-failure.md) - API 数据库连接失败排查
- [database-connection-after-fix-database.md](./database-connection-after-fix-database.md) - fix-database.sh 后连接问题
- [README_DEPLOY.md](../README_DEPLOY.md) - 部署指南
