# Scripts 文件夹 - 脚本功能说明

## 📋 概述

`scripts/` 文件夹包含 8 个部署和运维脚本，用于简化 Docker 环境下的部署、诊断和运维工作。

所有脚本都具有：
- ✅ 可执行权限（755）
- ✅ 彩色输出（便于识别）
- ✅ 错误处理
- ✅ 详细的日志输出

---

## 🚀 快速索引

| 脚本名 | 优先级 | 用途 | 使用场景 |
|--------|--------|------|----------|
| `prepare-deploy.sh` | ⭐⭐⭐ | 部署准备，创建部署包 | 首次部署前 |
| `verify-deploy-config.sh` | ⭐⭐⭐ | 配置验证，智能查找项目根目录 | 部署前检查 |
| `fix-database.sh` | ⭐⭐⭐ | 数据库一键修复 | 数据库问题 |
| `diagnose-database.sh` | ⭐⭐⭐ | 数据库诊断工具 | 排查问题 |
| `docker-deploy.sh` | ⭐⭐ | Docker 部署和管理 | 完整的部署流程 |
| `clean-rebuild.sh` | ⭐⭐ | 清理重建 | 完全重置 |
| `fix-port-conflict.sh` | ⭐ | 端口冲突修复 | 端口问题 |
| `init-database.sh` | ⭐ | 数据库初始化 | 手动初始化 |

---

## 📖 详细说明

### 1. prepare-deploy.sh ⭐⭐⭐

**功能：** 部署包准备脚本

**用途：**
- 检查必要文件完整性
- 自动创建 .env 文件
- 自动生成部署包（tar.gz）
- 提供上传命令
- 生成快速部署脚本 `deploy-to-server.sh`

**使用时机：**
- 首次部署前
- 更新部署前
- 创建备份包

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/prepare-deploy.sh
```

**输出：**
- 部署包：`saibosc-deploy-YYYYMMDD-HHMMSS.tar.gz`
- 快速部署脚本：`deploy-to-server.sh`

**示例输出：**
```
================================
  部署包准备
================================

✓ Dockerfile 存在
✓ docker-compose.yml 存在
✓ ...
✓ 部署包已创建: saibosc-deploy-20240101-120000.tar.gz (大小: 2.5MB)

================================
  下一步操作
================================

→ 选择上传方式：

1️⃣  使用 SCP 上传：
   scp saibosc-deploy-*.tar.gz root@your-server-ip:/root/

2️⃣  使用 rsync 上传：
   rsync -avz saibosc-deploy-*.tar.gz root@your-server-ip:/root/

3️⃣  使用 1Panel 文件管理器：
   登录 1Panel → 文件 → 上传 saibosc-deploy-*.tar.gz

4️⃣  直接上传目录（不打包）：
   scp -r . root@your-server-ip:/root/saibosc

================================
  服务器端部署命令
================================

→ 上传后，在服务器上执行：

# 1. 解压部署包
cd /root
tar -xzf saibosc-deploy-*.tar.gz
mv ${DEPLOY_PACKAGE%.tar.gz} saibosc
cd saibosc

# 2. 配置环境变量
nano .env
# 修改 DB_PASSWORD 和 SITE_URL

# 3. 验证配置
bash scripts/verify-deploy-config.sh

# 4. 一键部署
bash scripts/fix-database.sh
```

---

### 2. verify-deploy-config.sh ⭐⭐⭐

**功能：** 部署前配置验证脚本（智能版）

**用途：**
- 自动查找项目根目录（不限制运行目录）
- 检查 Docker 和 Docker Compose 环境
- 检查核心文件完整性
- 检查环境变量配置
- 检查端口占用
- 检查配置文件一致性
- 检查数据库初始化脚本

**使用时机：**
- 部署前检查
- 配置变更后验证
- 排查配置问题

**使用方法：**

```bash
# 可以在任意目录运行（会自动查找项目根目录）
bash scripts/verify-deploy-config.sh

# 或进入项目根目录
cd /path/to/saibosc
bash scripts/verify-deploy-config.sh
```

**检查项目：**
1. Docker 和 Docker Compose 环境
2. 核心文件（Dockerfile, docker-compose.yml 等）
3. scripts 和 docs 目录
4. .env 文件配置
5. 端口占用（80, 443, 5432）
6. database.config.json 配置
7. docker-compose.yml 配置
8. 数据库初始化脚本

**示例输出：**
```
================================
  部署前配置验证
================================

项目路径: /root/saibosc
检查时间: 2024-01-01 12:00:00

================================
  1. 检查 Docker 环境
================================

✓ Docker 已安装
  Docker version 24.0.7
✓ Docker Compose 已安装
  Docker Compose version v2.21.0

================================
  2. 检查核心文件
================================

✓ Dockerfile 存在
✓ docker-compose.yml 存在
✓ .env.example 存在
✓ docker/postgres/init/init.sql 存在
✓ database.config.json 存在
✓ scripts 目录存在，包含 8 个脚本
✓ docs 目录存在，包含 6 个文档

================================
  3. 检查环境变量配置
================================

✓ .env 文件已创建
✓ DB_PASSWORD 已修改
✓ SITE_URL 已配置

================================
  4. 检查端口占用
================================

✓ 端口 80 可用
✓ 端口 443 可用
✓ 端口 5432 可用

================================
  5. 检查配置文件一致性
================================

✓ database.config.json 中的 host 配置正确（db）
✓ database.config.json 中的 user 配置正确（saibosc_user）
✓ database.config.json 中的 database 配置正确（website_sbsc）

================================
  6. 检查 docker-compose.yml 配置
================================

✓ docker-compose.yml 中的数据库名称配置正确
✓ docker-compose.yml 中的数据库用户配置正确
✓ docker-compose.yml 中的 PG_HOST 配置正确

================================
  7. 检查数据库初始化脚本
================================

✓ init.sql 使用 UUID 主键
✓ init.sql 包含 3 个表

================================
  验证总结
================================

✅ 所有检查通过，可以部署！

下一步：
→ 1. 运行一键部署: bash scripts/fix-database.sh
→ 2. 或手动启动: docker compose up -d
```

**错误处理：**
- 自动提示修复方法
- 显示缺失的文件
- 提供配置建议

---

### 3. fix-database.sh ⭐⭐⭐

**功能：** 一键修复数据库连接问题

**用途：**
- 停止所有服务
- 创建必要的目录
- 启动数据库
- 等待数据库启动
- 初始化数据库表
- 启动应用
- 验证连接

**使用时机：**
- 首次部署
- 数据库连接失败
- 数据库表缺失
- 完全重建

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/fix-database.sh
```

**执行步骤：**
1. 停止所有服务
2. 创建必要的目录（docker/postgres/data, logs/）
3. 检查环境变量配置
4. 启动数据库
5. 等待数据库启动（20-30秒）
6. 检查数据库健康状态
7. 初始化数据库表
8. 启动应用
9. 验证数据库连接

**示例输出：**
```
================================
  数据库连接问题一键修复
================================

步骤 1/6: 停止现有服务
Stopping all services...
✓ Services stopped

步骤 2/6: 创建必要的目录
Creating directories...
✓ Directories created

步骤 3/6: 检查环境变量配置
Checking environment variables...
✓ Environment variables configured

步骤 4/6: 启动数据库
Starting database...
✓ Database started

步骤 5/6: 初始化数据库表
Initializing database tables...
✓ Tables initialized

步骤 6/6: 启动应用
Starting application...
✓ Application started

================================
  验证数据库连接
================================

→ 测试数据库查询
✓ Database connection successful
  Consultation count: 0

→ 检查应用日志
  Recent logs:
  ✓ Application logs checked

================================
  修复完成
================================

Service status:
NAME                STATUS
saibosc-db-1        Up (healthy)
saibosc-app-1       Up (healthy)

Access addresses:
  Main site: http://localhost
  Admin panel: http://localhost/admin

Common commands:
  View logs: docker compose logs -f
  Restart services: docker compose restart
  Stop services: docker compose down

If you still have problems, please run the diagnostic script:
  bash scripts/diagnose-database.sh
```

---

### 4. diagnose-database.sh ⭐⭐⭐

**功能：** 数据库连接问题诊断脚本

**用途：**
- 检查数据库容器状态
- 测试数据库连接
- 检查数据库配置
- 检查数据库表
- 检查应用连接
- 检查网络连接

**使用时机：**
- 数据库连接失败
- 无法确定问题原因
- 需要详细诊断信息

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/diagnose-database.sh
```

**诊断项目：**
1. 数据库容器状态
2. 数据库连接测试
3. 数据库配置
4. 数据库表
5. 应用连接
6. 网络连接

**示例输出：**
```
================================
  数据库连接诊断工具
================================

================================
1. 检查数据库容器
================================

[✓] 数据库容器正在运行

Health Status: healthy
Started at: 2024-01-01 12:00:00

================================
2. 测试数据库连接
================================

[→] 测试 PostgreSQL 连接
[✓] PostgreSQL 接受连接

[→] 测试数据库查询
[✓] 数据库查询成功

================================
3. 检查数据库配置
================================

[→] 检查环境变量配置
  PG_HOST: db
  PG_PORT: 5432
  PG_DATABASE: website_sbsc
  PG_USER: saibosc_user
  PG_PASSWORD: ******

[✓] 环境变量配置正确

================================
4. 检查数据库表
================================

[→] 列出所有数据库表
Schema |       Name        | Type  |  Owner
--------+-------------------+-------+------------
public | consultations    | table | saibosc_user
public | theme_settings    | table | saibosc_user
public | website_sections  | table | saibosc_user

[✓] 数据库表存在

Current table list:
- consultations
- theme_settings
- website_sections

================================
5. 检查应用连接
================================

[→] 检查应用环境变量
  PG_HOST=db
  PG_PORT=5432
  PG_DATABASE=website_sbsc
  PG_USER=saibosc_user
  PG_PASSWORD=******

[→] 检查应用日志中的数据库连接

Database related logs (recent 10):
...

================================
6. 检查网络连接
================================

[→] 检查 Docker 网络
[✓] Docker 网络 saibosc-network 存在

[→] 检查容器是否在同一网络中
[✓] 数据库和应用容器在同一网络中

================================
修复建议
================================

Database connection normal!

If the application still cannot connect, possible reasons:
1. Application code's connection configuration issue
2. Application container needs to restart to apply new configuration

Suggestions:
  docker compose restart app
```

---

### 5. docker-deploy.sh ⭐⭐

**功能：** Docker 部署和管理脚本

**用途：**
- 安装 Docker 环境
- 部署应用
- 更新应用
- 停止/启动/重启服务
- 查看日志
- 备份/恢复数据库
- 健康检查
- 清理资源

**使用时机：**
- 完整的部署流程
- 需要多功能管理工具

**使用方法：**

```bash
# 查看帮助
bash scripts/docker-deploy.sh help

# 安装 Docker
bash scripts/docker-deploy.sh install

# 部署应用
bash scripts/docker-deploy.sh deploy

# 更新应用
bash scripts/docker-deploy.sh update

# 查看日志
bash scripts/docker-deploy.sh logs

# 备份数据库
bash scripts/docker-deploy.sh backup

# 恢复数据库
bash scripts/docker-deploy.sh restore

# 健康检查
bash scripts/docker-deploy.sh health

# 清理资源
bash scripts/docker-deploy.sh cleanup
```

**支持的操作：**
- `install` - 安装 Docker 和 Docker Compose
- `deploy` - 部署应用
- `update` - 更新应用
- `stop` - 停止所有服务
- `start` - 启动所有服务
- `restart` - 重启所有服务
- `logs` - 查看日志
- `backup` - 备份数据库
- `restore` - 恢复数据库
- `health` - 健康检查
- `cleanup` - 清理资源
- `help` - 显示帮助信息

---

### 6. clean-rebuild.sh ⭐⭐

**功能：** 清理并重建 Docker 环境

**用途：**
- 彻底清理 Docker 缓存
- 停止并删除容器和卷
- 清理构建缓存
- 清理所有未使用的镜像
- 清理未使用的网络
- 清理所有未使用的资源

**使用时机：**
- 需要完全重置
- 解决缓存问题
- 释放磁盘空间

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/clean-rebuild.sh
```

**执行步骤：**
1. 停止所有服务
2. 删除所有容器
3. 删除所有卷
4. 清理构建缓存
5. 清理未使用的镜像
6. 清理未使用的网络
7. 清理所有未使用的资源

**示例输出：**
```
================================
  彻底清理并重新构建
================================

步骤 1/7: 停止所有服务
Stopping all services...
✓ Services stopped

步骤 2/7: 删除所有容器
Removing all containers...
✓ Containers removed

步骤 3/7: 删除所有卷
Removing all volumes...
✓ Volumes removed

步骤 4/7: 清理构建缓存
Cleaning build cache...
✓ Build cache cleaned

步骤 5/7: 清理未使用的镜像
Cleaning unused images...
✓ Unused images cleaned

步骤 6/7: 清理未使用的网络
Cleaning unused networks...
✓ Unused networks cleaned

步骤 7/7: 清理所有未使用的资源
Cleaning all unused resources...
✓ All unused resources cleaned

================================
  清理完成
================================

Disk space freed: 2.5GB

Next steps:
  1. Start services: docker compose up -d
  2. Or use fix script: bash scripts/fix-database.sh
```

⚠️ **警告：** 此操作会删除所有数据，请先备份！

---

### 7. fix-port-conflict.sh ⭐

**功能：** 端口冲突修复脚本

**用途：**
- 检查端口占用
- 识别占用端口的进程
- 提供修复建议

**使用时机：**
- 端口冲突
- 容器无法启动

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/fix-port-conflict.sh
```

**检查的端口：**
- 80 (HTTP)
- 443 (HTTPS)
- 5432 (PostgreSQL)
- 8080 (备用 HTTP)
- 8443 (备用 HTTPS)

**示例输出：**
```
================================
  端口冲突检测和修复
================================

检查的端口: 80, 443, 5432, 8080, 8443

================================
检测结果
================================

端口 80: ✅ 可用
端口 443: ✅ 可用
端口 5432: ✅ 可用
端口 8080: ✅ 可用
端口 8443: ✅ 可用

================================
修复建议
================================

所有端口均可用，无需修复。

如果仍遇到端口冲突，请手动检查：
  netstat -tulpn | grep -E ':(80|443|5432)'

或使用备用端口配置：
  docker compose -f docker-compose-alt-ports.yml up -d
```

---

### 8. init-database.sh ⭐

**功能：** 数据库初始化脚本

**用途：**
- 创建数据库
- 创建用户
- 创建表结构
- 插入初始数据

**使用时机：**
- 手动初始化数据库
- 数据库迁移
- 表结构重建

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/init-database.sh
```

**执行步骤：**
1. 加载环境变量
2. 检查数据库连接
3. 创建数据库（如果不存在）
4. 创建用户（如果不存在）
5. 授权
6. 创建表结构
7. 插入初始数据

**示例输出：**
```
================================
  数据库初始化
================================

步骤 1/7: 加载环境变量
Loading environment variables...
✓ Environment variables loaded

步骤 2/7: 检查数据库连接
Checking database connection...
✓ Database connection successful

步骤 3/7: 创建数据库
Creating database...
✓ Database created or already exists

步骤 4/7: 创建用户
Creating user...
✓ User created or already exists

步骤 5/7: 授权
Granting permissions...
✓ Permissions granted

步骤 6/7: 创建表结构
Creating tables...
✓ Tables created

步骤 7/7: 插入初始数据
Inserting initial data...
✓ Initial data inserted

================================
  初始化完成
================================

Database: website_sbsc
User: saibosc_user
Tables: 3

Table list:
- consultations
- theme_settings
- website_sections
```

---

## 📊 脚本对比

| 脚本 | 难度 | 自动化程度 | 使用频率 |
|------|------|------------|----------|
| prepare-deploy.sh | ⭐ 简单 | 高 | 首次部署前 |
| verify-deploy-config.sh | ⭐ 简单 | 高 | 部署前 |
| fix-database.sh | ⭐ 简单 | 高 | 数据库问题 |
| diagnose-database.sh | ⭐⭐ 中等 | 中 | 排查问题 |
| docker-deploy.sh | ⭐⭐ 中等 | 高 | 日常运维 |
| clean-rebuild.sh | ⭐⭐ 中等 | 高 | 重置 |
| fix-port-conflict.sh | ⭐ 简单 | 中 | 端口问题 |
| init-database.sh | ⭐⭐ 中等 | 高 | 手动初始化 |

---

## 🎯 使用场景指南

### 场景 1: 第一次部署

```bash
# 1. 准备部署包
bash scripts/prepare-deploy.sh

# 2. 上传到服务器
scp saibosc-deploy-*.tar.gz root@your-server-ip:/root/

# 3. 在服务器上解压并配置
ssh root@your-server-ip
cd /root
tar -xzf saibosc-deploy-*.tar.gz
mv saibosc-deploy-* saibosc
cd saibosc
cp .env.example .env
nano .env

# 4. 验证配置
bash scripts/verify-deploy-config.sh

# 5. 一键部署
bash scripts/fix-database.sh
```

### 场景 2: 数据库连接失败

```bash
# 1. 运行诊断
bash scripts/diagnose-database.sh

# 2. 根据诊断结果修复
bash scripts/fix-database.sh
```

### 场景 3: 端口冲突

```bash
# 1. 检查端口占用
bash scripts/fix-port-conflict.sh

# 2. 使用备用端口配置
docker compose -f docker-compose-alt-ports.yml up -d
```

### 场景 4: 完全重置

```bash
# ⚠️ 警告：会删除所有数据
bash scripts/clean-rebuild.sh

# 重新部署
bash scripts/fix-database.sh
```

### 场景 5: 日常运维

```bash
# 查看日志
bash scripts/docker-deploy.sh logs

# 备份数据库
bash scripts/docker-deploy.sh backup

# 重启服务
bash scripts/docker-deploy.sh restart
```

---

## 🔧 脚本依赖

### 系统要求

- Bash 4.0+
- Docker 20.10+
- Docker Compose 2.0+

### 必要的文件

所有脚本都需要以下文件存在：
- `Dockerfile`
- `docker-compose.yml`
- `.env.example`
- `database.config.json`
- `docker/postgres/init/init.sql`

### 环境变量

部分脚本需要以下环境变量：
- `DB_PASSWORD` - 数据库密码
- `SITE_URL` - 站点 URL
- `PG_HOST` - 数据库主机
- `PG_PORT` - 数据库端口
- `PG_DATABASE` - 数据库名称
- `PG_USER` - 数据库用户

---

## 📝 注意事项

1. **执行权限**
   - 所有脚本都已设置可执行权限（755）
   - 如果遇到权限问题，运行：`chmod +x scripts/*.sh`

2. **运行目录**
   - 大多数脚本需要在项目根目录运行
   - `verify-deploy-config.sh` 可以在任意目录运行（会自动查找项目根目录）

3. **错误处理**
   - 所有脚本都有错误处理机制
   - 遇到错误会显示详细的错误信息

4. **日志输出**
   - 所有脚本都有彩色输出
   - ✓ 绿色表示成功
   - ✗ 红色表示错误
   - ! 黄色表示警告
   * → 蓝色表示信息

5. **数据备份**
   - 在运行 `clean-rebuild.sh` 前务必备份数据
   - 建议定期运行备份脚本

---

## 📞 获取帮助

如果脚本遇到问题：

1. **查看脚本帮助**
   ```bash
   bash scripts/docker-deploy.sh help
   ```

2. **查看详细日志**
   ```bash
   # 大多数脚本支持详细日志
   bash scripts/verify-deploy-config.sh 2>&1 | tee deploy-check.log
   ```

3. **查看文档**
   - [README_DEPLOY.md](../README_DEPLOY.md)
   - [FIRST_TIME_DEPLOY.md](../FIRST_TIME_DEPLOY.md)
   - [docs/database-troubleshooting.md](../docs/database-troubleshooting.md)

---

## ✅ 脚本清单

| # | 脚本名 | 大小 | 权限 | 优先级 | 用途 |
|---|--------|------|------|--------|------|
| 1 | `prepare-deploy.sh` | 7.1KB | -rwxr-xr-x | ⭐⭐⭐ | 部署准备 |
| 2 | `verify-deploy-config.sh` | 8.8KB | -rwxr-xr-x | ⭐⭐⭐ | 配置验证 |
| 3 | `fix-database.sh` | 4.5KB | -rwxr-xr-x | ⭐⭐⭐ | 数据库修复 |
| 4 | `diagnose-database.sh` | 8.4KB | -rwxr-xr-x | ⭐⭐⭐ | 数据库诊断 |
| 5 | `docker-deploy.sh` | 9.9KB | -rwxr-xr-x | ⭐⭐ | Docker 管理 |
| 6 | `clean-rebuild.sh` | 2.2KB | -rwxr-xr-x | ⭐⭐ | 清理重建 |
| 7 | `fix-port-conflict.sh` | 2.3KB | -rwxr-xr-x | ⭐ | 端口修复 |
| 8 | `init-database.sh` | 4.4KB | -rwxr-xr-x | ⭐ | 数据库初始化 |

**总计：** 8 个脚本
**总大小：** 约 47.6KB

---

**文档版本：** 1.0.0
**更新时间：** 2024-01-01
**状态：** ✅ 所有脚本功能完整
