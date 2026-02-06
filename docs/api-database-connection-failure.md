# API 数据库连接失败 - 部署后问题排查

## 问题描述

部署在服务器上后，通过 API 调用数据库数据时失败，返回 500 错误或连接超时。

## 可能的原因

### 1. coze-coding-dev-sdk 配置问题

项目使用 `coze-coding-dev-sdk` 进行数据库操作，该 SDK 使用 `getDb()` 函数获取数据库连接。SDK 可能需要特定的环境变量配置。

### 2. 环境变量未正确注入

Docker Compose 中配置的环境变量可能没有正确传递到应用容器中。

### 3. 数据库表未创建

初始化脚本可能没有正确执行，导致数据库表不存在。

### 4. 网络连接问题

应用容器可能无法连接到数据库容器。

### 5. 数据库权限问题

数据库用户可能没有足够的权限访问表。

## 诊断步骤

### 步骤 1：运行诊断脚本

```bash
cd /path/to/saibosc
bash scripts/diagnose-api-connection.sh
```

该脚本会检查：
- Docker 环境
- 容器状态
- 应用日志
- 数据库日志
- 环境变量
- 网络连接
- API 健康检查
- 数据库连接
- 数据库表
- 数据持久化

### 步骤 2：检查应用日志

```bash
# 查看应用日志
docker compose logs app --tail=50

# 实时查看日志
docker compose logs -f app
```

查找关键信息：
- 数据库连接错误
- 环境变量加载信息
- SDK 初始化信息

### 步骤 3：检查数据库日志

```bash
# 查看数据库日志
docker compose logs db --tail=50

# 实时查看日志
docker compose logs -f db
```

查找关键信息：
- 数据库启动错误
- 连接被拒绝
- 权限问题

### 步骤 4：测试 API 连接

```bash
# 测试数据库连接 API
curl http://localhost:5000/api/database/test?action=basic

# 完整测试
curl http://localhost:5000/api/database/test?action=full

# 查看配置
curl http://localhost:5000/api/database/test?action=config
```

### 步骤 5：进入容器手动测试

```bash
# 进入应用容器
docker compose exec app sh

# 测试数据库连接
ping db
nc -zv db 5432

# 退出容器
exit
```

## 常见问题和解决方案

### 问题 1：环境变量未正确配置

**症状：**
- API 返回 500 错误
- 日志中显示数据库配置缺失

**解决方案：**

1. 检查 `.env` 文件是否存在：
```bash
ls -la .env
```

2. 如果不存在，从 `.env.example` 创建：
```bash
cp .env.example .env
nano .env
```

3. 修改数据库密码：
```bash
# 必须修改以下配置
DB_PASSWORD=your_secure_password_here
```

4. 重启服务：
```bash
docker compose down
docker compose up -d
```

### 问题 2：数据库表未创建

**症状：**
- API 返回 "relation does not exist" 错误
- `api/database/test` 返回成功，但查询数据失败

**解决方案：**

1. 检查数据库表：
```bash
docker compose exec db psql -U saibosc_user -d website_sbsc -c "\dt"
```

2. 如果表不存在，手动执行初始化脚本：
```bash
docker compose exec db psql -U saibosc_user -d website_sbsc -f /docker-entrypoint-initdb.d/init.sql
```

3. 验证表已创建：
```bash
docker compose exec db psql -U saibosc_user -d website_sbsc -c "\dt"
```

### 问题 3：网络连接问题

**症状：**
- API 返回 "Connection refused" 错误
- 超时错误

**解决方案：**

1. 检查网络：
```bash
docker network inspect saibosc-network
```

2. 检查容器是否在同一网络：
```bash
docker compose ps
docker network inspect saibosc-network | grep -A 10 "Containers"
```

3. 测试网络连接：
```bash
docker compose exec app ping -c 3 db
docker compose exec app nc -zv db 5432
```

4. 如果网络有问题，重建：
```bash
docker compose down
docker network prune
docker compose up -d
```

### 问题 4：数据库权限问题

**症状：**
- API 返回 "permission denied" 错误
- 无法创建或更新数据

**解决方案：**

1. 进入数据库：
```bash
docker compose exec db psql -U saibosc_user -d website_sbsc
```

2. 检查用户权限：
```sql
\dp
```

3. 重新授权：
```sql
GRANT ALL ON ALL TABLES IN SCHEMA public TO saibosc_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO saibosc_user;
```

4. 退出数据库：
```sql
\q
```

### 问题 5：SDK 配置问题

**症状：**
- SDK 无法初始化
- `getDb()` 函数返回错误

**解决方案：**

1. 检查 SDK 支持的环境变量：
```bash
# 查看应用容器中的环境变量
docker compose exec app env | grep -E "^(PG_|DATABASE_)"
```

2. 确保以下环境变量存在：
```bash
PG_HOST=db
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_password
PG_SSL=false
```

3. 如果 SDK 需要 `DATABASE_` 前缀的环境变量，添加到 `.env`：
```bash
DATABASE_HOST=db
DATABASE_PORT=5432
DATABASE_NAME=website_sbsc
DATABASE_USER=saibosc_user
DATABASE_PASSWORD=your_password
```

4. 重启应用：
```bash
docker compose restart app
```

## 推荐的解决流程

### 流程 1：快速修复（适用于大多数情况）

```bash
# 1. 运行一键修复脚本
bash scripts/fix-database.sh

# 2. 测试 API 连接
curl http://localhost:5000/api/database/test?action=basic

# 3. 如果仍然失败，运行诊断
bash scripts/diagnose-api-connection.sh
```

### 流程 2：完整诊断（适用于复杂问题）

```bash
# 1. 运行诊断脚本
bash scripts/diagnose-api-connection.sh

# 2. 根据诊断结果，检查具体问题

# 3. 检查应用日志
docker compose logs app --tail=50

# 4. 检查数据库日志
docker compose logs db --tail=50

# 5. 测试 API
curl http://localhost:5000/api/database/test?action=full

# 6. 进入容器调试
docker compose exec app sh
```

### 流程 3：完全重建（适用于严重问题）

```bash
# 1. 停止所有服务
docker compose down

# 2. 删除数据卷（警告：会删除所有数据）
docker volume rm saibosc-postgres-data

# 3. 重新构建并启动
docker compose up -d

# 4. 等待服务启动
sleep 30

# 5. 验证服务
docker compose ps
curl http://localhost:5000/api/database/test?action=basic
```

## 预防措施

### 1. 使用配置验证脚本

部署前运行配置验证：
```bash
bash scripts/verify-deploy-config.sh
```

### 2. 定期检查日志

```bash
# 设置定时任务，每天检查日志
crontab -e
# 添加：
0 0 * * * cd /path/to/saibosc && docker compose logs --since 24h > /var/log/saibosc/app.log
```

### 3. 监控服务健康

```bash
# 创建健康检查脚本
cat > check-health.sh << 'EOF'
#!/bin/bash
response=$(curl -s http://localhost:5000/api/database/test?action=basic)
if echo "$response" | grep -q '"success":true'; then
    echo "OK: 数据库连接正常"
else
    echo "ERROR: 数据库连接失败"
    # 发送告警通知
fi
EOF

chmod +x check-health.sh
```

### 4. 定期备份数据

```bash
# 创建备份脚本
cat > backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backup/$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > $BACKUP_DIR/backup.sql
EOF

chmod +x backup-db.sh

# 添加到定时任务
crontab -e
# 添加：
0 2 * * * cd /path/to/saibosc && ./backup-db.sh
```

## 相关文档

- [database-troubleshooting.md](./database-troubleshooting.md) - 数据库故障排查
- [database-connection-after-fix-database.md](./database-connection-after-fix-database.md) - fix-database.sh 后连接问题
- [SCRIPTS_GUIDE.md](./SCRIPTS_GUIDE.md) - 脚本使用指南
- [README_DEPLOY.md](../README_DEPLOY.md) - 部署指南
