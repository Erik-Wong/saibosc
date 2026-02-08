#!/bin/bash

# 构建脚本 - 构建生产版本

set -e

echo "🏗️  构建生产版本..."
pnpm run build

echo "✅ 构建完成"
