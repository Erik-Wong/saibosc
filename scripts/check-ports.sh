#!/bin/bash

# 检查端口占用情况

echo "================================"
echo "  检查端口占用情况"
echo "================================"
echo ""

# 检查 80 端口
echo "检查 80 端口占用情况..."
if netstat -tuln 2>/dev/null | grep -q ":80 " || ss -tuln 2>/dev/null | grep -q ":80 "; then
    echo "✗ 80 端口已被占用"

    echo ""
    echo "占用 80 端口的进程："

    # 尝试使用 lsof（如果可用）
    if command -v lsof &> /dev/null; then
        sudo lsof -i :80 | grep LISTEN
    else
        # 使用 ss 或 netstat
        ss -tulnp | grep ":80 " || netstat -tulnp | grep ":80 "
    fi

    echo ""
    echo "可能的解决方案："
    echo "  1. 停止占用 80 端口的服务"
    echo "  2. 修改 docker-compose.yml 中的端口映射"
    echo "  3. 在 1Panel 中修改网站配置"
else
    echo "✓ 80 端口未被占用"
fi

echo ""
echo "检查 443 端口占用情况..."
if netstat -tuln 2>/dev/null | grep -q ":443 " || ss -tuln 2>/dev/null | grep -q ":443 "; then
    echo "✗ 443 端口已被占用"

    echo ""
    echo "占用 443 端口的进程："
    if command -v lsof &> /dev/null; then
        sudo lsof -i :443 | grep LISTEN
    else
        ss -tulnp | grep ":443 " || netstat -tulnp | grep ":443 "
    fi
else
    echo "✓ 443 端口未被占用"
fi

echo ""
echo "检查 5000 端口占用情况..."
if netstat -tuln 2>/dev/null | grep -q ":5000 " || ss -tuln 2>/dev/null | grep -q ":5000 "; then
    echo "✗ 5000 端口已被占用"

    echo ""
    echo "占用 5000 端口的进程："
    if command -v lsof &> /dev/null; then
        sudo lsof -i :5000 | grep LISTEN
    else
        ss -tulnp | grep ":5000 " || netstat -tulnp | grep ":5000 "
    fi
else
    echo "✓ 5000 端口未被占用"
fi

echo ""
echo "================================"
echo "检查完成"
echo "================================"
