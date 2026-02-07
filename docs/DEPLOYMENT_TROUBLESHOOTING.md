# 部署与故障排除指南

本文档提供了赛博生成项目的完整部署流程和常见问题解决方案。

## 目录

1. [首次部署](#首次部署)
2. [常见问题](#常见问题)
3. [数据库问题](#数据库问题)
4. [网络问题](#网络问题)
5. [性能问题](#性能问题)

---

## 首次部署

### 前置要求

- Docker 20.10+
- Docker Compose 2.0+
- 至少 2GB 可用内存
- 至少 10GB 可用磁盘空间

### 快速部署

```bash
# 1. 克隆或上传项目到服务器
cd /path/to/project

# 2. 验证配置
bash scripts/verify.sh

# 3. 配置环境变量
nano .env
# 修改 DB_PASSWORD 和 SITE_URL

# 4. 首次部署
bash scripts/deploy.sh init
```

### 验证部署

```bash
# 检查服务状态
docker compose ps

# 查看日志
docker compose logs app

# 访问网站
curl http://localhost
```

---

## 常见问题

### 问题 1：数据库表不存在

**错误信息：**
```
error: relation "partners" does not exist
```

**解决方案：**

```bash
# 一键修复所有数据库问题
bash scripts/fix-database.sh
```

这个脚本会：
- ✅ 自动检查所有必需的表是否存在
- ✅ 自动创建缺失的表
- ✅ 自动添加示例数据
- ✅ 重启应用服务

详细说明：[FIX_PARTNERS_TABLE.md](./FIX_PARTNERS_TABLE.md)

### 问题 2：容器启动失败

**错误信息：**
```
Container exited with code 1
```

**解决方案：**

```bash
# 查看容器日志
docker compose logs app

# 查看数据库日志
docker compose logs db

# 检查容器状态
docker compose ps -a
```

### 问题 3：端口被占用

**错误信息：**
```
Error starting userland proxy: listen tcp 0.0.0.0:80: bind: address already in use
```

**解决方案：**

```bash
# 检查端口占用
sudo ss -tuln | grep ':80'

# 停止占用端口的服务
sudo systemctl stop nginx  # 或其他占用端口的服务

# 或者修改端口映射
nano docker-compose.yml
# 将 "80:80" 改为 "8080:80"
```

### 问题 4：数据库连接失败

**错误信息：**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**解决方案：**

```bash
# 一键修复（推荐）
bash scripts/fix-database.sh

# 或者手动检查
# 检查数据库容器状态
docker compose ps db

# 重启数据库
docker compose restart db

# 等待数据库就绪
docker compose exec db pg_isready -U saibosc_user -d website_sbsc
```

# 等待数据库就绪
docker compose exec db pg_isready -U saibosc_user -d website_sbsc

# 运行数据库修复
bash scripts/fix-database.sh
```

---

## 数据库问题

### 问题：数据库初始化失败或表缺失

**解决方案：**

```bash
# 一键修复所有数据库问题
bash scripts/fix-database.sh
```

这个脚本会自动：
- 检查所有必需的表是否存在
- 创建缺失的表
- 添加示例数据
- 重启应用服务

### 问题：数据库迁移失败

**解决方案：**

```bash
# 一键修复（推荐）
bash scripts/fix-database.sh

# 或者手动执行 SQL
docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql
```

### 问题：数据丢失

**解决方案：**

如果有备份：
```bash
# 恢复备份
cat backup_20240101.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

如果没有备份：
```bash
# 重新初始化数据库（会清空所有数据）
bash scripts/fix-database.sh
```

---

## 网络问题

### 问题：容器无法互相访问

**错误信息：**
```
Error: getaddrinfo ENOTFOUND db
```

**解决方案：**

```bash
# 检查网络
docker network ls
docker network inspect saibosc-network

# 重建网络
docker compose down
docker network prune
docker compose up -d
```

### 问题：外网无法访问

**解决方案：**

```bash
# 检查防火墙
sudo firewall-cmd --list-all  # CentOS/RHEL
sudo ufw status              # Ubuntu

# 开放端口
sudo firewall-cmd --add-port=80/tcp --permanent  # CentOS/RHEL
sudo ufw allow 80/tcp                       # Ubuntu

# 检查 Nginx 配置
docker compose logs nginx
```

---

## 性能问题

### 问题：应用响应慢

**解决方案：**

```bash
# 检查资源使用
docker stats

# 查看应用日志
docker compose logs app --tail=100

# 重启应用
docker compose restart app

# 检查数据库性能
docker compose exec db psql -U saibosc_user -d website_sbsc -c "SELECT * FROM pg_stat_activity;"
```

### 问题：磁盘空间不足

**解决方案：**

```bash
# 检查磁盘使用
df -h
docker system df

# 清理未使用的资源
docker system prune -a

# 清理日志
docker compose logs app --tail=0 > /dev/null 2>&1
```

---

## 完全重置

如果所有方法都无效，可以进行完全重置：

```bash
# 1. 停止所有服务
docker compose down -v

# 2. 清理所有 Docker 资源
docker system prune -a --volumes

# 3. 重新构建
docker compose build --no-cache

# 4. 重新部署
bash scripts/deploy.sh init
```

**注意**：这会删除所有数据，包括数据库！

---

## 日志位置

### 应用日志
```bash
# 实时查看
docker compose logs -f app

# 查看最后 100 行
docker compose logs app --tail=100

# 保存到文件
docker compose logs app > app.log
```

### 数据库日志
```bash
# 实时查看
docker compose logs -f db

# 查看错误
docker compose logs db | grep -i error
```

### Nginx 日志
```bash
# 访问日志
docker compose logs nginx

# 查看 Nginx 容器内的日志
docker compose exec nginx cat /var/log/nginx/access.log
```

---

## 获取帮助

### 脚本帮助

```bash
# 查看部署脚本帮助
bash scripts/deploy.sh help
```

### 检查配置

```bash
# 验证配置
bash scripts/verify.sh
```

### 查看文档

- [快速开始](./QUICK_START.md)
- [脚本使用指南](./SCRIPTS_GUIDE.md)
- [修复 partners 表](./FIX_PARTNERS_TABLE.md)
- [快速修复 partners 表](./QUICK_FIX_PARTNERS.md)

---

## 联系支持

如果以上方法都无法解决问题：

1. 收集日志信息：
   ```bash
   docker compose logs > docker-logs.txt
   docker compose ps > docker-status.txt
   ```

2. 记录错误信息
3. 查看相关文档
4. 提交问题反馈
