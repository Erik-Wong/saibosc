# 构建脚本缺失错误已修复 ✓

## 问题描述

```
Failed to solve: process "/bin/sh -c pnpm run build" did not complete successfully: exit code: 1
```

## 根本原因

`package.json` 中的 `build` 脚本引用了不存在的文件：

```json
{
  "scripts": {
    "build": "bash ./scripts/build.sh"  // ❌ 文件不存在
  }
}
```

该脚本在之前的清理过程中被删除了，导致 Docker 构建时找不到构建脚本。

## 修复内容

### 1. 修复 package.json 中的构建脚本

**修改前：**
```json
{
  "scripts": {
    "build": "bash ./scripts/build.sh",
    "dev": "bash ./scripts/dev.sh",
    "start": "bash ./scripts/start.sh"
  }
}
```

**修改后：**
```json
{
  "scripts": {
    "build": "next build",
    "dev": "next dev",
    "start": "node .next/standalone/server.js"
  }
}
```

### 2. 添加 Docker 部署必需配置

在 `next.config.ts` 中添加了 `output: 'standalone'` 配置：

```typescript
const nextConfig: NextConfig = {
  output: 'standalone',  // ← 添加这行
  // ... 其他配置
};
```

这个配置对于 Docker 部署是必需的，它会：
- 生成优化的服务器输出
- 包含运行所需的所有文件
- 创建独立的可执行文件

## 重新构建

现在可以重新构建了：

```bash
# 清理旧的构建
docker compose down -v
docker system prune -a -f

# 重新构建
docker compose build --no-cache

# 启动服务
docker compose up -d
```

## 验证修复

### 1. 测试本地构建

```bash
# 安装依赖
pnpm install

# 测试构建
pnpm build
```

### 2. 测试 Docker 构建

```bash
# 查看 Docker 构建日志
docker compose build --no-cache 2>&1 | tee build.log

# 查看构建结果
ls -la .next/standalone/
```

预期输出应该包含：
- `node_modules/` - 必要的依赖
- `server.js` - 服务器文件
- `static/` - 静态资源

### 3. 验证应用启动

```bash
# 启动容器
docker compose up -d

# 检查容器状态
docker compose ps

# 查看日志
docker compose logs app

# 测试访问
curl http://localhost:5000
```

## Dockerfile 说明

修改后的 Dockerfile 使用标准的 Next.js 构建流程：

```dockerfile
# 阶段 1: 依赖安装
FROM node:20-slim AS deps
# 安装 pnpm 和依赖

# 阶段 2: 构建
FROM node:20-slim AS builder
# 安装 pnpm
# 复制依赖
# 运行 next build  ← 使用标准的 Next.js 构建

# 阶段 3: 运行时
FROM node:20-slim AS runner
# 复制 .next/standalone 输出
# 运行 server.js
```

## 为什么需要这些修改？

### 1. 为什么不用 shell 脚本？

- **简单性**: 直接使用 Next.js 命令更简单
- **兼容性**: 在 Docker 环境中更可靠
- **标准**: 符合 Next.js 官方推荐
- **跨平台**: 不依赖 bash

### 2. 为什么需要 output: 'standalone'？

- **优化**: 只包含运行所需的文件
- **性能**: 更快的启动时间
- **大小**: 更小的镜像体积
- **标准**: Next.js 官方推荐的部署方式

## 下一步

1. **重新构建镜像**
   ```bash
   docker compose build --no-cache
   ```

2. **初始化数据库**
   ```bash
   docker compose exec -T app sh -c "pnpm drizzle-kit push:pg"
   ```

3. **访问应用**
   ```bash
   curl http://localhost:5000
   ```

## 故障排查

### 如果构建仍然失败

1. **查看完整日志**
   ```bash
   docker compose build --no-cache 2>&1 | tee build.log
   tail -100 build.log
   ```

2. **检查内存**
   ```bash
   free -h
   ```

3. **增加 Docker 内存限制**
   ```yaml
   # 在 docker-compose.yml 中
   app:
     deploy:
       resources:
         limits:
           memory: 2G
   ```

### 如果应用无法启动

1. **查看容器日志**
   ```bash
   docker compose logs app
   ```

2. **检查 .next/standalone 是否生成**
   ```bash
   ls -la .next/standalone/
   ```

3. **手动测试启动**
   ```bash
   node .next/standalone/server.js
   ```

## 相关文档

- [Next.js Output Configuration](https://nextjs.org/docs/app/api-reference/next-config-js/output)
- [Next.js Docker Deployment](https://nextjs.org/docs/deployment#docker-image)
- [Next.js Standalone Output](https://nextjs.org/docs/app/building-your-application/deploying#minimal-docker-image)
