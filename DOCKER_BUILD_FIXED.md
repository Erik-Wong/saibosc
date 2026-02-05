# Docker 构建错误已修复 ✓

## 问题

```
RUN pnpm install --frozen-lockfile:
0.701 /bin/sh: 1: pnpm: not found
```

## 已修复内容

1. ✅ 在 Dockerfile 的 `builder` 阶段添加了 pnpm 安装
2. ✅ 在 Dockerfile 的 `runner` 阶段添加了 wget（用于健康检查）
3. ✅ 优化了 docker-compose.yml 中的健康检查命令

## 快速修复

```bash
# 方式一：使用验证脚本（推荐）
./scripts/verify-docker-build.sh

# 方式二：手动重新构建
docker compose down -v
docker compose build --no-cache
docker compose up -d

# 方式三：在 1Panel 中操作
# 容器 → Compose → saibosc → 重新构建 → 重启
```

## 验证构建

```bash
# 检查容器状态
docker compose ps

# 查看日志
docker compose logs app

# 测试访问
curl http://localhost:5000/api/health
```

## 详细文档

查看完整的修复指南：[docs/docker-build-fix.md](docs/docker-build-fix.md)

## 下一步

构建成功后：

```bash
# 初始化数据库
docker compose exec -T app sh -c "pnpm drizzle-kit push:pg"

# 访问应用
open http://localhost:5000
```
