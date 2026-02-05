# Docker 部署快速指南

本指南帮助你快速使用 Docker 部署赛博生成官网。

## 快速开始

### 1. 安装 Docker

```bash
# 运行部署脚本
./scripts/docker-deploy.sh install

# 应用用户组更改
newgrp docker
```

### 2. 配置环境变量

```bash
# 创建环境变量文件
cp .env.production.example .env

# 编辑环境变量
nano .env
```

修改以下配置：

```bash
DB_PASSWORD=your_secure_password_here
SITE_URL=https://your-domain.com
```

### 3. 部署应用

```bash
# 一键部署
./scripts/docker-deploy.sh deploy
```

### 4. 验证部署

```bash
# 健康检查
./scripts/docker-deploy.sh health

# 查看日志
./scripts/docker-deploy.sh logs
```

## 常用命令

```bash
# 停止服务
./scripts/docker-deploy.sh stop

# 启动服务
./scripts/docker-deploy.sh start

# 重启服务
./scripts/docker-deploy.sh restart

# 更新应用
./scripts/docker-deploy.sh update

# 备份数据库
./scripts/docker-deploy.sh backup

# 恢复数据库
./scripts/docker-deploy.sh restore

# 健康检查
./scripts/docker-deploy.sh health

# 清理资源
./scripts/docker-deploy.sh cleanup

# 查看日志
./scripts/docker-deploy.sh logs
```

## 手动部署（可选）

如果不使用部署脚本，可以手动执行以下命令：

```bash
# 1. 创建必要目录
mkdir -p logs/app logs/nginx backups docker/nginx/ssl

# 2. 构建镜像
docker compose build

# 3. 启动服务
docker compose up -d

# 4. 初始化数据库
docker compose exec -T app sh -c "pnpm drizzle-kit push:pg"
```

## 配置 HTTPS

### 使用 Let's Encrypt（推荐）

```bash
# 1. 安装 Certbot
sudo apt-get install -y certbot

# 2. 获取证书
sudo certbot certonly --webroot -w /var/www/certbot -d your-domain.com

# 3. 复制证书
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem docker/nginx/ssl/
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem docker/nginx/ssl/

# 4. 重启 Nginx
docker compose restart nginx
```

### 自动续期

```bash
# 创建续期脚本
cat > /opt/saibosc/scripts/renew-ssl.sh << 'EOF'
#!/bin/bash
sudo certbot renew --quiet
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem /opt/saibosc/docker/nginx/ssl/
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem /opt/saibosc/docker/nginx/ssl/
docker compose restart nginx
EOF

chmod +x /opt/saibosc/scripts/renew-ssl.sh

# 添加到 crontab
echo "0 2 * * 1 /opt/saibosc/scripts/renew-ssl.sh >> /var/log/ssl-renew.log 2>&1" | sudo crontab -
```

## 服务架构

```
┌─────────────────────────────────────┐
│           Nginx 容器                 │
│         - SSL 证书                   │
│         - 静态文件缓存               │
│         - 反向代理                   │
└─────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼────────┐      ┌──────▼───────┐
│  Next.js 容器   │      │ PostgreSQL   │
│  - 端口 5000   │      │  - 端口 5432 │
│  - 运行时环境  │      │  - 数据持久化│
└────────────────┘      └──────────────┘
```

## 端口说明

- `80` - HTTP（自动重定向到 HTTPS）
- `443` - HTTPS
- `5432` - PostgreSQL（仅开发环境，生产环境建议不暴露）

## 数据持久化

- **postgres_data**: PostgreSQL 数据卷
- **./logs**: 应用日志目录

## 故障排查

### 查看服务状态

```bash
docker compose ps
```

### 查看日志

```bash
# 所有服务
docker compose logs -f

# 特定服务
docker compose logs -f app
docker compose logs -f db
docker compose logs -f nginx
```

### 重启服务

```bash
# 所有服务
docker compose restart

# 特定服务
docker compose restart app
```

### 检查数据库

```bash
# 进入数据库容器
docker compose exec db psql -U saibosc_user -d website_sbsc

# 退出
\q
```

### 清理资源

```bash
docker compose down
docker system prune -a --volumes
```

## 详细文档

完整的部署文档请参考：[Docker 部署指南](../docs/docker-deployment-guide.md)

## 技术支持

如有问题，请查看详细文档或提交 Issue。
