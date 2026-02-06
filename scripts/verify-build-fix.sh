#!/bin/bash

# 快速修复验证脚本
# 验证构建脚本修复是否成功

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
}

echo "================================"
echo "  构建脚本修复验证"
echo "================================"
echo ""

errors=0

# 1. 检查 package.json
echo "检查 package.json..."
if grep -q '"build": "next build"' package.json; then
    log_info "package.json build 脚本正确"
else
    log_error "package.json build 脚本错误"
    ((errors++))
fi

# 2. 检查 next.config.ts
echo ""
echo "检查 next.config.ts..."
if grep -q "output: 'standalone'" next.config.ts; then
    log_info "next.config.ts 包含 standalone 配置"
else
    log_error "next.config.ts 缺少 standalone 配置"
    ((errors++))
fi

# 3. 测试本地构建
echo ""
echo "测试本地构建..."

# 检查并安装 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "pnpm 未安装，正在安装..."
    npm install -g pnpm
fi

if [ -d node_modules ]; then
    log_info "依赖已安装"
else
    log_warn "依赖未安装，正在安装..."
    pnpm install --frozen-lockfile
fi

echo "正在构建..."
if pnpm build 2>&1 | tee /tmp/build-test.log; then
    log_info "本地构建成功"
else
    log_error "本地构建失败"
    tail -20 /tmp/build-test.log
    ((errors++))
fi

# 4. 检查构建输出
echo ""
echo "检查构建输出..."
if [ -d .next/standalone ]; then
    log_info ".next/standalone 目录存在"
    if [ -f .next/standalone/server.js ]; then
        log_info "server.js 文件存在"
    else
        log_error "server.js 文件不存在"
        ((errors++))
    fi
else
    log_error ".next/standalone 目录不存在"
    ((errors++))
fi

# 总结
echo ""
echo "================================"
if [ $errors -eq 0 ]; then
    log_info "所有检查通过！"
    echo ""
    echo "可以继续 Docker 构建："
    echo "  docker compose build --no-cache"
else
    log_error "发现 $errors 个问题"
    echo ""
    echo "请查看修复文档: docs/build-script-fix.md"
fi
echo "================================"
