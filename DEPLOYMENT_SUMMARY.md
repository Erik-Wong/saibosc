# 赛博生成 - Docker 部署摘要

## 项目概述

**项目名称：** 赛博生成（SaiboSC）
**项目描述：** 人工智能重构全球大消费品牌推广新范式，提供标准化 SaaS 解决方案
**技术栈：** Next.js 16 + React 19 + TypeScript 5 + Tailwind CSS 4 + PostgreSQL + Docker

---

## 部署目标

在 1Panel 服务器上部署应用，使用 Docker + Docker Compose 管理服务。

**核心要求：**
- ✅ Docker 多阶段构建优化镜像大小
- ✅ Docker Compose 编排应用、数据库和 Nginx
- ✅ 数据库配置使用环境变量
- ✅ Next.js standalone 输出优化
- ✅ 使用非标准端口避免冲突（80/443 端口映射）

---

## 已创建的文件

### Docker 配置文件

| 文件 | 用途 | 状态 |
|------|------|------|
| `Dockerfile` | Docker 多阶段构建配置 | ✅ 已创建 |
| `docker-compose.yml` | 服务编排（标准端口） | ✅ 已创建 |
| `docker-compose-alt-ports.yml` | 服务编排（备用端口 8080/8443） | ✅ 已创建 |
| `.dockerignore` | Docker 构建忽略规则 | ✅ 已创建 |
| `.env.example` | 环境变量示例 | ✅ 已创建 |

### Nginx 配置文件

| 文件 | 用途 | 状态 |
|------|------|------|
| `docker/nginx/nginx.conf` | Nginx 主配置 | ✅ 已创建 |
| `docker/nginx/conf.d/saibosc.conf` | 虚拟主机配置 | ✅ 已创建 |

### 数据库初始化文件

| 文件 | 用途 | 状态 |
|------|------|------|
| `docker/postgres/init/init.sql` | 数据库初始化脚本 | ✅ 已创建 |

### 部署脚本

| 文件 | 用途 | 状态 |
|------|------|------|
| `scripts/docker-deploy.sh` | Docker 部署脚本 | ✅ 已创建 |
| `scripts/clean-rebuild.sh` | 清理重建脚本 | ✅ 已创建 |
| `scripts/fix-database.sh` | **数据库一键修复脚本** | ✅ 已创建 |
| `scripts/diagnose-database.sh` | **数据库诊断脚本** | ✅ 已创建 |

### 文档文件

| 文件 | 用途 | 状态 |
|------|------|------|
| `docs/docker-deployment-guide.md` | Docker 部署指南 | ✅ 已创建 |
| `docs/1panel-deployment-guide.md` | 1Panel 部署指南 | ✅ 已创建 |
| `docs/1panel-quick-start.md` | 1Panel 快速开始 | ✅ 已创建 |
| `docs/docker-build-fix.md` | 构建错误修复文档 | ✅ 已创建 |
| `docs/dockerfile-syntax-fix.md` | Dockerfile 语法修复文档 | ✅ 已创建 |
| `docs/port-conflict-fix.md` | 端口冲突修复文档 | ✅ 已创建 |
| `docs/database-troubleshooting.md` | **数据库故障排查指南** | ✅ 已创建 |
| `docs/deployment-checklist.md` | **部署检查清单** | ✅ 已创建 |

### 修改的文件

| 文件 | 修改内容 | 状态 |
|------|----------|------|
| `package.json` | 修改 build 脚本为 `next build` | ✅ 已修改 |
| `next.config.ts` | 添加 `output: 'standalone'` | ✅ 已修改 |

---

## 部署步骤（在 1Panel 服务器上）

### 方式 1: 使用一键修复脚本（推荐）

```bash
# 1. 上传项目文件到服务器
# 2. 进入项目目录
cd saibosc

# 3. 执行一键修复脚本
bash scripts/fix-database.sh
```

该脚本会自动：
- 创建必要的目录
- 启动数据库
- 初始化数据库表
- 启动应用
- 验证连接

### 方式 2: 手动部署

```bash
# 1. 配置环境变量
cp .env.example .env
nano .env  # 修改密码等配置

# 2. 启动服务
docker compose up -d

# 3. 初始化数据库
docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql

# 4. 验证部署
docker compose ps
```

---

## 访问地址

| 服务 | URL |
|------|-----|
| 主站 | `http://your-server-ip` 或 `http://your-domain.com` |
| 管理平台 | `http://your-server-ip/admin` 或 `http://your-domain.com/admin` |
| 备用端口（如端口冲突） | `http://your-server-ip:8080` |

---

## 常见问题快速解决

### 问题 1: 数据库连接失败

**解决方案：**
```bash
# 运行诊断脚本
bash scripts/diagnose-database.sh

# 或运行一键修复
bash scripts/fix-database.sh
```

### 问题 2: 端口冲突

**解决方案：**
```bash
# 使用备用端口配置
docker compose -f docker-compose-alt-ports.yml up -d
```

### 问题 3: 容器无法启动

**解决方案：**
```bash
# 查看日志
docker compose logs -f

# 清理重建
bash scripts/clean-rebuild.sh
```

### 问题 4: 数据库表不存在

**解决方案：**
```bash
# 重新初始化数据库
docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql
```

---

## 关键配置

### 数据库配置（.env）

```bash
POSTGRES_DB=website_sbsc
POSTGRES_USER=saibosc_user
POSTGRES_PASSWORD=your_secure_password_here
PG_HOST=db
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_secure_password_here
```

### 应用配置（.env）

```bash
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### 端口映射

| 容器端口 | 宿主机端口 | 服务 |
|----------|------------|------|
| 3000 | 8080 | Next.js 应用 |
| 5432 | 5432 | PostgreSQL |
| 80 | 80 | Nginx HTTP |
| 443 | 443 | Nginx HTTPS |

---

## 维护命令

```bash
# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f

# 重启服务
docker compose restart

# 停止服务
docker compose stop

# 启动服务
docker compose start

# 完全删除
docker compose down

# 数据库备份
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup.sql

# 数据库恢复
cat backup.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

---

## 安全建议

1. **修改默认密码**：修改 `POSTGRES_PASSWORD`
2. **配置防火墙**：只开放 80、443 端口
3. **启用 SSL**：使用 Let's Encrypt 免费证书
4. **定期备份**：设置自动备份计划
5. **监控日志**：定期查看应用日志

---

## 文档索引

| 文档 | 用途 |
|------|------|
| `docs/deployment-checklist.md` | 📋 部署检查清单（首选） |
| `docs/database-troubleshooting.md` | 🔍 数据库故障排查指南 |
| `docs/docker-deployment-guide.md` | 🐳 Docker 部署详细指南 |
| `docs/1panel-deployment-guide.md` | 🎛️ 1Panel 部署指南 |
| `docs/port-conflict-fix.md` | 🔧 端口冲突修复 |

---

## 部署验证清单

部署完成后，请确认：

- [ ] 所有容器状态为 "Up"
- [ ] 数据库健康检查通过
- [ ] 可以访问网站首页
- [ ] 可以访问管理平台
- [ ] 数据库表已创建（consultations、website_sections、theme_settings）
- [ ] 日志中无严重错误
- [ ] 端口正确映射
- [ ] 环境变量已配置
- [ ] SSL 证书已配置（如需要）

---

## 技术支持

如果遇到问题：

1. 查看日志：`docker compose logs -f`
2. 运行诊断：`bash scripts/diagnose-database.sh`
3. 查阅文档：参考 `docs/` 目录下的相关文档
4. 检查配置：`.env` 和 `docker-compose.yml`

---

## 项目结构

```
saibosc/
├── Dockerfile                          # Docker 镜像构建文件
├── docker-compose.yml                  # 服务编排配置
├── .dockerignore                       # Docker 构建忽略文件
├── .env.example                        # 环境变量示例
├── next.config.ts                      # Next.js 配置
├── package.json                        # 项目依赖
├── src/                                # 源代码
├── public/                             # 静态资源
├── docker/                             # Docker 相关文件
│   ├── nginx/                          # Nginx 配置
│   └── postgres/                       # PostgreSQL 配置
├── scripts/                            # 部署脚本
│   ├── fix-database.sh                 # 数据库一键修复
│   ├── diagnose-database.sh            # 数据库诊断
│   ├── docker-deploy.sh                # Docker 部署
│   └── clean-rebuild.sh                # 清理重建
└── docs/                               # 文档
    ├── deployment-checklist.md         # 部署检查清单 ⭐
    ├── database-troubleshooting.md     # 数据库故障排查 ⭐
    └── ...                             # 其他文档
```

---

## 快速开始

```bash
# 1. 上传文件到服务器
scp -r . root@your-server-ip:/root/saibosc

# 2. SSH 登录服务器
ssh root@your-server-ip

# 3. 进入项目目录
cd saibosc

# 4. 配置环境变量
cp .env.example .env
nano .env  # 修改配置

# 5. 一键部署
bash scripts/fix-database.sh

# 6. 访问网站
# http://your-server-ip
```

---

**部署日期：** 2024-01-01
**版本：** 1.0.0
**状态：** ✅ 准备就绪，可以部署
