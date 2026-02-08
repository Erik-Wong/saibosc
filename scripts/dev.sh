#!/bin/bash

# 开发服务器启动脚本

set -e

echo "🚀 启动 Next.js 开发服务器..."
echo "访问地址: http://localhost:5000"
echo "管理平台: http://localhost:5000/admin"
echo ""

# 启动 Next.js 开发服务器（在 5000 端口）
HOSTNAME=0.0.0.0 PORT=5000 pnpm dev
