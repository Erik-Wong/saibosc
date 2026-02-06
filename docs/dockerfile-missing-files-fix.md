# Docker 不存在的文件引用错误修复

## 错误信息

```
failed to solve: failed to compute cache key: failed to calculate checksum of ref ...: "/app/drizzle.config.ts": not found
```

## 根本原因

Dockerfile 中引用了不存在的文件：
- `src/db` - 实际数据库代码在 `src/storage/database`
- `drizzle.config.ts` - 这个文件不存在

## 修复内容

### 修改 Dockerfile

**修改前：**

```dockerfile
# 复制数据库配置和迁移文件
COPY --from=builder /app/src/db ./src/db
COPY --from=builder /app/drizzle.config.ts ./drizzle.config.ts

# 复制数据库配置文件（支持 example 作为后备）
COPY --from=builder /app/database.config*.json ./
```

**修改后：**

```dockerfile
# 复制必要的文件
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# 复制数据库配置文件（如果存在）
COPY --from=builder /app/database.config*.json ./ 2>/dev/null || echo "database.config.json not found"

# 复制依赖（只包含 production）
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
```

## 数据库代码结构

实际的数据库代码位于：
```
src/
└── storage/
    └── database/
        ├── consultationManager.ts
        ├── themeSettingManager.ts
        ├── websiteSectionManager.ts
        └── shared/
```

这些文件已经包含在 `.next/standalone` 构建输出中，无需单独复制。

## 立即解决

### 1. 清理 Docker 缓存

```bash
docker compose down -v
docker builder prune -f
docker image prune -f
```

### 2. 重新构建

```bash
docker compose build --no-cache
```

### 3. 启动服务

```bash
docker compose up -d
```

### 4. 验证

```bash
# 查看容器状态
docker compose ps

# 查看日志
docker compose logs app --tail=50

# 测试访问
curl http://localhost:5000
```

## 数据库配置

数据库配置使用环境变量，在 `docker-compose.yml` 中定义：

```yaml
app:
  environment:
    PG_HOST: db
    PG_PORT: 5432
    PG_DATABASE: website_sbsc
    PG_USER: saibosc_user
    PG_PASSWORD: ${DB_PASSWORD:-saibosc_secure_password}
    PG_SSL: "false"
```

### 可选：使用配置文件

如果需要使用 `database.config.json`，可以创建它：

```bash
# 从示例创建
cp database.config.example.json database.config.json

# 编辑配置
nano database.config.json
```

配置示例：
```json
{
  "description": "数据库配置文件",
  "version": "1.0.0",
  "connections": {
    "default": {
      "name": "默认数据库连接",
      "enabled": true,
      "数据库配置": {
        "host": "db",
        "port": 5432,
        "database": "website_sbsc",
        "user": "saibosc_user",
        "password": "your_password"
      }
    }
  }
}
```

## 为什么不需要这些文件？

### 1. `src/db` 目录

这个目录不存在，数据库代码在 `src/storage/database` 中。Next.js 的 `standalone` 输出会自动包含所有必要的代码。

### 2. `drizzle.config.ts`

这个配置文件用于 Drizzle ORM 的 CLI 工具（如生成迁移、推送 schema），但在运行时不是必需的。数据库操作通过应用代码直接执行。

### 3. 数据库配置

应用通过环境变量或 `database.config.json` 获取数据库连接信息，不需要额外的配置文件。

## 完整的构建流程

```bash
# 1. 清理 Docker 缓存
docker compose down -v
docker builder prune -f
docker image prune -f

# 2. 重新构建
docker compose build --no-cache

# 3. 启动服务
docker compose up -d

# 4. 初始化数据库（需要手动创建表）
docker compose exec -T app sh -c "node -e 'console.log(\"Database initialization skipped\")'"

# 5. 验证服务
docker compose ps
docker compose logs app
curl http://localhost:5000
```

## 数据库初始化

应用需要数据库表结构。可以通过以下方式初始化：

### 方式 1: 使用 SQL 脚本（推荐）

创建初始化脚本 `docker/postgres/init/init.sql`：

```sql
-- 创建 consultations 表
CREATE TABLE IF NOT EXISTS consultations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    message TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建 website_sections 表
CREATE TABLE IF NOT EXISTS website_sections (
    id SERIAL PRIMARY KEY,
    section_type VARCHAR(100) NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建 theme_settings 表
CREATE TABLE IF NOT EXISTS theme_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 方式 2: 使用应用 API

如果应用提供了初始化 API：

```bash
# 初始化数据库
curl -X POST http://localhost:5000/api/database/init
```

## 故障排查

### 问题 1: 构建仍然失败

**解决方案：** 完全清理 Docker 系统

```bash
docker system prune -a --volumes
docker compose build --no-cache
```

### 问题 2: 应用启动但无法连接数据库

**解决方案：**

检查数据库是否正常运行：

```bash
docker compose ps db
docker compose logs db
```

检查环境变量：

```bash
docker compose exec app env | grep PG_
```

### 问题 3: 数据库表不存在

**解决方案：**

手动创建表或使用初始化脚本：

```bash
# 进入数据库容器
docker compose exec db psql -U saibosc_user -d website_sbsc

# 创建表
# ... 执行 SQL 语句
```

## 相关文档

- [Next.js Standalone Output](https://nextjs.org/docs/app/building-your-application/deploying#minimal-docker-image)
- [Docker 多阶段构建](https://docs.docker.com/build/building/multi-stage/)
- [数据库配置指南](./database-config-guide.md)
