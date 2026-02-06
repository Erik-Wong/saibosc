# 1Panel 快速部署指南

本指南帮助你在 10 分钟内通过 1Panel 部署赛博生成官网。

## 📋 前提条件

- ✅ 已安装 1Panel 面板（建议 v1.10.0+）
- ✅ 服务器已安装 Docker 和 Docker Compose
- ✅ 域名已解析到服务器
- ✅ 服务器端口 80、443 可用

---

## 🚀 快速部署（10 分钟）

### 方式 A: 使用 1Panel 文件管理器（推荐）

#### 步骤 1: 准备部署包

在本地创建部署包：

```bash
# 在项目根目录执行
tar -czf saibosc-deploy.tar.gz \
  Dockerfile \
  docker-compose*.yml \
  .dockerignore \
  .env.example \
  database.config.json \
  next.config.ts \
  package.json \
  pnpm-lock.yaml \
  tsconfig.json \
  tailwind.config.ts \
  postcss.config.mjs \
  src/ \
  public/ \
  docker/ \
  scripts/ \
  docs/
```

#### 步骤 2: 上传到 1Panel

1. 登录 1Panel 面板
2. 点击 **文件** → 进入 `/opt/1panel/apps/docker`
3. 创建目录 `saibosc`
4. 进入 `saibosc` 目录
5. 点击 **上传** → 选择 `saibosc-deploy.tar.gz`
6. 上传完成后，右键点击文件 → **解压**
7. 删除压缩包（可选）

#### 步骤 3: 配置环境变量

1. 在 1Panel 文件管理器中，找到 `.env.example` 文件
2. 右键点击 → **复制**
3. 重命名为 `.env`
4. 右键点击 `.env` → **编辑**
5. 修改以下配置：

```bash
# 必须修改
DB_PASSWORD=your_secure_password_here  # 改为强密码（至少 16 位）
SITE_URL=https://your-domain.com       # 改为实际域名

# 可选修改
DB_PORT=  # 生产环境建议留空，不暴露数据库端口
```

6. 点击 **保存**

#### 步骤 4: 验证配置

1. 在 1Panel 文件管理器中，进入 `scripts` 目录
2. 找到 `verify-deploy-config.sh` 文件
3. 右键点击 → **在终端中运行**
4. 查看输出结果，确保所有检查都通过

#### 步骤 5: 创建 Compose 应用

1. 在 1Panel 面板中，点击 **容器** → **Compose**
2. 点击 **创建 Compose**
3. 填写信息：
   - **名称**: `saibosc`
   - **路径**: `/opt/1panel/apps/docker/saibosc`
   - **Compose 文件**: `docker-compose.yml`
4. 点击 **确认**

#### 步骤 6: 启动服务

1. 在 Compose 列表中找到 `saibosc`
2. 点击 **启动**
3. 等待所有容器启动（约 1-2 分钟）
4. 确认所有容器状态为 **运行中**

#### 步骤 7: 初始化数据库

**方式 1: 使用一键修复脚本（推荐）**

1. 点击 **容器** → 找到 `saibosc-app` 容器
2. 点击 **终端** → **登录**
3. 执行命令：

```bash
cd /app
bash scripts/fix-database.sh
```

**方式 2: 手动初始化**

1. 点击 **容器** → 找到 `saibosc-db` 容器
2. 点击 **终端** → **登录**
3. 执行命令：

```bash
psql -U saibosc_user -d website_sbsc -f /docker-entrypoint-initdb.d/init.sql
```

#### 步骤 8: 创建网站

1. 在 1Panel 面板中，点击 **网站** → **创建网站**
2. 选择 **反向代理**
3. 填写信息：
   - **域名**: `your-domain.com`
   - **代理名称**: `saibosc`
   - **代理地址**: `http://127.0.0.1:80`
   - **缓存**: 关闭
4. 点击 **确认**

#### 步骤 9: 配置 SSL 证书

1. 进入网站设置 → **SSL**
2. 点击 **申请证书**
3. 选择 **Let's Encrypt**
4. 填写信息：
   - **域名**: `your-domain.com`
   - **邮箱**: `your-email@example.com`
   - **密钥类型**: `ECC`
5. 点击 **申请**
6. 申请成功后，点击 **开启 HTTPS**

#### 步骤 10: 验证部署

1. 在浏览器中访问 `https://your-domain.com`
2. 确认网站正常显示
3. 访问 `https://your-domain.com/admin` 确认管理平台可用

---

### 方式 B: 使用 SSH 命令行

如果更喜欢使用命令行，可以通过 SSH 登录服务器：

```bash
# 1. 上传部署包
scp saibosc-deploy.tar.gz root@your-server:/opt/1panel/apps/docker/saibosc/

# 2. SSH 登录
ssh root@your-server

# 3. 进入目录
cd /opt/1panel/apps/docker/saibosc

# 4. 解压
tar -xzf saibosc-deploy.tar.gz
rm saibosc-deploy.tar.gz

# 5. 配置环境变量
cp .env.example .env
nano .env
# 修改 DB_PASSWORD 和 SITE_URL

# 6. 验证配置
bash scripts/verify-deploy-config.sh

# 7. 启动服务
docker compose up -d

# 8. 等待容器启动（约 30 秒）
sleep 30

# 9. 初始化数据库
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /docker-entrypoint-initdb.d/init.sql

# 10. 检查状态
docker compose ps
```

然后在 1Panel 中创建网站和配置 SSL 证书（参考方式 A 的步骤 8-10）。

---

## 📊 部署验证清单

部署完成后，确认以下项目：

- [ ] 所有容器状态为 **运行中**
- [ ] 数据库健康检查通过
- [ ] 可以访问网站首页（`https://your-domain.com`）
- [ ] 可以访问管理平台（`https://your-domain.com/admin`）
- [ ] SSL 证书已生效
- [ ] HTTP 自动重定向到 HTTPS

---

## 🔧 常用操作

### 查看服务状态

1. **容器** → **Compose** → `saibosc` → 查看容器列表
2. 确认所有容器状态为 **运行中**

### 查看日志

1. **容器** → **容器** → 选择容器 → **日志**
2. 可查看应用、数据库、Nginx 的日志

### 重启服务

1. **容器** → **Compose** → `saibosc` → **重启**
2. 等待服务重启完成

### 更新应用

1. 上传新代码到 `/opt/1panel/apps/docker/saibosc`
2. **容器** → **Compose** → `saibosc` → **重新构建**
3. 构建完成后，点击 **重启**

### 备份数据库

**方式 1: 通过 1Panel 终端**

1. **容器** → `saibosc-db` → **终端** → **登录**
2. 执行命令：

```bash
pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql
```

**方式 2: 通过 SSH**

```bash
ssh root@your-server
cd /opt/1panel/apps/docker/saibosc
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql
```

### 恢复数据库

```bash
cat backup_20240101.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

---

## ⚠️ 重要提示

### 安全建议

1. **修改默认密码**
   - 部署前务必修改 `.env` 中的 `DB_PASSWORD`
   - 使用强密码（至少 16 位，包含大小写字母、数字和特殊字符）

2. **不暴露数据库端口**
   - 生产环境建议设置 `DB_PORT=""`
   - 避免数据库直接暴露到公网

3. **启用 SSL 证书**
   - 始终使用 HTTPS
   - 配置 HTTP 自动重定向到 HTTPS

4. **定期备份**
   - 建议每天备份数据库
   - 备份文件存储到远程位置

### 端口说明

| 容器 | 内部端口 | 外部端口 | 说明 |
|------|----------|----------|------|
| saibosc-app | 5000 | 不暴露 | Next.js 应用 |
| saibosc-db | 5432 | 可选（默认不暴露） | PostgreSQL 数据库 |
| saibosc-nginx | 80、443 | 80、443 | Nginx 反向代理 |

**防火墙规则：**
- 确保开放 80、443 端口
- 如果需要远程访问数据库，才开放 5432 端口（不推荐）

---

## 🔍 故障排查

### 容器无法启动

**检查步骤：**

1. 查看容器日志：**容器** → **容器** → 选择容器 → **日志**
2. 检查环境变量配置：确保 `.env` 文件配置正确
3. 检查端口占用：确认端口未被其他服务占用
4. 运行配置验证：`bash scripts/verify-deploy-config.sh`

**常见错误：**

- 端口冲突：使用备用端口配置 `docker-compose-alt-ports.yml`
- 数据库密码错误：检查 `.env` 中的 `DB_PASSWORD`
- 内存不足：增加服务器内存或优化配置

### 无法访问网站

**检查步骤：**

1. 检查域名解析：`nslookup your-domain.com`
2. 检查防火墙规则：确认 80、443 端口已开放
3. 检查容器状态：确认所有容器正常运行
4. 检查 Nginx 日志：查看 `saibosc-nginx` 容器日志

### SSL 证书申请失败

**常见原因：**

1. 域名解析未生效
   - 解决：等待 DNS 生效（最多 24 小时）

2. 80 端口未开放
   - 解决：开放 80 端口，Let's Encrypt 需要通过 80 端口验证

3. 防火墙阻止
   - 解决：检查服务器和 1Panel 的防火墙规则

4. 申请过于频繁
   - 解决：等待 1 小时后重试

### 数据库连接失败

**检查步骤：**

1. 检查容器状态：确认 `saibosc-db` 容器正常运行
2. 检查环境变量：确认数据库配置正确
3. 运行诊断脚本：

```bash
docker compose exec -T app bash scripts/diagnose-database.sh
```

4. 查看数据库日志：查看 `saibosc-db` 容器日志

---

## 📚 相关文档

- **[1Panel 部署指南](./1panel-deployment-guide.md)** - 详细的 1Panel 部署指南
- **[部署检查清单](./deployment-checklist.md)** - 部署前检查清单
- **[数据库故障排查](./database-troubleshooting.md)** - 数据库问题排查
- **[快速部署指南](../QUICK_DEPLOY.md)** - 命令行快速部署
- **[部署就绪报告](../DEPLOYMENT_READY_REPORT.md)** - 部署就绪检查报告

---

## 💡 进阶配置

### 配置自动备份

使用 1Panel 的计划任务功能：

1. **计划任务** → **创建任务**
2. 填写信息：
   - **任务名称**: `saibosc-database-backup`
   - **任务类型**: Shell 脚本
   - **执行周期**: 每天凌晨 2 点
   - **脚本内容**:

```bash
cd /opt/1panel/apps/docker/saibosc
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +\%Y\%m\%d).sql
# 删除 7 天前的备份
find . -name "backup_*.sql" -mtime +7 -delete
```

3. 点击 **确认**

### 配置日志轮转

在 `docker-compose.yml` 中添加日志配置：

```yaml
services:
  app:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  db:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  nginx:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

### 配置监控告警

使用 1Panel 的监控功能：

1. **监控** → **创建告警**
2. 设置：
   - **告警类型**: 容器状态
   - **容器**: `saibosc-app`
   - **条件**: 容器停止
   - **通知方式**: 邮件/钉钉/企业微信

---

## 🎉 完成！

恭喜你成功通过 1Panel 部署了赛博生成官网！

**访问地址：**
- 主站：`https://your-domain.com`
- 管理平台：`https://your-domain.com/admin`

**1Panel 管理：**
- **容器** → **Compose** → `saibosc` - 管理服务
- **网站** → `your-domain.com` - 管理网站
- **计划任务** - 自动备份
- **监控** - 监控告警

---

**文档版本：** 2.0.0
**更新时间：** 2024-01-01
**适用版本：** 1Panel v1.10.0+
