# Scripts 文件夹 - 脚本功能说明

## 📋 概述

`scripts/` 文件夹包含 4 个精简的部署和运维脚本，用于简化 Docker 环境下的部署和运维工作。

所有脚本都具有：
- ✅ 可执行权限（755）
- ✅ 彩色输出（便于识别）
- ✅ 错误处理
- ✅ 自动查找项目根目录

---

## 🚀 快速索引

| 脚本名 | 优先级 | 用途 | 使用场景 |
|--------|--------|------|----------|
| `deploy.sh` | ⭐⭐⭐ | 一键部署脚本 | 首次部署、日常管理 |
| `verify.sh` | ⭐⭐⭐ | 部署前配置验证 | 部署前检查 |
| `fix-database.sh` | ⭐⭐⭐ | 数据库一键修复 | 数据库问题 |
| `clean.sh` | ⭐⭐ | 清理重建 | 完全重置 |

---

## 📖 详细说明

### 1. deploy.sh ⭐⭐⭐

**功能：** 一键部署脚本

**用途：**
- 首次部署初始化
- 启动/停止/重启服务
- 查看日志和状态
- 日常运维管理

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/deploy.sh [命令]
```

**可用命令：**

| 命令 | 说明 |
|------|------|
| `init` | 首次部署，初始化环境（默认） |
| `up` | 启动所有服务 |
| `down` | 停止所有服务 |
| `restart` | 重启所有服务 |
| `logs` | 查看日志（实时） |
| `status` | 查看服务状态 |
| `help` | 显示帮助信息 |

**使用示例：**

```bash
# 首次部署
bash scripts/deploy.sh init

# 启动服务
bash scripts/deploy.sh up

# 查看日志
bash scripts/deploy.sh logs

# 查看状态
bash scripts/deploy.sh status

# 停止服务
bash scripts/deploy.sh down
```

**部署流程：**

1. 检查必要文件
2. 创建 .env 文件（如果不存在）
3. 创建必要目录
4. 启动数据库
5. 初始化数据库表
6. 启动应用和 Nginx

**输出示例：**

```
================================
  首次部署初始化
================================

[✓] Dockerfile
[✓] docker-compose.yml
[✓] .env.example
[✓] database.config.json
[✓] docker/postgres/init/init.sql

[✓] 已创建 .env 文件
[!] 请修改 .env 文件中的 DB_PASSWORD 和 SITE_URL

[✓] 目录创建完成

================================
  启动数据库
================================

[→] 等待数据库启动（20秒）...
    20 秒
    ...

[✓] 数据库已就绪

================================
  启动应用
================================

[→] 等待应用启动（15秒）...
    15 秒
    ...

[✓] 应用容器已启动

================================
  部署完成
================================

访问地址：
  主站: http://localhost
  管理平台: http://localhost/admin
```

---

### 2. verify.sh ⭐⭐⭐

**功能：** 部署前配置验证脚本

**用途：**
- 检查 Docker 环境
- 检查核心文件完整性
- 检查环境变量配置
- 检查端口占用
- 检查配置文件一致性

**使用时机：**
- 首次部署前
- 配置变更后验证
- 排查配置问题

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/verify.sh
```

**检查项目：**

1. **Docker 环境**
   - Docker 是否安装
   - Docker Compose 是否安装

2. **核心文件**
   - Dockerfile
   - docker-compose.yml
   - .env.example
   - database.config.json
   - docker/postgres/init/init.sql

3. **环境变量配置**
   - .env 文件是否存在
   - DB_PASSWORD 是否为默认值
   - SITE_URL 是否为默认值

4. **端口占用**
   - 端口 80
   - 端口 443
   - 端口 5432

5. **配置文件一致性**
   - database.config.json 配置
   - docker-compose.yml 网络配置

**输出示例：**

```
================================
  部署前配置验证
================================

项目路径: /root/saibosc
检查时间: 2024-01-01 12:00:00

================================
  1. 检查 Docker 环境
================================

[✓] Docker 已安装
  Docker version 24.0.7
[✓] Docker Compose 已安装
  Docker Compose version v2.21.0

================================
  2. 检查核心文件
================================

[✓] Dockerfile 存在
[✓] docker-compose.yml 存在
[✓] .env.example 存在
[✓] database.config.json 存在
[✓] docker/postgres/init/init.sql 存在
[✓] scripts 目录存在，包含 4 个脚本

================================
  3. 检查环境变量配置
================================

[✓] .env 文件已创建
[✓] DB_PASSWORD 已修改
[✓] SITE_URL 已配置

================================
  4. 检查端口占用
================================

[✓] 端口 80 可用
[✓] 端口 443 可用
[✓] 端口 5432 可用

================================
  5. 检查配置文件一致性
================================

[✓] database.config.json 配置正确
[✓] docker-compose.yml 网络配置正确

================================
  验证完成
================================

检查结果：
  错误: 0
  警告: 0

[✓] 所有检查通过，可以开始部署

下一步：
  运行部署命令: bash scripts/deploy.sh init
```

---

### 3. fix-database.sh ⭐⭐⭐

**功能：** 数据库一键修复脚本

**用途：**
- 修复数据库连接问题
- 重新初始化数据库表
- 诊断数据库状态
- 恢复数据库服务

**使用时机：**
- 数据库连接失败
- 数据库表丢失
- 数据库服务异常
- 首次部署后数据库问题

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/fix-database.sh
```

**修复流程：**

1. 停止现有服务
2. 启动数据库
3. 检查数据库健康状态
4. 初始化数据库表（如果不存在）
5. 启动应用
6. 验证连接

**输出示例：**

```
================================
  数据库一键修复
================================

[✓] 服务已停止

================================
  启动数据库
================================

[→] 等待数据库启动（20秒）...
    20 秒
    ...

[→] 尝试 1/10...
[✓] 数据库已就绪

================================
  初始化数据库表
================================

[✓] 数据库表已存在，跳过初始化

当前数据库表：
                          List of relations
 Schema |                    Name                     | Type  |  Owner
--------+---------------------------------------------+-------+-------------
 public | consultations                              | table | saibosc_user
 public | partners                                   | table | saibosc_user
 public | theme_settings                             | table | saibosc_user
 public | website_sections                           | table | saibosc_user
(4 rows)

================================
  启动应用
================================

[→] 等待应用启动（15秒）...
    15 秒
    ...

[✓] 应用容器已启动

================================
  验证连接
================================

[→] 测试数据库查询...
[✓] 数据库连接正常
  咨询记录数: 0

[→] 检查应用日志...
[✓] 应用日志正常

================================
  修复完成
================================

服务状态：
NAME              IMAGE                 STATUS
saibosc-app       saibosc-app:latest   Up
saibosc-db        postgres:16-alpine   Up
saibosc-nginx     nginx:alpine         Up

访问地址：
  主站: http://localhost
  管理平台: http://localhost/admin

常用命令：
  查看日志: docker compose logs -f
  重启服务: docker compose restart
  停止服务: docker compose down
```

---

### 4. clean.sh ⭐⭐

**功能：** 清理重建脚本

**用途：**
- 彻底清理 Docker 缓存
- 删除所有容器和卷（包括数据库数据）
- 重新构建所有镜像
- 完全重置环境

**使用时机：**
- 需要完全重置环境
- 构建缓存导致问题
- 数据库数据需要清空
- 测试纯净环境部署

**使用方法：**

```bash
# 在项目根目录执行
bash scripts/clean.sh
```

**警告：** 此操作将删除所有数据（包括数据库数据），请谨慎使用！

**清理流程：**

1. 显示警告并等待确认
2. 停止并删除所有容器和卷
3. 清理构建缓存
4. 清理未使用的镜像
5. 清理未使用的网络
6. 清理所有未使用的资源
7. 显示当前 Docker 状态
8. 重新构建所有镜像

**输出示例：**

```
================================
  清理 Docker 缓存并重新构建
================================

[!] 此操作将：
  1. 停止并删除所有容器
  2. 删除所有数据卷（包括数据库数据）
  3. 清理构建缓存
  4. 重新构建所有镜像

确认继续？(yes/no): yes

[✓] 容器和卷已删除
[✓] 构建缓存已清理
[✓] 未使用的镜像已清理
[✓] 未使用的网络已清理
[✓] 所有未使用的资源已清理

================================
  当前 Docker 状态
================================

TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          0         0         0B        0B
Containers      0         0         0B        0B
Local Volumes   0         0         0B        0B
Build Cache     0         0         0B        0B

================================
  开始重新构建
================================

# => => naming to docker.io/library/saibosc-app:latest
# => exporting to image
# => => writing image sha256:xxx
# => => naming to docker.io/library/saibosc-app:latest

================================
  构建成功！
================================

下一步：
  1. 首次部署: bash scripts/deploy.sh init
  2. 或者仅启动: docker compose up -d
  3. 查看状态: docker compose ps
  4. 查看日志: docker compose logs app
```

---

## 🎯 使用场景

### 场景 1: 首次部署

```bash
# 1. 验证配置
bash scripts/verify.sh

# 2. 首次部署
bash scripts/deploy.sh init

# 3. 查看状态
bash scripts/deploy.sh status
```

### 场景 2: 数据库问题

```bash
# 修复数据库
bash scripts/fix-database.sh

# 查看日志
docker compose logs -f db
```

### 场景 3: 日常运维

```bash
# 查看日志
bash scripts/deploy.sh logs

# 重启服务
bash scripts/deploy.sh restart

# 查看状态
bash scripts/deploy.sh status
```

### 场景 4: 完全重置

```bash
# 清理重建（会删除所有数据）
bash scripts/clean.sh

# 重新部署
bash scripts/deploy.sh init
```

---

## ⚠️ 注意事项

1. **首次部署前**必须先运行 `verify.sh` 检查配置
2. **修改 .env 文件**后需要重启服务：`bash scripts/deploy.sh restart`
3. **clean.sh 会删除所有数据**，包括数据库数据，请谨慎使用
4. **查看日志**时按 `Ctrl+C` 退出
5. **端口占用**问题需要手动解决，不要自动停止其他服务

---

## 🔗 相关文档

- [Docker 部署指南](./DEPLOYMENT.md)
- [故障排除指南](./TROUBLESHOOTING.md)
- [数据库配置说明](./DATABASE_SETUP.md)
