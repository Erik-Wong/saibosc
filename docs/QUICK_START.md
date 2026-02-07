# 快速开始指南

## 首次部署

### 1. 验证配置

```bash
bash scripts/verify.sh
```

确保所有检查项都通过。如果有错误，请修复后再次验证。

### 2. 配置环境变量

```bash
# 编辑 .env 文件
nano .env

# 修改以下配置：
# DB_PASSWORD=your_secure_password  # 修改为强密码
# SITE_URL=https://your-domain.com  # 修改为实际域名
```

### 3. 首次部署

```bash
bash scripts/deploy.sh init
```

等待部署完成，访问：
- 主站: http://localhost
- 管理平台: http://localhost/admin

## 日常运维

### 查看服务状态

```bash
bash scripts/deploy.sh status
```

### 查看日志

```bash
bash scripts/deploy.sh logs
```

### 重启服务

```bash
bash scripts/deploy.sh restart
```

### 停止服务

```bash
bash scripts/deploy.sh down
```

### 启动服务

```bash
bash scripts/deploy.sh up
```

## 故障处理

### 数据库问题（最常见）

**遇到以下错误时：**
- `error: relation "partners" does not exist`
- `Error: connect ECONNREFUSED`
- 表不存在、数据丢失

**只需运行一个命令：**

```bash
bash scripts/fix-database.sh
```

这个脚本会：
- ✅ 检查所有必需的表是否存在
- ✅ 自动创建缺失的表
- ✅ 自动添加示例数据
- ✅ 重启应用服务

### 其他问题

```bash
# 完全重置（会删除所有数据）
bash scripts/clean.sh
```

## 常用 Docker 命令

### 进入数据库

```bash
docker compose exec db psql -U saibosc_user -d website_sbsc
```

### 查看应用日志

```bash
docker compose logs app
```

### 查看数据库日志

```bash
docker compose logs db
```

### 重启单个服务

```bash
# 重启应用
docker compose restart app

# 重启数据库
docker compose restart db
```

### 更新代码后重新部署

```bash
# 停止服务
docker compose down

# 重新构建
docker compose build

# 启动服务
docker compose up -d
```

## 备份与恢复

### 备份数据库

```bash
docker compose exec db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql
```

### 恢复数据库

```bash
cat backup_20240101.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

## 端口说明

| 端口 | 服务 | 说明 |
|------|------|------|
| 80 | Nginx | HTTP 端口 |
| 443 | Nginx | HTTPS 端口 |
| 5000 | App | Next.js 应用端口（内部） |
| 5432 | PostgreSQL | 数据库端口 |

## 常见问题

### 端口被占用

检查端口占用：

```bash
sudo ss -tuln | grep -E ':(80|443|5432) '
```

停止占用端口的服务或修改 docker-compose.yml 中的端口映射。

### 容器无法启动

查看容器日志：

```bash
docker compose logs app
docker compose logs db
```

### 数据库连接失败

运行数据库修复脚本：

```bash
bash scripts/fix-database.sh
```

### 修改配置后不生效

重启服务：

```bash
bash scripts/deploy.sh restart
```

## 获取帮助

查看脚本帮助：

```bash
bash scripts/deploy.sh help
```

查看详细文档：

- [脚本使用指南](./SCRIPTS_GUIDE.md)
- [部署与故障排除](./DEPLOYMENT_TROUBLESHOOTING.md)
- [数据库问题修复](./FIX_PARTNERS_TABLE.md)
- [快速参考卡片](./CHEATSHEET.md)
