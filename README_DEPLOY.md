# 赛博生成 - Docker 部署指南

## 📋 项目概述

**项目名称：** 赛博生成（SaiboSC）
**技术栈：** Next.js 16 + React 19 + TypeScript 5 + Tailwind CSS 4 + PostgreSQL + Docker

---

## 🚀 快速开始

### 前提条件

- 已安装 Docker 和 Docker Compose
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

## 📁 文件结构

```
saibosc/
├── Dockerfile                          # Docker 镜像构建
├── docker-compose.yml                  # 服务编排（标准端口）
├── docker-compose-alt-ports.yml        # 服务编排（备用端口）
├── .dockerignore                       # 构建忽略规则
├── .env.example                        # 环境变量示例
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
│   ├── fix-database.sh                 # ⭐ 数据库一键修复
│   ├── diagnose-database.sh            # ⭐ 数据库诊断
│   ├── docker-deploy.sh                # 部署脚本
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
POSTGRES_DB=website_sbsc
POSTGRES_USER=saibosc_user
POSTGRES_PASSWORD=your_secure_password_here
PG_HOST=db
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_secure_password_here

# 应用配置
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

⚠️ **重要：** 部署前请务必修改默认密码！

### 端口映射

| 容器端口 | 宿主机端口 | 服务 |
|----------|------------|------|
| 3000 | 8080 | Next.js 应用 |
| 5432 | 5432 | PostgreSQL |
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

# 或运行端口冲突修复脚本
bash scripts/fix-port-conflict.sh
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

## 📖 详细文档

| 文档 | 用途 |
|------|------|
| `docs/deployment-checklist.md` | 详细部署步骤 |
| `docs/database-troubleshooting.md` | 数据库故障排查 |
| `docs/docker-deployment-guide.md` | Docker 部署详细指南 |
| `docs/1panel-deployment-guide.md` | 1Panel 部署指南 |
| `docs/1panel-quick-start.md` | 1Panel 快速开始 |
| `docs/port-conflict-fix.md` | 端口冲突修复 |

---

## ✅ 部署验证清单

部署完成后，请确认：

- [ ] 所有容器状态为 "Up"
- [ ] 数据库健康检查通过
- [ ] 可以访问网站首页
- [ ] 可以访问管理平台
- [ ] 数据库表已创建（consultations、website_sections、theme_settings）
- [ ] 日志中无严重错误
- [ ] 端口正确映射
- [ ] 环境变量已配置

---

## 🔐 安全建议

1. **修改默认密码**
   - 修改 `POSTGRES_PASSWORD` 为强密码

2. **配置防火墙**
   ```bash
   # 只开放必要端口
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw allow 22/tcp
   ufw enable
   ```

3. **启用 SSL**
   - 使用 Let's Encrypt 免费证书
   - 配置 Nginx SSL

4. **定期备份**
   ```bash
   # 创建定时备份脚本
   # 添加到 crontab
   0 2 * * * cd /root/saibosc && docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +\%Y\%m\%d).sql
   ```

5. **监控日志**
   - 定期查看应用日志
   - 设置告警通知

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

3. **查阅文档**
   - `docs/database-troubleshooting.md` - 数据库故障排查
   - `docs/deployment-checklist.md` - 部署检查清单

4. **检查配置**
   - `.env` 和 `docker-compose.yml`

---

## 🎯 核心脚本说明

| 脚本 | 用途 | 使用场景 |
|------|------|----------|
| `fix-database.sh` | 一键修复数据库 | 数据库连接问题、初始化失败 |
| `diagnose-database.sh` | 诊断数据库问题 | 无法确定问题原因时 |
| `docker-deploy.sh` | Docker 部署 | 首次部署或重新部署 |
| `clean-rebuild.sh` | 清理重建 | 需要完全重建时 |
| `fix-port-conflict.sh` | 修复端口冲突 | 端口被占用时 |
| `init-database.sh` | 初始化数据库 | 需要手动初始化数据库 |

---

## 📦 更新应用

```bash
# 拉取最新代码
git pull  # 如果使用 Git

# 重新构建
docker compose build

# 重启服务
docker compose up -d

# 或使用部署脚本
bash scripts/docker-deploy.sh
```

---

## 🗄️ 数据库表结构

### consultations（咨询记录）
- id: 主键
- name: 姓名
- email: 邮箱
- company: 公司
- message: 消息
- status: 状态
- created_at: 创建时间
- updated_at: 更新时间

### website_sections（网站内容板块）
- id: 主键
- section_type: 板块类型
- title: 标题
- content: 内容
- display_order: 显示顺序
- is_active: 是否激活
- created_at: 创建时间
- updated_at: 更新时间

### theme_settings（主题设置）
- id: 主键
- setting_key: 设置键
- setting_value: 设置值
- setting_type: 设置类型
- created_at: 创建时间
- updated_at: 更新时间

---

**部署日期：** 2024-01-01
**版本：** 1.0.0
**状态：** ✅ 准备就绪，可以部署
