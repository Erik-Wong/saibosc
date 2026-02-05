# Docker 构建错误修复指南

## 问题描述

在构建 Docker 镜像时遇到以下错误：

```
RUN pnpm install --frozen-lockfile:
0.701 /bin/sh: 1: pnpm: not found
```

## 原因分析

在 Dockerfile 的 `builder` 阶段中执行 `pnpm install` 命令时，pnpm 未安装。pnpm 只在 `deps` 阶段安装了，但 `builder` 阶段是全新的镜像，需要重新安装 pnpm。

## 解决方案

已在 Dockerfile 中添加修复：

1. 在 `builder` 阶段添加了 pnpm 安装
2. 在 `runner` 阶段添加了 wget（用于健康检查）
3. 优化了健康检查命令

## 重新构建步骤

### 方法一：完全重新构建

```bash
# 停止并删除所有容器和卷
docker compose down -v

# 清理旧镜像
docker rmi $(docker images 'saibosc*' -q) 2>/dev/null || true

# 重新构建（不使用缓存）
docker compose build --no-cache

# 启动服务
docker compose up -d
```

### 方法二：仅重新构建应用镜像

```bash
# 重新构建 app 服务
docker compose build --no-cache app

# 重启服务
docker compose up -d app
```

### 方法三：在 1Panel 中操作

1. 进入 **容器** → **Compose** 页面
2. 找到 `saibosc` Compose
3. 点击 **重新构建**
4. 构建完成后点击 **重启**

## 验证修复

### 1. 检查构建日志

```bash
docker compose logs app
```

应该看到应用正常启动，没有 pnpm 相关错误。

### 2. 检查容器状态

```bash
docker compose ps
```

所有容器状态应该为 `Up` 或 `Up (healthy)`。

### 3. 测试应用访问

```bash
# 测试健康检查
curl http://localhost:5000/api/health

# 测试主页
curl http://localhost:5000
```

## 常见问题

### 问题 1: 构建仍然失败

**解决方案：** 确保使用最新修复后的 Dockerfile

```bash
# 检查 Dockerfile 内容
cat Dockerfile | grep -A 2 "阶段 2: 构建"

# 应该看到以下内容：
# # 阶段 2: 构建
# --------------------
# FROM node:20-slim AS builder
# ...
# RUN npm install -g pnpm
```

### 问题 2: 容器无法启动

**解决方案：** 查看详细日志

```bash
docker compose logs app

# 如果是数据库连接问题，检查数据库容器
docker compose logs db
```

### 问题 3: 端口被占用

**解决方案：** 修改 docker-compose.yml 中的端口映射

```yaml
ports:
  - "5001:5000"  # 改用 5001 端口
```

## 预期构建时间

- **首次构建**: 5-10 分钟
- **后续构建**: 2-5 分钟

构建时间取决于网络速度和服务器性能。

## 下一步

构建成功后：

1. 初始化数据库
   ```bash
   docker compose exec -T app sh -c "pnpm drizzle-kit push:pg"
   ```

2. 访问应用
   ```
   http://localhost:5000
   ```

3. 配置域名和 SSL（生产环境）

## 需要帮助？

如果问题仍然存在，请：

1. 查看完整构建日志
2. 检查 Docker 版本（需要 20.10+）
3. 确保有足够的磁盘空间
4. 查看服务器资源使用情况
