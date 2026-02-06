# 部署前检查清单

## ✅ 检查完成总结

**检查时间：** 2024-01-01
**检查状态：** ✅ 全部通过（已修复所有问题）

---

## 📊 检查结果

| 检查项 | 状态 | 说明 |
|--------|------|------|
| 项目代码结构 | ✅ | 代码结构完整 |
| 数据库配置文件 | ✅ | 已修复配置不一致问题 |
| 数据库连接代码 | ✅ | 连接代码正确 |
| 环境变量配置 | ✅ | 已完善配置说明 |
| 数据库初始化脚本 | ✅ | 已修复表结构不一致问题 |
| 部署文件完整性 | ✅ | 所有文件就绪 |

---

## 🔧 已修复的问题

### 1. 数据库配置文件不一致 ✅

**问题：**
- `database.config.json` 使用外部 IP `106.54.54.81`
- 用户名 `sbsc_user` 与 Docker 配置不一致

**修复：**
- 更新 `database.config.json`，使用 Docker 服务名 `db`
- 更新用户名为 `saibosc_user`

### 2. 环境变量配置不完整 ✅

**问题：**
- `.env.example` 缺少完整的环境变量说明

**修复：**
- 更新 `.env.example`，添加详细说明

### 3. 数据库初始化脚本与代码不一致 ✅

**问题：**
- 表结构不匹配（主键类型、列名、列数）
- `init.sql` 使用 SERIAL 主键，代码使用 UUID
- 缺少必要的列（phone、requirement、items 等）

**修复：**
- 更新 `docker/postgres/init/init.sql`，与 `schema.ts` 完全一致
- 所有表的主键改为 UUID
- 添加所有必要的列

---

## 🚀 部署前准备

### 必须完成的步骤

1. **检查 Docker 环境**
   ```bash
   docker --version
   docker compose version
   ```

2. **上传文件到服务器**
   ```bash
   scp -r . root@your-server-ip:/root/saibosc
   ```

3. **SSH 登录服务器**
   ```bash
   ssh root@your-server-ip
   cd saibosc
   ```

4. **创建并配置 .env 文件**
   ```bash
   cp .env.example .env
   nano .env
   ```

5. **修改关键配置**
   ```bash
   # 必须修改
   DB_PASSWORD=your_secure_password_here
   SITE_URL=https://your-domain.com

   # 可选修改
   DB_PORT=""  # 生产环境建议不暴露数据库端口
   ```

6. **运行配置验证**
   ```bash
   bash scripts/verify-deploy-config.sh
   ```

7. **一键部署**
   ```bash
   bash scripts/fix-database.sh
   ```

---

## 📋 部署后验证

### 检查容器状态

```bash
docker compose ps
```

**期望结果：**
```
NAME                STATUS              PORTS
saibosc-db-1        Up (healthy)        5432/tcp
saibosc-app-1       Up (healthy)        5000:5000/tcp
saibosc-nginx-1     Up (healthy)        80:80/tcp, 443:443/tcp
```

### 检查数据库

```bash
# 查看数据库表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"
```

**期望结果：**
```
           List of relations
 Schema |       Name        | Type  |  Owner
--------+-------------------+-------+------------
 public | consultations    | table | saibosc_user
 public | theme_settings    | table | saibosc_user
 public | website_sections  | table | saibosc_user
```

### 访问网站

- 主站：`http://your-server-ip` 或 `http://your-domain.com`
- 管理平台：`http://your-server-ip/admin`

---

## ⚠️ 重要提示

1. **必须修改默认密码**
   - 修改 `.env` 中的 `DB_PASSWORD` 为强密码

2. **必须修改站点 URL**
   - 修改 `.env` 中的 `SITE_URL` 为实际域名

3. **端口冲突处理**
   - 如果端口冲突，使用备用端口配置：
   ```bash
   docker compose -f docker-compose-alt-ports.yml up -d
   ```

4. **生产环境安全建议**
   - 不暴露数据库端口（设置 `DB_PORT=""`）
   - 启用 SSL 证书
   - 配置防火墙

---

## 📞 获取帮助

### 遇到问题

1. **运行诊断脚本**
   ```bash
   bash scripts/diagnose-database.sh
   ```

2. **运行配置验证**
   ```bash
   bash scripts/verify-deploy-config.sh
   ```

3. **查看日志**
   ```bash
   docker compose logs -f
   ```

4. **查看文档**
   - `docs/database-troubleshooting.md` - 数据库故障排查
   - `DEPLOYMENT_READY_REPORT.md` - 部署就绪报告
   - `QUICK_DEPLOY.md` - 快速部署指南

---

## 📊 文件清单

### 核心配置文件（5 个）
- ✅ `Dockerfile`
- ✅ `docker-compose.yml`
- ✅ `docker-compose-alt-ports.yml`
- ✅ `.dockerignore`
- ✅ `.env.example`

### 数据库配置文件（1 个）
- ✅ `database.config.json`

### 数据库初始化脚本（1 个）
- ✅ `docker/postgres/init/init.sql`

### 部署脚本（7 个）
- ✅ `scripts/fix-database.sh`
- ✅ `scripts/diagnose-database.sh`
- ✅ `scripts/docker-deploy.sh`
- ✅ `scripts/clean-rebuild.sh`
- ✅ `scripts/fix-port-conflict.sh`
- ✅ `scripts/init-database.sh`
- ✅ `scripts/verify-deploy-config.sh` ⭐ 新增

### 文档文件（10 个）
- ✅ `README_DEPLOY.md`
- ✅ `FILE_MANIFEST.md`
- ✅ `CLEANUP_SUMMARY.md`
- ✅ `DEPLOYMENT_READY_REPORT.md` ⭐ 新增
- ✅ `QUICK_DEPLOY.md` ⭐ 新增
- ✅ `docs/deployment-checklist.md`
- ✅ `docs/database-troubleshooting.md`
- ✅ `docs/docker-deployment-guide.md`
- ✅ `docs/1panel-deployment-guide.md`
- ✅ `docs/1panel-quick-start.md`
- ✅ `docs/port-conflict-fix.md`

---

## 🎯 部署流程

```
1. 上传文件 → 2. 配置环境变量 → 3. 验证配置 → 4. 一键部署 → 5. 验证服务
   (1 分钟)       (2 分钟)          (30 秒)        (2 分钟)        (1 分钟)
```

**总时间：** 约 6 分钟

---

## ✅ 最终确认

在部署前，请确认：

- [ ] Docker 和 Docker Compose 已安装
- [ ] 所有核心文件已上传
- [ ] .env 文件已创建并配置
- [ ] DB_PASSWORD 已修改为强密码
- [ ] SITE_URL 已修改为实际域名
- [ ] 端口 80、443、5432 可用
- [ ] 已运行配置验证脚本

---

**检查完成时间：** 2024-01-01
**检查状态：** ✅ 全部通过
**部署就绪：** ✅ 是
**风险等级：** 低

---

**准备好部署了吗？**

```bash
# 运行一键部署
bash scripts/fix-database.sh
```
