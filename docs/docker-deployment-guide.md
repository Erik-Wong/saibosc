# Docker + Docker Compose 部署指南

本指南介绍如何使用 Docker 和 Docker Compose 部署赛博生成官网。

## 目录

- [架构说明](#架构说明)
- [环境要求](#环境要求)
- [快速开始](#快速开始)
- [详细步骤](#详细步骤)
- [配置说明](#配置说明)
- [日常运维](#日常运维)
- [故障排查](#故障排查)

---

## 架构说明

### 服务架构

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

### 网络配置

- **saibosc-network**: Docker 内部网络，所有服务在此网络中通信
- **端口映射**:
  - `80:80` - Nginx HTTP
  - `443:443` - Nginx HTTPS
  - `5432:5432` - PostgreSQL（仅开发环境，生产环境建议不暴露）

### 数据持久化

- **postgres_data**: PostgreSQL 数据卷，数据持久化到宿主机
- **./logs**: 应用日志目录

---

## 环境要求

### 服务器要求

- **操作系统**: Ubuntu 20.04+ / CentOS 7+ / Debian 10+
- **内存**: 至少 2GB
- **磁盘**: 至少 10GB
- **CPU**: 至少 2 核

### 软件要求

- **Docker**: 20.10+
- **Docker Compose**: 2.0+

---

## 快速开始

### 1. 安装 Docker

**Ubuntu/Debian**:

```bash
# 更新包索引
sudo apt-get update

# 安装依赖
sudo apt-get install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release

# 添加 Docker 官方 GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# 设置仓库
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker Engine
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 验证安装
docker --version
docker compose version
```

**CentOS/RHEL**:

```bash
# 安装依赖
sudo yum install -y yum-utils

# 添加 Docker 仓库
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo

# 安装 Docker
sudo yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker

# 验证安装
docker --version
docker compose version
```

### 2. 配置用户权限（可选）

将当前用户添加到 docker 组，避免每次使用 sudo：

```bash
sudo usermod -aG docker $USER
newgrp docker
```

### 3. 克隆项目

```bash
# 克隆项目
git clone <your-repo-url> saibosc
cd saibosc

# 或者上传项目文件
scp -r /path/to/projects user@server:/opt/saibosc
cd /opt/saibosc
```

### 4. 配置环境变量

```bash
# 复制环境变量模板
cp .env.production.example .env

# 编辑环境变量
nano .env
```

添加以下内容：

```bash
# 数据库密码
DB_PASSWORD=your_secure_password_here

# 站点 URL
SITE_URL=https://your-domain.com
```

### 5. 启动服务

```bash
# 构建并启动所有服务
docker compose up -d

# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f
```

### 6. 初始化数据库

```bash
# 进入应用容器
docker compose exec app sh

# 运行数据库迁移
pnpm drizzle-kit push:pg

# 退出容器
exit
```

### 7. 配置 SSL 证书（可选）

如果需要 HTTPS，请参考 [配置 SSL 证书](#配置-ssl-证书) 部分。

---

## 详细步骤

### 步骤 1: 准备服务器

#### 1.1 更新系统

```bash
sudo apt-get update && sudo apt-get upgrade -y
```

#### 1.2 安装必要工具

```bash
sudo apt-get install -y curl wget git nano
```

#### 1.3 配置防火墙

```bash
# Ubuntu (UFW)
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
sudo ufw enable

# CentOS (firewalld)
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --reload
```

### 步骤 2: 安装 Docker

参考上面的快速开始部分。

### 步骤 3: 部署项目

#### 3.1 创建项目目录

```bash
sudo mkdir -p /opt/saibosc
sudo chown $USER:$USER /opt/saibosc
cd /opt/saibosc
```

#### 3.2 上传项目文件

**使用 SCP**:

```bash
# 在本地压缩项目
tar -czf saibosc.tar.gz --exclude=node_modules --exclude=.next --exclude=.git .

# 上传到服务器
scp saibosc.tar.gz user@server:/opt/saibosc/

# 在服务器上解压
ssh user@server
cd /opt/saibosc
tar -xzf saibosc.tar.gz
```

**使用 Git**:

```bash
git clone <your-repo-url> .
git checkout production
```

#### 3.3 配置环境变量

```bash
cp .env.production.example .env
nano .env
```

编辑以下配置：

```bash
# 数据库密码（必须修改）
DB_PASSWORD=your_secure_password_here

# 站点 URL
SITE_URL=https://your-domain.com

# 数据库端口（可选，默认 5432）
DB_PORT=5432
```

### 步骤 4: 创建必要目录

```bash
# 创建日志目录
mkdir -p logs/app logs/nginx

# 创建 SSL 证书目录（如果需要）
mkdir -p docker/nginx/ssl

# 设置权限
chmod -R 755 logs
```

### 步骤 5: 构建并启动服务

```bash
# 构建镜像
docker compose build

# 启动服务
docker compose up -d

# 查看服务状态
docker compose ps
```

预期输出：

```
NAME                IMAGE                    STATUS                    PORTS
saibosc-app         saibosc-app:latest       Up 2 minutes              0.0.0.0:5000->5000/tcp
saibosc-db          postgres:16-alpine       Up 2 minutes (healthy)    0.0.0.0:5432->5432/tcp
saibosc-nginx       nginx:alpine             Up 2 minutes              0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
```

### 步骤 6: 初始化数据库

```bash
# 等待数据库启动
sleep 10

# 执行数据库迁移
docker compose exec -T app sh -c "pnpm drizzle-kit push:pg"
```

### 步骤 7: 验证部署

```bash
# 检查服务健康状态
curl http://localhost/health

# 检查应用
curl http://localhost:5000

# 查看日志
docker compose logs -f app
```

---

## 配置说明

### 环境变量配置

创建 `.env` 文件：

```bash
# ================================
# 数据库配置
# ================================

# 数据库密码（必须修改）
DB_PASSWORD=your_secure_password_here

# 数据库端口（可选）
DB_PORT=5432

# ================================
# 站点配置
# ================================

# 站点 URL
SITE_URL=https://your-domain.com
```

### Nginx 配置

Nginx 配置文件位于 `docker/nginx/` 目录：

- **nginx.conf**: 主配置文件
- **conf.d/saibosc.conf**: 虚拟主机配置

### SSL 配置（HTTPS）

#### 方法 1: 使用 Let's Encrypt（推荐）

1. **安装 Certbot**:

```bash
sudo apt-get install -y certbot
```

2. **获取证书**:

```bash
# 停止 Nginx 容器
docker compose stop nginx

# 临时启动一个简单的 HTTP 服务器用于验证
docker run -d -p 80:80 --name certbot-nginx -v /var/www/certbot:/var/www/certbot nginx:alpine

# 获取证书
sudo certbot certonly --webroot -w /var/www/certbot -d your-domain.com -d www.your-domain.com

# 停止临时服务器
docker stop certbot-nginx
docker rm certbot-nginx

# 复制证书到项目目录
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem docker/nginx/ssl/
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem docker/nginx/ssl/

# 设置权限
sudo chmod 644 docker/nginx/ssl/*.pem
```

3. **启动 Nginx 容器**:

```bash
docker compose start nginx
```

4. **自动续期**:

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

# 添加到 crontab（每周一凌晨 2 点）
echo "0 2 * * 1 /opt/saibosc/scripts/renew-ssl.sh >> /var/log/ssl-renew.log 2>&1" | sudo crontab -
```

#### 方法 2: 使用自签名证书（仅测试）

```bash
# 生成自签名证书
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout docker/nginx/ssl/privkey.pem \
  -out docker/nginx/ssl/fullchain.pem \
  -subj "/C=CN/ST=State/L=City/O=Organization/CN=localhost"

# 启动服务
docker compose up -d nginx
```

---

## 日常运维

### 查看服务状态

```bash
# 查看所有服务
docker compose ps

# 查看资源使用
docker stats
```

### 查看日志

```bash
# 查看所有服务日志
docker compose logs -f

# 查看特定服务日志
docker compose logs -f app
docker compose logs -f db
docker compose logs -f nginx

# 查看最近 100 行日志
docker compose logs --tail=100 app
```

### 重启服务

```bash
# 重启所有服务
docker compose restart

# 重启特定服务
docker compose restart app
```

### 更新应用

```bash
# 拉取最新代码
git pull origin production

# 重新构建镜像
docker compose build

# 重启服务
docker compose up -d
```

### 备份数据库

```bash
# 创建备份目录
mkdir -p backups

# 备份数据库
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backups/backup_$(date +%Y%m%d_%H%M%S).sql

# 验证备份
ls -lh backups/
```

### 恢复数据库

```bash
# 恢复数据库
docker compose exec -T db psql -U saibosc_user website_sbsc < backups/backup_20250205_120000.sql
```

### 清理资源

```bash
# 清理未使用的镜像
docker image prune -a

# 清理未使用的容器
docker container prune

# 清理未使用的卷
docker volume prune
```

---

## 故障排查

### 容器无法启动

```bash
# 查看容器日志
docker compose logs app

# 检查容器状态
docker compose ps -a

# 进入容器调试
docker compose exec app sh
```

### 数据库连接失败

```bash
# 检查数据库容器状态
docker compose ps db

# 测试数据库连接
docker compose exec db psql -U saibosc_user -d website_sbsc

# 查看数据库日志
docker compose logs db
```

### Nginx 502 错误

```bash
# 检查应用容器状态
docker compose ps app

# 检查应用日志
docker compose logs app

# 检查 Nginx 配置
docker compose exec nginx nginx -t

# 重启 Nginx
docker compose restart nginx
```

### 端口冲突

```bash
# 查看端口占用
sudo netstat -tuln | grep -E '80|443|5000|5432'

# 修改 docker-compose.yml 中的端口映射
nano docker-compose.yml
```

### 磁盘空间不足

```bash
# 检查磁盘使用
df -h

# 清理 Docker 资源
docker system prune -a --volumes

# 清理旧日志
find logs/ -name "*.log" -mtime +7 -delete
```

---

## 性能优化

### 1. 启用 Docker BuildKit

在 `~/.docker/config.json` 中添加：

```json
{
  "features": {
    "buildkit": true
  }
}
```

### 2. 使用多阶段构建

已在本项目的 Dockerfile 中实现。

### 3. 优化 Docker Compose 资源限制

编辑 `docker-compose.yml`，根据服务器配置调整资源限制。

### 4. 启用 Docker 缓存

```bash
# 构建时使用 BuildKit 缓存
DOCKER_BUILDKIT=1 docker compose build
```

---

## 安全建议

1. **使用强密码**: 修改 `.env` 中的数据库密码
2. **启用 HTTPS**: 配置 SSL 证书
3. **限制容器权限**: 容器内使用非 root 用户运行（已实现）
4. **定期更新**: 定期更新 Docker 镜像
5. **备份数据**: 定期备份数据库
6. **监控日志**: 定期查看应用日志
7. **限制端口访问**: 生产环境不暴露数据库端口

---

## 扩展服务

### 添加 Redis 缓存

编辑 `docker-compose.yml`，添加 Redis 服务：

```yaml
redis:
  image: redis:alpine
  container_name: saibosc-redis
  restart: unless-stopped
  ports:
    - "6379:6379"
  volumes:
    - redis_data:/data
  networks:
    - saibosc-network

volumes:
  redis_data:
```

### 添加监控（Prometheus + Grafana）

可以使用 Docker Compose 添加监控服务。

---

## 参考资源

- [Docker 官方文档](https://docs.docker.com)
- [Docker Compose 文档](https://docs.docker.com/compose)
- [Nginx 官方文档](https://nginx.org/en/docs)
- [PostgreSQL 官方文档](https://www.postgresql.org/docs)

---

## 更新日志

- 2025-02-05: 初始版本
  - 创建 Dockerfile
  - 配置 docker-compose.yml
  - 配置 Nginx 反向代理
  - 编写部署文档
