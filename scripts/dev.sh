#!/bin/bash

# 开发环境启动脚本

echo "Starting development server..."

# 检查 node_modules 是否存在
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    pnpm install
fi

# 启动 Next.js 开发服务器（使用 5000 端口）
HOSTNAME=0.0.0.0 PORT=5000 pnpm run dev
