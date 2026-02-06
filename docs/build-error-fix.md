# Docker 构建错误诊断和修复指南

## 错误信息

```
ERROR [app builder 8/8] RUN pnpm run build
```

这个错误发生在构建阶段的最后一步，说明 Docker 环境已经准备好，但构建应用时失败了。

## 诊断步骤

### 步骤 1: 查看完整错误日志

```bash
# 重新构建并保存日志
docker compose build --no-cache 2>&1 | tee build.log

# 查看日志末尾的错误信息
tail -100 build.log
```

### 步骤 2: 使用调试脚本

```bash
./scripts/debug-build.sh
```

这个脚本会：
- 检查 package.json 配置
- 测试本地构建
- 测试 Docker 构建
- 显示详细的错误信息

### 步骤 3: 查看具体错误类型

查看 build.log 文件，查找以下关键词：

#### 错误类型 1: 内存不足

```
FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory
```

**解决方案：**

```yaml
# 在 docker-compose.yml 的 app 服务中添加内存限制
app:
  # ...
  deploy:
    resources:
      limits:
        cpus: '2.0'
        memory: 2G  # 增加内存限制
```

或者在 Dockerfile 中增加 Node.js 内存：

```dockerfile
# 在 builder 阶段之前添加
ENV NODE_OPTIONS="--max-old-space-size=4096"
```

#### 错误类型 2: TypeScript 编译错误

```
Type error: Cannot find name 'xxx'
```

**解决方案：**

```bash
# 本地测试 TypeScript 编译
npx tsc --noEmit

# 修复类型错误后重新构建
```

#### 错误类型 3: 依赖问题

```
Cannot find module 'xxx'
```

**解决方案：**

```bash
# 检查 package.json
cat package.json | grep dependencies

# 确保所有依赖都已安装
pnpm install --frozen-lockfile
```

#### 错误类型 4: Next.js 配置问题

```
Error: Next.js configuration error
```

**解决方案：**

检查 `next.config.ts` 文件：

```bash
cat next.config.ts
```

#### 错误类型 5: 缺少文件

```
Module not found: Can't resolve './xxx'
```

**解决方案：**

检查项目结构，确保所有引用的文件都存在。

## 常见修复方案

### 方案 1: 增加内存限制（最常见）

修改 `docker-compose.yml`:

```yaml
app:
  build:
    context: .
    dockerfile: Dockerfile
    target: runner
    args:
      NODE_ENV: production
  # ...
  deploy:
    resources:
      limits:
        cpus: '2.0'
        memory: 2G  # 增加到 2GB
```

### 方案 2: 修改 Dockerfile 添加内存参数

编辑 `Dockerfile`，在构建阶段添加：

```dockerfile
# --------------------
# 阶段 2: 构建
# --------------------
FROM node:20-slim AS builder

# 添加内存限制
ENV NODE_OPTIONS="--max-old-space-size=4096"

# 安装构建依赖
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# ... 其他配置
```

### 方案 3: 清理并重新构建

```bash
# 停止并删除所有容器
docker compose down -v

# 清理 Docker 缓存
docker system prune -a

# 重新构建
docker compose build --no-cache --progress=plain
```

### 方案 4: 检查 next.config.ts

确保 `next.config.ts` 包含必要的配置：

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  // 其他配置...
};

export default nextConfig;
```

## 快速测试

### 测试 1: 本地构建

```bash
# 安装依赖
pnpm install

# 本地构建
pnpm build
```

如果本地构建成功，说明代码没问题，问题出在 Docker 配置。

### 测试 2: 分步构建

```bash
# 只构建到 builder 阶段
docker build --target builder -t test:builder .

# 查看 builder 镜像
docker images test:builder

# 进入 builder 镜像检查
docker run --rm -it test:builder sh
ls -la /app
```

## 推荐的完整修复流程

1. **运行调试脚本**
   ```bash
   ./scripts/debug-build.sh
   ```

2. **查看详细日志**
   ```bash
   docker compose build --no-cache 2>&1 | tee build.log
   tail -100 build.log
   ```

3. **根据错误类型选择解决方案**

4. **修改配置文件**（Dockerfile 或 docker-compose.yml）

5. **重新构建**
   ```bash
   docker compose build --no-cache
   ```

## 获取帮助

如果问题仍未解决，请提供以下信息：

1. **完整的错误日志**
   ```bash
   cat build.log
   ```

2. **系统信息**
   ```bash
   docker --version
   docker compose version
   free -h
   ```

3. **项目信息**
   ```bash
   cat package.json
   ```

## 相关文档

- [Next.js 部署文档](https://nextjs.org/docs/deployment)
- [Docker 多阶段构建](https://docs.docker.com/build/building/multi-stage/)
- [Node.js 内存管理](https://nodejs.org/en/docs/guides/simple-profiling/)

## 常见问题 FAQ

### Q: 构建总是失败，但本地可以成功

A: 通常是 Docker 容器的内存限制问题，增加内存限制即可。

### Q: 构建需要很长时间

A: 这是正常的，首次构建可能需要 10-15 分钟。

### Q: 可以跳过构建步骤吗？

A: 不可以，构建是必要的步骤，用于生成优化的生产代码。

### Q: 如何加速构建？

A: 使用 Docker 缓存层，不要每次都使用 `--no-cache`。

### Q: 构建成功但应用无法启动

A: 检查运行时配置，查看容器日志：
   ```bash
   docker compose logs app
   ```
