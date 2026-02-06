# 赛博生成 - 部署指南

## 🚀 快速开始

### 前提条件

- 已安装 Docker 和 Docker Compose
- 已安装 1Panel（可选，用于管理）
- 服务器端口 80、443、5432 可用

### 一键部署

```bash
# 1. 上传项目文件到服务器
scp -r . root@your-server-ip:/root/saibosc

# 2. SSH 登录服务器
ssh root@your-server-ip

# 3. 进入项目目录
cd saibosc

# 4. 配置环境变量
cp .env.example .env
nano .env  # 修改数据库密码等配置

# 5. 一键修复并部署
bash scripts/fix-database.sh
```

部署完成后，访问：
- 主站：`http://your-server-ip`
- 管理平台：`http://your-server-ip/admin`

---

## 📚 文档

### 核心文档（必读）

1. **[部署检查清单](docs/deployment-checklist.md)** ⭐
   - 完整的部署步骤
   - 验证清单
   - 维护命令

2. **[数据库故障排查](docs/database-troubleshooting.md)** 🔍
   - 常见问题及解决方案
   - 诊断工具使用
   - 备份和恢复

3. **[部署摘要](DEPLOYMENT_SUMMARY.md)** 📋
   - 项目概述
   - 已创建文件清单
   - 快速参考

### 详细文档

- [Docker 部署指南](docs/docker-deployment-guide.md)
- [1Panel 部署指南](docs/1panel-deployment-guide.md)
- [1Panel 快速开始](docs/1panel-quick-start.md)

---

## 🛠️ 常用命令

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

---

## 🔧 故障排查

### 数据库连接问题

```bash
# 运行诊断脚本
bash scripts/diagnose-database.sh

# 或运行一键修复
bash scripts/fix-database.sh
```

### 端口冲突

```bash
# 使用备用端口配置
docker compose -f docker-compose-alt-ports.yml up -d
```

### 容器无法启动

```bash
# 查看日志
docker compose logs -f

# 清理重建
bash scripts/clean-rebuild.sh
```

---

## 📦 项目结构

```
saibosc/
├── Dockerfile                          # Docker 镜像构建
├── docker-compose.yml                  # 服务编排
├── .env.example                        # 环境变量示例
├── src/                                # 源代码
├── docker/                             # Docker 配置
│   ├── nginx/                          # Nginx 配置
│   └── postgres/                       # PostgreSQL 配置
├── scripts/                            # 部署脚本
│   ├── fix-database.sh                 # 数据库一键修复 ⭐
│   └── diagnose-database.sh            # 数据库诊断 ⭐
└── docs/                               # 文档
    ├── deployment-checklist.md         # 部署检查清单 ⭐
    └── database-troubleshooting.md     # 数据库故障排查 ⭐
```

---

## 📝 配置说明

### 环境变量（.env）

```bash
# 数据库配置
POSTGRES_DB=website_sbsc
POSTGRES_USER=saibosc_user
POSTGRES_PASSWORD=your_secure_password_here

# 应用配置
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

⚠️ **重要：** 部署前请务必修改默认密码！

---

## 🔐 安全建议

1. 修改默认数据库密码
2. 配置防火墙，只开放必要端口
3. 启用 SSL 证书
4. 定期备份数据库
5. 监控应用日志

---

## 📞 获取帮助

如果遇到问题：

1. 查看日志：`docker compose logs -f`
2. 运行诊断：`bash scripts/diagnose-database.sh`
3. 查阅文档：参考 `docs/` 目录
4. 检查配置：`.env` 和 `docker-compose.yml`

---

## ✨ 功能特性

- 🎨 现代化的 UI 设计（shadcn/ui）
- 🌐 响应式布局，支持多终端
- 🗄️ PostgreSQL 数据库支持
- 📝 咨询表单功能
- ⚙️ 内容动态管理
- 🎨 主题切换功能
- 🚀 Next.js 16 + React 19
- 🐳 Docker 容器化部署

---

## 📄 许可证

Copyright © 2024 赛博生成

---

**部署日期：** 2024-01-01
**版本：** 1.0.0
