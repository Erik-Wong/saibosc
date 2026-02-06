# 部署问题排查 - 文件不存在

## 问题描述

运行 `bash scripts/verify-deploy-config.sh` 时出现：

```
[✗] Dockerfile 不存在
[✗] docker-compose.yml 不存在
[✗] .env.example 不存在
[✗] docker/postgres/init/init.sql 不存在
[✗] database.config.json 不存在
[✗] scripts 目录不存在
[✗] docs 目录不存在
```

## 原因分析

这个问题通常由以下原因导致：

### 1. 在错误的目录下运行脚本

脚本需要在**项目根目录**（包含 `docker-compose.yml` 的目录）下运行。

**解决方法：**

```bash
# 检查当前目录
pwd

# 查找项目根目录
find . -name "docker-compose.yml" -type f

# 进入项目根目录
cd /path/to/project/root

# 验证是否在正确的目录
ls docker-compose.yml

# 再次运行脚本
bash scripts/verify-deploy-config.sh
```

### 2. 文件未上传到服务器

在服务器上部署时，需要先将所有文件上传到服务器。

**解决方法：**

#### 方式 1: 使用部署准备脚本（推荐）

```bash
# 在本地执行
bash scripts/prepare-deploy.sh
```

这会创建一个部署包 `saibosc-deploy-YYYYMMDD-HHMMSS.tar.gz`。

然后上传到服务器：

```bash
scp saibosc-deploy-*.tar.gz root@your-server-ip:/root/
```

#### 方式 2: 直接上传目录

```bash
# 在本地执行
scp -r . root@your-server-ip:/root/saibosc
```

#### 方式 3: 使用快速部署脚本

```bash
# 在本地执行
bash scripts/prepare-deploy.sh
bash deploy-to-server.sh
```

### 3. 文件上传不完整

上传过程中可能丢失部分文件。

**解决方法：**

```bash
# 检查文件是否完整
ls -la

# 核对以下文件是否存在
Dockerfile
docker-compose.yml
.env.example
database.config.json
docker/postgres/init/init.sql
scripts/verify-deploy-config.sh

# 如果文件不完整，重新上传
```

## 完整部署流程

### 步骤 1: 准备部署包（在本地）

```bash
# 进入项目根目录
cd /path/to/saibosc

# 运行准备脚本
bash scripts/prepare-deploy.sh

# 这会生成：saibosc-deploy-YYYYMMDD-HHMMSS.tar.gz
```

### 步骤 2: 上传到服务器

```bash
# 上传部署包
scp saibosc-deploy-*.tar.gz root@your-server-ip:/root/

# 或者使用快速部署脚本
bash deploy-to-server.sh
```

### 步骤 3: 解压并配置（在服务器上）

```bash
# SSH 登录服务器
ssh root@your-server-ip

# 解压部署包
cd /root
tar -xzf saibosc-deploy-*.tar.gz

# 重命名目录
mv saibosc-deploy-* saibosc

# 进入项目目录
cd saibosc

# 验证文件是否完整
ls -la

# 应该看到：
# Dockerfile
# docker-compose.yml
# .env.example
# database.config.json
# docker/
# scripts/
# docs/
```

### 步骤 4: 配置环境变量

```bash
# 创建 .env 文件
cp .env.example .env

# 编辑 .env 文件
nano .env

# 必须修改：
# DB_PASSWORD=your_secure_password_here
# SITE_URL=https://your-domain.com
```

### 步骤 5: 验证配置

```bash
# 运行验证脚本
bash scripts/verify-deploy-config.sh

# 应该看到：
# ✓ 找到项目根目录: /root/saibosc
# ✓ Dockerfile 存在
# ✓ docker-compose.yml 存在
# ✓ ...
# ✅ 所有检查通过，可以部署！
```

### 步骤 6: 启动服务

```bash
# 一键部署
bash scripts/fix-database.sh

# 或者手动启动
docker compose up -d
```

## 1Panel 部署流程

如果使用 1Panel 部署：

### 步骤 1: 准备部署包

```bash
# 在本地执行
bash scripts/prepare-deploy.sh

# 生成部署包
```

### 步骤 2: 上传到 1Panel

1. 登录 1Panel 面板
2. 点击 **文件** → 进入 `/opt/1panel/apps/docker`
3. 创建目录 `saibosc`
4. 上传 `saibosc-deploy-*.tar.gz`
5. 右键点击文件 → **解压**
6. 删除压缩包（可选）

### 步骤 3: 验证文件

在 1Panel 文件管理器中，进入 `/opt/1panel/apps/docker/saibosc`

确认以下文件存在：
- `Dockerfile`
- `docker-compose.yml`
- `.env.example`
- `database.config.json`
- `docker/postgres/init/init.sql`
- `scripts/verify-deploy-config.sh`

### 步骤 4: 配置环境变量

1. 复制 `.env.example` 为 `.env`
2. 编辑 `.env`，修改 `DB_PASSWORD` 和 `SITE_URL`

### 步骤 5: 验证配置

在 1Panel 终端中执行：

```bash
cd /opt/1panel/apps/docker/saibosc
bash scripts/verify-deploy-config.sh
```

### 步骤 6: 创建 Compose 应用

1. **容器** → **Compose** → **创建 Compose**
2. 名称: `saibosc`
3. 路径: `/opt/1panel/apps/docker/saibosc`
4. 点击 **确认**

### 步骤 7: 启动服务

1. 在 Compose 列表中找到 `saibosc`
2. 点击 **启动**

## 常见问题

### Q1: 脚本找不到项目根目录

**错误：** 未找到项目根目录（未找到 docker-compose.yml）

**解决：**

```bash
# 检查当前目录
pwd

# 查找 docker-compose.yml
find . -name "docker-compose.yml" -type f

# 进入正确的目录
cd /path/to/containing/docker-compose.yml

# 再次运行
bash scripts/verify-deploy-config.sh
```

### Q2: .env 文件不存在

**错误：** .env 文件不存在

**解决：**

```bash
# 创建 .env 文件
cp .env.example .env

# 编辑配置
nano .env

# 再次运行验证
bash scripts/verify-deploy-config.sh
```

### Q3: 上传后文件丢失

**错误：** 某些文件在上传后不存在

**解决：**

```bash
# 检查上传是否完整
ls -la

# 使用 tar 上传（推荐）
tar -czf deploy.tar.gz [所有必要文件]
scp deploy.tar.gz root@server:/root/

# 在服务器上解压
tar -xzf deploy.tar.gz
```

### Q4: 1Panel 文件管理器找不到文件

**错误：** 上传后在 1Panel 中看不到文件

**解决：**

1. 检查上传路径是否正确
2. 确认文件权限
3. 刷新页面
4. 使用 SSH 直接检查

```bash
ssh root@your-server
cd /opt/1panel/apps/docker/saibosc
ls -la
```

## 核心文件清单

部署前请确认以下文件存在：

### 必需文件（必须）

- `Dockerfile`
- `docker-compose.yml`
- `.env.example`
- `database.config.json`
- `docker/postgres/init/init.sql`
- `scripts/fix-database.sh`
- `scripts/diagnose-database.sh`
- `scripts/verify-deploy-config.sh`

### 推荐文件

- `scripts/prepare-deploy.sh`
- `docker-compose-alt-ports.yml`
- `docker/nginx/nginx.conf`
- `docker/nginx/conf.d/saibosc.conf`

### 文档文件

- `README_DEPLOY.md`
- `QUICK_DEPLOY.md`
- `docs/1panel-quick-start.md`
- `docs/deployment-checklist.md`

## 获取帮助

如果问题仍未解决：

1. **检查当前目录**
   ```bash
   pwd
   ls -la
   ```

2. **查找项目根目录**
   ```bash
   find . -name "docker-compose.yml" -type f
   ```

3. **验证文件完整性**
   ```bash
   find . -type f -name "Dockerfile" -o -name "docker-compose.yml" -o -name ".env.example"
   ```

4. **查看日志**
   ```bash
   # 如果服务已启动
   docker compose logs -f
   ```

5. **运行诊断**
   ```bash
   # 如果在正确的目录下
   bash scripts/diagnose-database.sh
   ```

---

**文档版本：** 1.0.0
**更新时间：** 2024-01-01
**状态：** ✅ 已更新
