# OpenResty 部署指南

本指南介绍如何将赛博生成官网项目部署到 OpenResty 服务器。

## 目录

- [环境要求](#环境要求)
- [快速开始](#快速开始)
- [详细步骤](#详细步骤)
- [配置说明](#配置说明)
- [日常运维](#日常运维)
- [故障排查](#故障排查)

---

## 环境要求

### 服务器要求

- **操作系统**: Ubuntu 20.04+ / CentOS 7+ / Debian 10+
- **内存**: 至少 2GB
- **磁盘**: 至少 10GB
- **CPU**: 至少 2 核

### 软件要求

- **OpenResty**: 1.21.4+
- **Node.js**: 18+ (推荐 20)
- **pnpm**: 9+
- **PM2**: 5+

---

## 快速开始

### 1. 安装依赖

#### Ubuntu/Debian

```bash
# 安装 OpenResty
sudo apt-get update
sudo apt-get install -y openresty

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 pnpm
npm install -g pnpm

# 安装 PM2
npm install -g pm2
```

#### CentOS/RHEL

```bash
# 安装 OpenResty
sudo yum install -y openresty

# 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo yum install -y nodejs

# 安装 pnpm
npm install -g pnpm

# 安装 PM2
npm install -g pm2
```

### 2. 部署应用

```bash
# 将项目上传到服务器
scp -r /path/to/projects user@your-server:/tmp/

# 在服务器上执行部署脚本
cd /tmp/projects
sudo ./deploy/deploy.sh production
```

### 3. 配置域名

编辑 OpenResty 配置文件：

```bash
sudo nano /etc/openresty/sites-available/saibosc.conf
```

修改 `server_name` 为你的域名：

```nginx
server_name your-domain.com www.your-domain.com;
```

### 4. 重启服务

```bash
# 测试配置
sudo openresty -t

# 重启 OpenResty
sudo openresty -s reload
```

---

## 详细步骤

### 步骤 1: 准备服务器

#### 安装 OpenResty

**Ubuntu/Debian**:

```bash
# 添加 OpenResty 仓库
sudo apt-get update
sudo apt-get install -y gnupg curl

curl -o /usr/share/keyrings/openresty-archive-keyring.gpg \
  https://openresty.org/package/pubkey.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/openresty-archive-keyring.gpg] \
  http://openresty.org/package/ubuntu $(lsb_release -sc) main" \
  | sudo tee /etc/apt/sources.list.d/openresty.list

sudo apt-get update
sudo apt-get install -y openresty
```

**CentOS/RHEL**:

```bash
# 添加 OpenResty 仓库
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo https://openresty.org/package/centos/openresty.repo

# 安装 OpenResty
sudo yum install -y openresty
```

#### 安装 Node.js 和 pnpm

```bash
# 安装 Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 pnpm
npm install -g pnpm

# 验证安装
node --version
pnpm --version
```

#### 安装 PM2

```bash
npm install -g pm2

# 设置 PM2 开机自启
pm2 startup
```

### 步骤 2: 上传项目文件

#### 方法 1: 使用 SCP

```bash
# 压缩项目
tar -czf saibosc.tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

# 上传到服务器
scp saibosc.tar.gz user@your-server:/tmp/

# 在服务器上解压
ssh user@your-server
cd /tmp
tar -xzf saibosc.tar.gz -C /tmp/saibosc
```

#### 方法 2: 使用 Git

```bash
# 克隆项目
git clone https://github.com/your-username/saibosc.git /tmp/saibosc
cd /tmp/saibosc

# 切换到正确的分支
git checkout production
```

### 步骤 3: 配置环境变量

创建 `.env.production` 文件：

```bash
nano /tmp/saibosc/.env.production
```

添加以下内容：

```bash
# 数据库配置
PG_HOST=your-database-host
PG_PORT=5432
PG_DATABASE=saibosc
PG_USER=saibosc_user
PG_PASSWORD=your_password
PG_SSL=false

# 其他配置
NODE_ENV=production
PORT=5000
```

### 步骤 4: 运行部署脚本

```bash
cd /tmp/saibosc
sudo ./deploy/deploy.sh production
```

部署脚本会自动完成以下操作：

1. 创建必要的目录结构
2. 备份现有部署（如果存在）
3. 复制应用文件
4. 安装生产依赖
5. 配置 OpenResty
6. 配置 PM2
7. 设置文件权限
8. 启动应用

### 步骤 5: 配置 OpenResty

#### 编辑配置文件

```bash
sudo nano /etc/openresty/sites-available/saibosc.conf
```

修改以下内容：

```nginx
server_name your-domain.com www.your-domain.com;
```

#### 启用配置

```bash
# 创建符号链接
sudo ln -s /etc/openresty/sites-available/saibosc.conf \
            /etc/openresty/sites-enabled/saibosc.conf

# 测试配置
sudo openresty -t

# 重启 OpenResty
sudo openresty -s reload
```

### 步骤 6: 配置防火墙

```bash
# Ubuntu (UFW)
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw reload

# CentOS (firewalld)
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 步骤 7: 配置 DNS

在域名提供商处添加 DNS 记录：

```
A    your-domain.com    -> your-server-ip
A    www               -> your-server-ip
```

---

## 配置说明

### OpenResty 配置

OpenResty 配置文件位于 `deploy/openresty/saibosc.conf`，主要包含：

- **upstream**: 定义后端服务器
- **server**: 定义虚拟主机
- **location**: 定义路由规则
- **gzip**: 启用压缩
- **静态文件缓存**: 优化静态资源加载

### PM2 配置

PM2 配置文件位于 `deploy/pm2/ecosystem.config.json`，主要包含：

- **应用名称**: `saibosc-app`
- **启动命令**: `pnpm start`
- **进程数量**: 1
- **内存限制**: 1GB
- **日志配置**: 自定义日志路径

### SSL 配置（HTTPS）

如需启用 HTTPS，请编辑 `saibosc.conf` 并取消注释以下部分：

```nginx
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    # SSL 配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 其他配置...
}
```

并取消注释 HTTP 到 HTTPS 的重定向：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 日常运维

### 查看应用状态

```bash
# PM2 状态
pm2 status

# 应用日志
pm2 logs saibosc-app

# 实时日志
pm2 logs saibosc-app --lines 100
```

### 重启应用

```bash
# 重启应用
pm2 restart saibosc-app

# 重新加载（零停机）
pm2 reload saibosc-app
```

### 更新应用

```bash
# 上传新代码
scp -r /path/to/projects user@your-server:/tmp/saibosc-new

# 运行更新脚本
cd /tmp/saibosc-new
sudo ./deploy/update.sh
```

### 回滚应用

```bash
# 列出可用备份
ls -lt /opt/saibosc_backup/

# 回滚到指定版本
sudo ./deploy/rollback.sh 1
```

### 查看日志

```bash
# PM2 日志
pm2 logs saibosc-app

# OpenResty 访问日志
sudo tail -f /var/log/openresty/saibosc-access.log

# OpenResty 错误日志
sudo tail -f /var/log/openresty/saibosc-error.log
```

---

## 故障排查

### 应用无法启动

```bash
# 检查 PM2 日志
pm2 logs saibosc-app --lines 100

# 检查端口占用
sudo netstat -tuln | grep 5000

# 手动测试启动
cd /opt/saibosc
pnpm start
```

### OpenResty 配置错误

```bash
# 测试配置
sudo openresty -t

# 查看 OpenResty 错误日志
sudo tail -f /var/log/openresty/error.log
```

### 数据库连接失败

```bash
# 测试数据库连接
cd /opt/saibosc
npm run test-db

# 检查环境变量
cat .env.production
```

### 502 Bad Gateway

```bash
# 检查后端应用是否运行
pm2 status

# 检查端口是否监听
sudo netstat -tuln | grep 5000

# 重启应用
pm2 restart saibosc-app
```

### 端口冲突

```bash
# 查找占用端口的进程
sudo lsof -i :5000

# 杀死进程
sudo kill -9 <PID>
```

---

## 性能优化

### 1. 启用 Gzip 压缩

OpenResty 配置文件已启用 Gzip 压缩，可以显著减少传输大小。

### 2. 静态文件缓存

配置文件中已设置静态文件缓存 7 天。

### 3. PM2 集群模式

修改 `ecosystem.config.json`：

```json
{
  "instances": "max",
  "exec_mode": "cluster"
}
```

### 4. OpenResty 缓存

在 OpenResty 配置中添加：

```nginx
# 定义缓存路径
proxy_cache_path /var/cache/openresty levels=1:2 keys_zone=my_cache:10m max_size=1g inactive=60m use_temp_path=off;

# 在 location 中使用
location / {
    proxy_cache my_cache;
    proxy_cache_valid 200 5m;
    # ...
}
```

---

## 安全建议

1. **启用 HTTPS**: 使用 SSL 证书加密传输
2. **配置防火墙**: 只开放必要的端口
3. **定期更新**: 保持系统和依赖最新
4. **限制访问**: 使用 IP 白名单限制管理后台
5. **日志监控**: 设置日志告警
6. **备份策略**: 定期备份数据库和配置文件

---

## 监控

### 使用 PM2 监控

```bash
# PM2 监控界面
pm2 monit

# PM2 Web 监控
pm2 web
```

### 日志监控

```bash
# 实时监控访问日志
tail -f /var/log/openresty/saibosc-access.log | grep --line-buffered POST

# 监控错误日志
tail -f /var/log/openresty/saibosc-error.log
```

---

## 备份策略

### 数据库备份

```bash
# 创建备份脚本
cat > /opt/backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups/database"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

pg_dump -h your-database-host -U saibosc_user website_sbsc > \
  $BACKUP_DIR/website_sbsc_$DATE.sql

# 保留最近 7 天的备份
find $BACKUP_DIR -name "website_sbsc_*.sql" -mtime +7 -delete
EOF

chmod +x /opt/backup-db.sh

# 添加到 crontab（每天凌晨 2 点备份）
0 2 * * * /opt/backup-db.sh
```

### 应用备份

部署脚本会自动创建应用备份，保留在 `/opt/saibosc_backup/` 目录。

---

## 技术支持

如有问题，请查看：

- OpenResty 官方文档: https://openresty.org
- PM2 官方文档: https://pm2.keymetrics.io
- Next.js 部署文档: https://nextjs.org/docs/deployment

---

## 更新日志

- 2025-02-05: 初始版本
  - 创建部署脚本
  - 配置 OpenResty
  - 配置 PM2
  - 添加 SSL 支持说明
