#!/bin/bash

# 彻底清理 Docker 缓存并重新构建

echo "================================"
echo "  彻底清理 Docker 缓存并重新构建"
echo "================================"
echo ""

# 停止并删除容器和卷
echo "1. 停止并删除容器和卷..."
docker compose down -v 2>/dev/null || echo "没有运行的容器或卷"

# 清理构建缓存
echo ""
echo "2. 清理构建缓存..."
docker builder prune -f 2>/dev/null || echo "没有构建缓存"

# 清理所有未使用的镜像
echo ""
echo "3. 清理未使用的镜像..."
docker image prune -a -f 2>/dev/null || echo "没有未使用的镜像"

# 清理未使用的网络
echo ""
echo "4. 清理未使用的网络..."
docker network prune -f 2>/dev/null || echo "没有未使用的网络"

# 清理所有未使用的资源
echo ""
echo "5. 清理所有未使用的资源..."
docker system prune -f 2>/dev/null || echo "没有未使用的资源"

# 显示当前 Docker 状态
echo ""
echo "================================"
echo "当前 Docker 状态："
echo "================================"
docker system df

echo ""
echo "================================"
echo "开始重新构建..."
echo "================================"

# 重新构建
if docker compose build --no-cache; then
    echo ""
    echo "================================"
    echo "✓ 构建成功！"
    echo "================================"
    echo ""
    echo "下一步："
    echo "  1. 启动服务: docker compose up -d"
    echo "  2. 查看状态: docker compose ps"
    echo "  3. 查看日志: docker compose logs app"
    echo "  4. 测试访问: curl http://localhost:5000"
    echo ""
else
    echo ""
    echo "================================"
    echo "✗ 构建失败！"
    echo "================================"
    echo ""
    echo "请查看上面的错误信息"
    echo ""
    echo "常见问题："
    echo "  1. 检查 Dockerfile 语法"
    echo "  2. 检查 package.json 依赖"
    echo "  3. 检查是否有足够的磁盘空间"
    echo "  4. 查看详细文档: docs/dockerfile-missing-files-fix.md"
    echo ""
    exit 1
fi

echo "================================"
