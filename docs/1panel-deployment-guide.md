# 1Panel 部署指南

本指南介绍如何使用 1Panel 面板部署赛博生成官网。

## 目录

- [1Panel 简介](#1panel-简介)
- [部署前准备](#部署前准备)
- [方式一：使用 Docker Compose（推荐）](#方式一使用-docker-compose推荐)
- [方式二：手动创建容器](#方式二手动创建容器)
- [配置网站和域名](#配置网站和域名)
- [配置 SSL 证书](#配置-ssl-证书)
- [应用管理](#应用管理)
- [故障排查](#故障排查)

---

## 1Panel 简介

1Panel 是一个现代化的 Linux 服务器运维管理面板，提供以下功能：

- ✅ **可视化管理**: 通过 Web 界面管理服务器
- ✅ **Docker 集成**: 原生支持 Docker 容器管理
- ✅ **网站管理**: 支持创建网站和反向代理
- ✅ **SSL 证书**: 自动申请和续期 Let's Encrypt 证书
- ✅ **数据库管理**: 支持管理多种数据库
- ✅ **文件管理**: 可视化文件管理器
- ✅ **终端**: 在线终端操作

---

## 部署前准备

### 1. 安装 1Panel

如果还没有安装 1Panel，请先安装：

```bash
curl -sSL https://resource.fit2cloud.com/1panel/package/quick_start.sh -o quick_start.sh && \
sh quick_start.sh
```

安装完成后，访问 `http://服务器IP:端口` 并登录。

### 2. 准备项目文件

将项目文件上传到服务器：

```bash
# 方式 1: 使用 Git 克隆
git clone <your-repo-url> /opt/1panel/apps/docker/saibosc

# 方式 2: 上传压缩包后解压
# 在 1Panel 的文件管理器中上传，然后解压
```

### 3. 检查 Docker 环境

1. 登录 1Panel 面板
2. 进入 **容器** → **容器** 页面
3. 确认 Docker 已正常运行

---

## 方式一：使用 Docker Compose（推荐）

这是最简单的方式，使用项目自带的 `docker-compose.yml` 文件。

### 步骤 1: 创建应用目录

1. 进入 1Panel 面板
2. 点击 **文件** → 进入根目录
3. 创建目录 `/opt/1panel/apps/docker/saibosc`
4. 上传或复制项目文件到该目录

### 步骤 2: 配置环境变量

1. 在文件管理器中，进入 `/opt/1panel/apps/docker/saibosc`
2. 复制 `.env.example` 为 `.env`
3. 编辑 `.env` 文件，修改以下配置：

```bash
# 数据库密码
DB_PASSWORD=your_secure_password_here

# 站点 URL
SITE_URL=https://your-domain.com

# 数据库端口（可选，不暴露则留空）
DB_PORT=
```

### 步骤 3: 创建 Docker Compose

1. 进入 **容器** → **Compose** 页面
2. 点击 **创建 Compose**
3. 填写信息：
   - **名称**: `saibosc`
   - **描述**: 赛博生成官网
   - **路径**: `/opt/1panel/apps/docker/saibosc`
4. 确认 `docker-compose.yml` 文件已识别
5. 点击 **确认**

### 步骤 4: 启动应用

1. 在 Compose 列表中找到 `saibosc`
2. 点击 **启动** 按钮
3. 等待服务启动完成

### 步骤 5: 初始化数据库

1. 进入 **容器** → **容器** 页面
2. 找到 `saibosc-app` 容器
3. 点击 **终端** 图标
4. 在终端中执行：

```bash
# 运行数据库迁移
pnpm drizzle-kit push:pg
```

### 步骤 6: 验证部署

1. 在 Compose 列表中查看服务状态
2. 点击 **日志** 查看运行日志
3. 在浏览器中访问 `http://服务器IP:端口`

---

## 方式二：手动创建容器

如果需要更细粒度的控制，可以手动创建容器。

### 步骤 1: 创建网络

1. 进入 **容器** → **网络** 页面
2. 点击 **创建网络**
3. 填写信息：
   - **名称**: `saibosc-network`
   - **驱动**: `bridge`
4. 点击 **确认**

### 步骤 2: 创建数据库卷

1. 进入 **容器** → **卷** 页面
2. 点击 **创建卷**
3. 填写信息：
   - **名称**: `saibosc-postgres-data`
   - **驱动**: `local`
4. 点击 **确认**

### 步骤 3: 创建数据库容器

1. 进入 **容器** → **容器** 页面
2. 点击 **创建容器**
3. 填写信息：
   - **名称**: `saibosc-db`
   - **镜像**: `postgres:16-alpine`
   - **网络**: 选择 `saibosc-network`
4. 在 **环境变量** 中添加：
   ```bash
   POSTGRES_DB=website_sbsc
   POSTGRES_USER=saibosc_user
   POSTGRES_PASSWORD=your_secure_password
   ```
5. 在 **卷** 中添加：
   ```bash
   saibosc-postgres-data:/var/lib/postgresql/data
   ```
6. 点击 **确认**

### 步骤 4: 构建应用镜像

1. 进入 **容器** → **镜像** 页面
2. 点击 **构建镜像**
3. 填写信息：
   - **名称**: `saibosc-app`
   - **标签**: `latest`
   - **构建路径**: `/opt/1panel/apps/docker/saibosc`
   - **Dockerfile**: 使用默认 `Dockerfile`
4. 点击 **确认**
5. 等待镜像构建完成

### 步骤 5: 创建应用容器

1. 点击 **创建容器**
2. 填写信息：
   - **名称**: `saibosc-app`
   - **镜像**: `saibosc-app:latest`
   - **网络**: 选择 `saibosc-network`
3. 在 **端口映射** 中添加：
   ```bash
   5000:5000
   ```
4. 在 **环境变量** 中添加：
   ```bash
   NODE_ENV=production
   PORT=5000
   PG_HOST=saibosc-db
   PG_PORT=5432
   PG_DATABASE=website_sbsc
   PG_USER=saibosc_user
   PG_PASSWORD=your_secure_password
   PG_SSL=false
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```
5. 在 **卷** 中添加：
   ```bash
   /opt/1panel/apps/docker/saibosc/logs:/app/logs
   /opt/1panel/apps/docker/saibosc/database.config.json:/app/database.config.json:ro
   ```
6. 在 **健康检查** 中配置：
   ```bash
   测试命令: wget --no-verbose --tries=1 --spider http://localhost:5000/api/health
   间隔: 30秒
   超时: 10秒
   重试次数: 3
   ```
7. 点击 **确认**

### 步骤 6: 创建 Nginx 容器

1. 点击 **创建容器**
2. 填写信息：
   - **名称**: `saibosc-nginx`
   - **镜像**: `nginx:alpine`
   - **网络**: 选择 `saibosc-network`
3. 在 **端口映射** 中添加：
   ```bash
   80:80
   443:443
   ```
4. 在 **卷** 中添加：
   ```bash
   /opt/1panel/apps/docker/saibosc/docker/nginx/nginx.conf:/etc/nginx/nginx.conf:ro
   /opt/1panel/apps/docker/saibosc/docker/nginx/conf.d:/etc/nginx/conf.d:ro
   /opt/1panel/apps/docker/saibosc/docker/nginx/ssl:/etc/nginx/ssl:ro
   /opt/1panel/apps/docker/saibosc/logs/nginx:/var/log/nginx
   ```
5. 点击 **确认**

### 步骤 7: 启动容器

1. 在容器列表中，按顺序启动：
   - `saibosc-db`
   - `saibosc-app`（等待数据库启动完成）
   - `saibosc-nginx`
2. 等待所有容器状态变为 **运行中**

---

## 配置网站和域名

### 步骤 1: 创建网站

1. 进入 **网站** 页面
2. 点击 **创建网站**
3. 选择 **反向代理**
4. 填写信息：
   - **域名**: `your-domain.com`
   - **代理地址**: `http://saibosc-app:5000`
   - **备注**: 赛博生成官网
5. 点击 **确认**

### 步骤 2: 配置反向代理规则

1. 在网站列表中，点击刚创建的网站
2. 进入 **反向代理** 标签
3. 点击 **编辑** 修改代理配置：

```nginx
location / {
    proxy_pass http://saibosc-app:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # WebSocket 支持
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}

location /api/ {
    proxy_pass http://saibosc-app:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

### 步骤 3: 配置域名解析

在你的域名注册商处添加 DNS 记录：

```
A    your-domain.com    -> 你的服务器IP
A    www               -> 你的服务器IP
```

---

## 配置 SSL 证书

1Panel 支持自动申请 Let's Encrypt 证书。

### 步骤 1: 申请证书

1. 进入 **网站** 页面
2. 点击你的网站
3. 进入 **SSL** 标签
4. 点击 **申请证书**
5. 选择 Let's Encrypt
6. 填写信息：
   - **域名**: `your-domain.com, www.your-domain.com`
   - **邮箱**: `your-email@example.com`
   - **验证方式**: HTTP 验证（推荐）
7. 点击 **申请**

### 步骤 2: 启用 HTTPS

1. 证书申请成功后
2. 点击 **开启 HTTPS**
3. 选择证书
4. 点击 **确认**

### 步骤 3: 强制 HTTPS（可选）

1. 在网站设置中
2. 找到 **HTTPS 设置**
3. 开启 **强制 HTTPS**

### 自动续期

1Panel 会自动续期 Let's Encrypt 证书，无需手动操作。

---

## 应用管理

### 查看日志

1. 进入 **容器** → **容器** 页面
2. 找到对应的容器（`saibosc-app`、`saibosc-db`、`saibosc-nginx`）
3. 点击 **日志** 图标
4. 查看实时日志

### 重启服务

1. 进入 **容器** → **Compose** 页面
2. 找到 `saibosc` Compose
3. 点击 **重启** 按钮

### 更新应用

1. 进入 **文件** → 找到项目目录
2. 上传新版本文件或使用 Git 拉取最新代码
3. 进入 **容器** → **Compose** 页面
4. 找到 `saibosc` Compose
5. 点击 **重新构建**
6. 构建完成后点击 **重启**

### 备份数据

1. 进入 **数据库** → **PostgreSQL** 页面（如果安装了）
2. 找到数据库
3. 点击 **备份**

或手动备份：

```bash
# 在容器终端中执行
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql
```

---

## 故障排查

### 容器无法启动

1. 检查容器日志
2. 确认端口没有被占用
3. 检查环境变量配置
4. 确认镜像是否构建成功

### 数据库连接失败

1. 确认数据库容器正在运行
2. 检查环境变量中的数据库配置
3. 确认网络配置正确（容器在同一网络中）
4. 测试数据库连接

### 无法访问网站

1. 检查域名解析是否生效
2. 确认 1Panel 防火墙规则
3. 检查服务器安全组规则
4. 查看容器日志

### SSL 证书申请失败

1. 确认域名解析已生效
2. 确认防火墙开放 80 和 443 端口
3. 检查 1Panel 的 HTTP 验证配置
4. 查看申请日志

### 性能问题

1. 检查服务器资源使用情况
2. 查看容器资源占用
3. 考虑增加服务器配置
4. 优化 Nginx 配置

---

## 推荐的 1Panel 设置

### 防火墙配置

确保以下端口已开放：

- `80` - HTTP
- `443` - HTTPS
- `22` - SSH（仅内网访问）
- `1Panel 端口` - 面板访问（建议修改默认端口）

### 资源限制

在容器配置中设置合理的资源限制：

- **Next.js 应用**: 1GB 内存，1.5 CPU
- **PostgreSQL**: 512MB 内存，1 CPU
- **Nginx**: 128MB 内存，0.5 CPU

### 日志配置

- 限制日志大小：`--log-opt max-size=10m`
- 限制日志数量：`--log-opt max-file=3`

---

## 快速命令参考

在 1Panel 的终端中，可以使用以下命令：

```bash
# 查看 Compose 状态
cd /opt/1panel/apps/docker/saibosc
docker compose ps

# 查看日志
docker compose logs -f

# 重启服务
docker compose restart

# 停止服务
docker compose stop

# 启动服务
docker compose start

# 重新构建
docker compose build --no-cache

# 进入应用容器
docker compose exec app sh

# 备份数据库
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup.sql

# 恢复数据库
docker compose exec -T db psql -U saibosc_user website_sbsc < backup.sql
```

---

## 进阶配置

### 使用外部数据库

如果使用 1Panel 安装的 PostgreSQL：

1. 进入 **数据库** → **PostgreSQL**
2. 创建数据库 `website_sbsc`
3. 修改环境变量，使用外部数据库连接信息
4. 不需要创建数据库容器

### 使用 Redis 缓存（可选）

1. 在 1Panel 商店安装 Redis
2. 修改应用代码以使用 Redis
3. 添加环境变量配置 Redis 连接

### 监控和告警

1. 安装 1Panel 的监控插件
2. 配置容器资源监控
3. 设置告警规则

---

## 相关文档

- [1Panel 官方文档](https://1panel.cn/docs/)
- [Docker 部署指南](./docker-deployment-guide.md)
- [数据库配置指南](./database-config-guide.md)

---

## 技术支持

如遇到问题，可以：

1. 查看 1Panel 官方文档
2. 查看项目日志
3. 提交 Issue 到项目仓库
4. 联系 1Panel 社区
