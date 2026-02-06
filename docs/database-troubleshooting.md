# 数据库连接问题排查指南

## 快速修复

如果您遇到数据库连接问题，可以尝试以下一键修复脚本：

```bash
bash scripts/fix-database.sh
```

该脚本会自动：
1. 停止所有服务
2. 创建必要的目录
3. 启动数据库
4. 初始化数据库表
5. 启动应用
6. 验证连接

---

## 详细诊断

如果一键修复无法解决问题，请使用诊断工具：

```bash
bash scripts/diagnose-database.sh
```

该脚本会检查：
1. 数据库容器状态
2. 数据库连接测试
3. 数据库配置
4. 数据库表
5. 应用连接
6. 网络连接

---

## 常见问题

### 问题 1: 数据库容器无法启动

**症状：**
```bash
docker compose ps db
# 显示状态为 Exit 或 Restarting
```

**排查步骤：**

1. 查看数据库日志：
```bash
docker compose logs db --tail=50
```

2. 常见原因：
   - 端口冲突：5432 端口已被占用
   - 权限问题：`docker/postgres/data` 目录权限不足
   - 配置错误：环境变量配置不正确

**解决方案：**

- **端口冲突**：修改 `docker-compose.yml` 中的数据库端口映射
- **权限问题**：修复数据目录权限
```bash
sudo chown -R 70:70 ./docker/postgres/data
docker compose down
docker compose up -d db
```

- **配置错误**：检查 `.env` 文件中的数据库配置

---

### 问题 2: 数据库启动但应用无法连接

**症状：**
- 数据库容器运行正常
- 应用日志显示连接失败
- 错误信息：`connection refused`、`timeout`、`authentication failed`

**排查步骤：**

1. 测试数据库连接：
```bash
docker compose exec -T db pg_isready -U saibosc_user -d website_sbsc
```

2. 检查环境变量：
```bash
docker compose exec -T app env | grep "^PG_"
```

3. 检查网络连接：
```bash
docker network inspect saibosc-network
```

**解决方案：**

- **环境变量错误**：确保 `.env` 和 `docker-compose.yml` 中的配置一致
- **网络问题**：确保应用和数据库在同一 Docker 网络中
- **密码错误**：检查数据库密码配置

---

### 问题 3: 数据库表不存在

**症状：**
- 应用启动正常，但功能异常
- 错误信息：`relation "consultations" does not exist`
- 数据库中没有任何业务表

**排查步骤：**

1. 检查数据库表：
```bash
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"
```

2. 如果表列表为空或只有系统表，说明需要初始化

**解决方案：**

使用初始化脚本：
```bash
docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql
```

或使用 Drizzle 推送（如果应用中配置了）：
```bash
docker compose exec -T app sh -c 'pnpm drizzle-kit push:pg'
```

---

### 问题 4: 应用无法读取环境变量

**症状：**
- 应用启动正常，但无法连接数据库
- 错误信息：`undefined` 或 `missing required variable`

**排查步骤：**

1. 检查 `.env` 文件是否存在：
```bash
ls -la .env
```

2. 检查环境变量加载：
```bash
docker compose exec -T app printenv | grep "^PG_"
```

**解决方案：**

- **创建 .env 文件**：
```bash
cp .env.example .env
```

- **重启应用**：
```bash
docker compose restart app
```

- **检查 docker-compose.yml** 中的环境变量配置是否正确

---

### 问题 5: Docker 网络问题

**症状：**
- 应用和数据库都在运行
- 但应用无法访问数据库
- 错误信息：`getaddrinfo failed`、`name or service not known`

**排查步骤：**

1. 检查 Docker 网络：
```bash
docker network ls | grep saibosc
```

2. 检查容器网络：
```bash
docker compose ps
docker network inspect saibosc-network
```

**解决方案：**

- **重建网络**：
```bash
docker compose down
docker network prune
docker compose up -d
```

- **确保容器使用正确的网络名称**：
```yaml
# docker-compose.yml
services:
  app:
    networks:
      - saibosc-network
  db:
    networks:
      - saibosc-network

networks:
  saibosc-network:
    driver: bridge
```

---

### 问题 6: 数据库数据丢失

**症状：**
- 重启容器后数据消失
- 咨询记录丢失
- 设置重置

**排查步骤：**

1. 检查数据卷配置：
```bash
docker volume ls
docker volume inspect saibosc_pgdata
```

2. 检查数据目录：
```bash
ls -la docker/postgres/data
```

**解决方案：**

- **确保使用持久化卷**：
```yaml
# docker-compose.yml
volumes:
  pgdata:
```

- **不要使用 :ro` 或 `tmpfs`**

- **检查数据目录权限**：
```bash
sudo chown -R 70:70 ./docker/postgres/data
```

---

## 手动修复步骤

如果以上方法都无法解决问题，请尝试以下手动修复步骤：

### 1. 完全清理并重建

```bash
# 停止所有服务
docker compose down

# 删除数据卷（警告：会删除所有数据！）
docker volume rm saibosc_pgdata

# 清理数据目录
rm -rf docker/postgres/data/*

# 重新创建数据目录
mkdir -p docker/postgres/data
sudo chown -R 70:70 ./docker/postgres/data

# 重新启动
docker compose up -d
```

### 2. 手动初始化数据库

```bash
# 进入数据库容器
docker compose exec db sh

# 连接到数据库
psql -U saibosc_user -d website_sbsc

# 执行 SQL
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS consultations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    message TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

\q

exit
```

### 3. 手动测试连接

```bash
# 从应用容器测试数据库连接
docker compose exec app sh

# 安装 PostgreSQL 客户端（如果需要）
apk add postgresql-client

# 测试连接
psql -h db -U saibosc_user -d website_sbsc -c "SELECT 1;"
```

---

## 获取帮助

如果问题仍未解决，请收集以下信息：

1. 容器状态：
```bash
docker compose ps
```

2. 数据库日志：
```bash
docker compose logs db --tail=100 > db.log
```

3. 应用日志：
```bash
docker compose logs app --tail=100 > app.log
```

4. 诊断结果：
```bash
bash scripts/diagnose-database.sh > diagnose.log 2>&1
```

5. 系统信息：
```bash
docker --version
docker-compose --version
uname -a
```

---

## 最佳实践

1. **使用数据卷**：确保数据库数据持久化
2. **定期备份**：定期导出数据库备份
3. **监控日志**：定期查看容器日志
4. **健康检查**：配置健康检查确保服务可用
5. **使用初始化脚本**：使用自动初始化脚本避免手动错误

---

## 备份和恢复

### 备份数据库

```bash
# 备份到文件
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql

# 备份到 tar.gz
docker compose exec -T db pg_dump -U saibosc_user website_sbsc | gzip > backup_$(date +%Y%m%d).sql.gz
```

### 恢复数据库

```bash
# 从 SQL 文件恢复
cat backup_20240101.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc

# 从压缩文件恢复
gunzip -c backup_20240101.sql.gz | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

---

## 常用命令

```bash
# 查看所有容器状态
docker compose ps

# 查看实时日志
docker compose logs -f

# 查看特定服务日志
docker compose logs -f db
docker compose logs -f app

# 重启服务
docker compose restart
docker compose restart db
docker compose restart app

# 进入容器
docker compose exec db sh
docker compose exec app sh

# 连接到数据库
docker compose exec -T db psql -U saibosc_user -d website_sbsc

# 查看数据库表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"

# 查看数据库大小
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT pg_size_pretty(pg_database_size('website_sbsc'));"

# 查看连接数
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT count(*) FROM pg_stat_activity;"
```
