# 赛博生成 - Docker 部署指南

## 📋 项目概述

**项目名称：** 赛博生成（SaiboSC）
**技术栈：** Next.js 16 + React 19 + TypeScript 5 + Tailwind CSS 4 + PostgreSQL + Docker

---

## 🚀 快速开始

### 前提条件

- 已安装 Docker 和 Docker Compose
- 服务器端口 80、443、5432 可用
- 有服务器的 SSH 访问权限

### 第一次部署？（7 分钟）

如果你是第一次部署，请阅读：**[第一次部署指南](FIRST_TIME_DEPLOY.md)**

### 快速部署（5 分钟）

```bash
# 1. 准备部署包
bash scripts/prepare-deploy.sh

# 2. 上传到服务器
scp saibosc-deploy-*.tar.gz root@your-server-ip:/root/

# 3. SSH 登录服务器
ssh root@your-server-ip

# 4. 解压并配置
cd /root
tar -xzf saibosc-deploy-*.tar.gz
mv saibosc-deploy-* saibosc
cd saibosc
cp .env.example .env
nano .env  # 修改 DB_PASSWORD 和 SITE_URL

# 5. 验证配置
bash scripts/verify-deploy-config.sh

# 6. 一键部署
bash scripts/fix-database.sh
```

部署完成后，访问：
- 主站：`http://your-server-ip` 或 `http://your-domain.com`
- 管理平台：`http://your-server-ip/admin` 或 `http://your-domain.com/admin`

---

## 📁 文件结构

```
saibosc/
├── Dockerfile                          # Docker 镜像构建
├── docker-compose.yml                  # 服务编排（标准端口）
├── docker-compose-alt-ports.yml        # 服务编排（备用端口）
├── .dockerignore                       # 构建忽略规则
├── .env.example                        # 环境变量模板
├── database.config.json                # 数据库配置
├── src/                                # 源代码
├── public/                             # 静态资源
├── docker/                             # Docker 配置
│   ├── nginx/
│   │   ├── nginx.conf
│   │   └── conf.d/saibosc.conf
│   └── postgres/
│       └── init/
│           └── init.sql
├── scripts/                            # 部署脚本
│   ├── prepare-deploy.sh               # ⭐ 部署准备脚本
│   ├── verify-deploy-config.sh         # ⭐ 配置验证脚本
│   ├── fix-database.sh                 # ⭐ 数据库一键修复
│   ├── diagnose-database.sh            # ⭐ 数据库诊断
│   ├── docker-deploy.sh                # Docker 部署
│   ├── clean-rebuild.sh                # 清理重建
│   ├── fix-port-conflict.sh            # 端口冲突修复
│   └── init-database.sh                # 数据库初始化
└── docs/                               # 文档
    ├── deployment-checklist.md         # 部署检查清单
    ├── database-troubleshooting.md     # 数据库故障排查
    ├── docker-deployment-guide.md      # Docker 部署指南
    ├── 1panel-deployment-guide.md      # 1Panel 部署指南
    ├── 1panel-quick-start.md           # 1Panel 快速开始
    └── port-conflict-fix.md            # 端口冲突修复
```

---

## 🔧 核心配置

### 环境变量（.env）

```bash
# 数据库配置
DB_PASSWORD=your_secure_password_here  # 必须修改

# 站点配置
SITE_URL=https://your-domain.com       # 必须修改

# 数据库端口映射（可选，生产环境建议不暴露）
DB_PORT=  # 留空不暴露
```

⚠️ **重要：** 部署前请务必修改默认密码！

### 端口映射

| 容器端口 | 宿主机端口 | 服务 |
|----------|------------|------|
| 5000 | 不暴露 | Next.js 应用（通过 Nginx 访问） |
| 5432 | 可选（默认不暴露） | PostgreSQL |
| 80 | 80 | Nginx HTTP |
| 443 | 443 | Nginx HTTPS |

---

## 🛠️ 常用命令

### 服务管理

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
```

### 数据库操作

```bash
# 进入数据库
docker compose exec -T db psql -U saibosc_user -d website_sbsc

# 查看数据库表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"

# 数据库备份
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup.sql

# 数据库恢复
cat backup.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

### 部署脚本

```bash
# 准备部署包（在本地）
bash scripts/prepare-deploy.sh

# 验证配置（在服务器上）
bash scripts/verify-deploy-config.sh

# 一键修复数据库（推荐）
bash scripts/fix-database.sh

# 诊断数据库问题
bash scripts/diagnose-database.sh

# 清理重建
bash scripts/clean-rebuild.sh

# 修复端口冲突
bash scripts/fix-port-conflict.sh
```

---

## 🔍 故障排查

### 问题 1: 文件不存在

**症状：**
```
[✗] Dockerfile 不存在
[✗] docker-compose.yml 不存在
...
```

**解决方案：**

1. **检查当前目录**
   ```bash
   pwd
   ls -la
   ```

2. **进入项目根目录**
   ```bash
   find . -name "docker-compose.yml" -type f
   cd /path/to/containing/docker-compose.yml
   ```

3. **参考故障排查文档**
   - [TROUBLESHOOTING_FILES_NOT_FOUND.md](TROUBLESHOOTING_FILES_NOT_FOUND.md)

### 问题 2: 数据库连接失败

**解决方案：**

```bash
# 运行诊断脚本
bash scripts/diagnose-database.sh

# 或运行一键修复
bash scripts/fix-database.sh
```

### 问题 3: 端口冲突

**解决方案：**

```bash
# 使用备用端口配置
docker compose -f docker-compose-alt-ports.yml up -d

# 或运行端口冲突修复脚本
bash scripts/fix-port-conflict.sh
```

### 问题 4: 容器无法启动

**解决方案：**

```bash
# 查看日志
docker compose logs -f

# 清理重建
bash scripts/clean-rebuild.sh
```

---

## 📖 详细文档

### 部署指南

| 文档 | 用途 | 难度 |
|------|------|------|
| **[FIRST_TIME_DEPLOY.md](FIRST_TIME_DEPLOY.md)** | 第一次部署（推荐新手） | ⭐ 简单 |
| **[QUICK_DEPLOY.md](QUICK_DEPLOY.md)** | 快速部署（命令行） | ⭐⭐ 中等 |
| **[docs/1panel-quick-start.md](docs/1panel-quick-start.md)** | 1Panel 部署 | ⭐⭐ 中等 |
| **[docs/deployment-checklist.md](docs/deployment-checklist.md)** | 部署检查清单 | ⭐⭐ 中等 |
| **[docs/docker-deployment-guide.md](docs/docker-deployment-guide.md)** | Docker 部署详细指南 | ⭐⭐⭐ 高级 |
| **[docs/1panel-deployment-guide.md](docs/1panel-deployment-guide.md)** | 1Panel 部署详细指南 | ⭐⭐⭐ 高级 |

### 故障排查

| 文档 | 用途 |
|------|------|
| **[TROUBLESHOOTING_FILES_NOT_FOUND.md](TROUBLESHOOTING_FILES_NOT_FOUND.md)** | 文件缺失问题解决 |
| **[docs/database-troubleshooting.md](docs/database-troubleshooting.md)** | 数据库故障排查 |
| **[docs/port-conflict-fix.md](docs/port-conflict-fix.md)** | 端口冲突修复 |
| **[DEPLOYMENT_READY_REPORT.md](DEPLOYMENT_READY_REPORT.md)** | 部署就绪检查报告 |
| **[PRE_DEPLOY_CHECKLIST.md](PRE_DEPLOY_CHECKLIST.md)** | 部署前检查清单 |

### 其他文档

| 文档 | 用途 |
|------|------|
| **[FILE_MANIFEST.md](FILE_MANIFEST.md)** | 文件清单 |
| **[CLEANUP_SUMMARY.md](CLEANUP_SUMMARY.md)** | 清理总结 |
| **[README_FINAL.md](README_FINAL.md)** | 最终清理总结 |

---

## 📊 部署统计

| 项目 | 数量 |
|------|------|
| Docker 配置 | 5 个 |
| Nginx 配置 | 2 个 |
| 数据库初始化 | 1 个 |
| 部署脚本 | 8 个 |
| 文档文件 | 14 个 |
| **总计** | **30 个** |

---

## ✅ 部署验证清单

部署完成后，请确认：

- [ ] 所有容器状态为 "Up" 或 "Up (healthy)"
- [ ] 数据库健康检查通过
- [ ] 可以访问网站首页
- [ ] 可以访问管理平台
- [ ] 数据库表已创建（consultations、website_sections、theme_settings）
- [ ] 日志中无严重错误
- [ ] 端口正确映射
- [ ] 环境变量已配置（DB_PASSWORD、SITE_URL 已修改）

---

## 🔐 安全建议

1. **修改默认密码**
   - 修改 `DB_PASSWORD` 为强密码（至少 16 位）

2. **配置防火墙**
   ```bash
   ufw allow 22    # SSH
   ufw allow 80    # HTTP
   ufw allow 443   # HTTPS
   ufw enable
   ```

3. **不暴露数据库端口**
   - 设置 `DB_PORT=""` （留空）

4. **启用 SSL**
   - 使用 Let's Encrypt 免费证书
   - 参考 [docs/1panel-quick-start.md](docs/1panel-quick-start.md)

5. **定期备份**
   ```bash
   # 自动备份脚本
   docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql

   # 删除 7 天前的备份
   find . -name "backup_*.sql" -mtime +7 -delete
   ```

---

## 📞 获取帮助

如果遇到问题：

1. **查看日志**
   ```bash
   docker compose logs -f
   ```

2. **运行诊断**
   ```bash
   bash scripts/diagnose-database.sh
   ```

3. **验证配置**
   ```bash
   bash scripts/verify-deploy-config.sh
   ```

4. **查阅文档**
   - [TROUBLESHOOTING_FILES_NOT_FOUND.md](TROUBLESHOOTING_FILES_NOT_FOUND.md) - 文件缺失
   - [docs/database-troubleshooting.md](docs/database-troubleshooting.md) - 数据库问题
   - [FIRST_TIME_DEPLOY.md](FIRST_TIME_DEPLOY.md) - 第一次部署

5. **检查配置**
   - `.env` 和 `docker-compose.yml`

---

## 🎯 使用场景

### 场景 1: 第一次部署

**所需文件：**
- 所有 Docker 配置文件
- 所有 Nginx 配置文件
- 数据库初始化脚本
- `scripts/prepare-deploy.sh`
- `scripts/verify-deploy-config.sh`
- `scripts/fix-database.sh`

**参考文档：**
- [FIRST_TIME_DEPLOY.md](FIRST_TIME_DEPLOY.md) - 推荐新手

### 场景 2: 数据库连接问题

**所需文件：**
- `scripts/diagnose-database.sh`
- `scripts/fix-database.sh`

**参考文档：**
- [docs/database-troubleshooting.md](docs/database-troubleshooting.md)

### 场景 3: 端口冲突

**所需文件：**
- `docker-compose-alt-ports.yml`
- `scripts/fix-port-conflict.sh`

**参考文档：**
- [docs/port-conflict-fix.md](docs/port-conflict-fix.md)

### 场景 4: 完全重建

**所需文件：**
- `scripts/clean-rebuild.sh`
- `scripts/docker-deploy.sh`

**参考文档：**
- [docs/docker-deployment-guide.md](docs/docker-deployment-guide.md)

---

## 📦 项目结构详细说明

### Docker 配置文件（5 个）

| 文件 | 用途 |
|------|------|
| `Dockerfile` | Docker 多阶段构建配置 |
| `docker-compose.yml` | 服务编排（标准端口 80/443） |
| `docker-compose-alt-ports.yml` | 服务编排（备用端口 8080/8443） |
| `.dockerignore` | 构建忽略规则 |
| `.env.example` | 环境变量模板 |

### 部署脚本（8 个）

| 文件 | 优先级 | 用途 |
|------|--------|------|
| `scripts/prepare-deploy.sh` | ⭐⭐⭐ | 部署准备，创建部署包 |
| `scripts/verify-deploy-config.sh` | ⭐⭐⭐ | 配置验证，自动查找项目根目录 |
| `scripts/fix-database.sh` | ⭐⭐⭐ | 数据库一键修复 |
| `scripts/diagnose-database.sh` | ⭐⭐⭐ | 数据库诊断工具 |
| `scripts/docker-deploy.sh` | ⭐⭐ | Docker 部署脚本 |
| `scripts/clean-rebuild.sh` | ⭐⭐ | 清理重建 |
| `scripts/fix-port-conflict.sh` | ⭐ | 端口冲突修复 |
| `scripts/init-database.sh` | ⭐ | 数据库初始化 |

### 核心文档（7 个）

| 文档 | 优先级 | 用途 |
|------|--------|------|
| `FIRST_TIME_DEPLOY.md` | ⭐⭐⭐ | 第一次部署指南（推荐新手） |
| `QUICK_DEPLOY.md` | ⭐⭐⭐ | 快速部署指南 |
| `TROUBLESHOOTING_FILES_NOT_FOUND.md` | ⭐⭐⭐ | 文件缺失问题解决 |
| `docs/deployment-checklist.md` | ⭐⭐⭐ | 部署检查清单 |
| `docs/database-troubleshooting.md` | ⭐⭐⭐ | 数据库故障排查 |
| `docs/1panel-quick-start.md` | ⭐⭐ | 1Panel 快速开始 |
| `docs/1panel-deployment-guide.md` | ⭐⭐ | 1Panel 部署指南 |

---

## 🔗 相关链接

- **第一次部署：** [FIRST_TIME_DEPLOY.md](FIRST_TIME_DEPLOY.md)
- **快速部署：** [QUICK_DEPLOY.md](QUICK_DEPLOY.md)
- **文件清单：** [FILE_MANIFEST.md](FILE_MANIFEST.md)
- **部署检查清单：** [docs/deployment-checklist.md](docs/deployment-checklist.md)
- **数据库故障排查：** [docs/database-troubleshooting.md](docs/database-troubleshooting.md)
- **1Panel 快速开始：** [docs/1panel-quick-start.md](docs/1panel-quick-start.md)

---

## ✨ 主要改进

1. ✅ 智能配置验证脚本（自动查找项目根目录）
2. ✅ 部署准备脚本（自动创建部署包）
3. ✅ 第一次部署指南（7 分钟完成部署）
4. ✅ 文件缺失问题排查文档
5. ✅ 更新 1Panel 快速部署指南
6. ✅ 修复数据库配置和初始化脚本不一致问题
7. ✅ 精简文件结构，删除冗余文件

---

**部署日期：** 2024-01-01
**版本：** 2.0.0
**状态：** ✅ 准备就绪，可以部署
