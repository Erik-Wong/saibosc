#!/bin/bash

# 清理 Docker 构建缓存并重新构建

echo "================================"
echo "  清理 Docker 缓存并重新构建"
echo "================================"
echo ""

# 停止所有容器
echo "1. 停止容器..."
docker compose down -v 2>/dev/null || echo "没有运行的容器"

# 清理构建缓存
echo ""
echo "2. 清理构建缓存..."
docker builder prune -f 2>/dev/null || echo "没有构建缓存"

# 清理悬空镜像
echo ""
echo "3. 清理悬空镜像..."
docker image prune -f 2>/dev/null || echo "没有悬空镜像"

# 重新构建
echo ""
echo "4. 重新构建镜像..."
echo "================================"
docker compose build --no-cache

echo ""
echo "================================"
echo "构建完成！"
echo ""
echo "下一步："
echo "  docker compose up -d"
echo "  docker compose exec -T app sh -c 'pnpm drizzle-kit push:pg'"
echo "================================"
