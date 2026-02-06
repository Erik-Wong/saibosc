#!/bin/bash

# 端口冲突修复脚本

echo "================================"
echo "  端口冲突修复工具"
echo "================================"
echo ""

# 检查端口占用
echo "1. 检查端口占用情况..."
if sudo lsof -i :80 2>/dev/null | grep -q LISTEN; then
    echo "✗ 80 端口被以下服务占用："
    sudo lsof -i :80 | grep LISTEN
    echo ""

    # 尝试识别服务
    service=$(sudo lsof -i :80 | grep LISTEN | awk '{print $1}' | head -1)

    echo "检测到服务: $service"
    echo ""
    read -p "是否停止此服务？(y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "停止服务..."
        if [ "$service" = "nginx" ]; then
            sudo systemctl stop nginx
            echo "✓ Nginx 已停止"
        elif [ "$service" = "httpd" ] || [ "$service" = "apache2" ]; then
            sudo systemctl stop apache2 2>/dev/null || sudo systemctl stop httpd 2>/dev/null
            echo "✓ Apache 已停止"
        elif [ "$service" = "openresty" ]; then
            sudo systemctl stop openresty
            echo "✓ OpenResty 已停止"
        else
            echo "无法自动停止 $service"
            echo "请手动停止："
            echo "  sudo systemctl stop $service"
        fi
    else
        echo "用户取消操作"
        echo ""
        echo "其他解决方案："
        echo "  1. 修改 docker-compose.yml 中的端口映射"
        echo "  2. 使用 1Panel 的反向代理功能"
        echo "  3. 手动停止占用端口的服务"
        exit 0
    fi
else
    echo "✓ 80 端口未被占用"
fi

echo ""
echo "2. 验证端口状态..."
sleep 2
if sudo lsof -i :80 2>/dev/null | grep -q LISTEN; then
    echo "✗ 80 端口仍被占用，请手动处理"
    exit 1
else
    echo "✓ 80 端口已释放"
fi

echo ""
echo "3. 启动 Docker 容器..."
docker compose up -d

echo ""
echo "4. 检查容器状态..."
sleep 3
docker compose ps

echo ""
echo "================================"
echo "修复完成！"
echo "================================"
echo ""
echo "如果容器启动失败，请查看日志："
echo "  docker compose logs"
echo ""
echo "如果需要使用 1Panel 反向代理，请参考："
echo "  docs/port-conflict-fix.md"
echo "================================"
