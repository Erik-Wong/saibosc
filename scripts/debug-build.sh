#!/bin/bash

# Docker 构建调试脚本
# 用于诊断构建失败的原因

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

echo "================================"
echo "  Docker 构建调试工具"
echo "================================"
echo ""

# 检查 1: 查看 package.json
log_step "检查 package.json..."
if [ -f package.json ]; then
    log_info "✓ package.json 存在"

    # 检查 build 脚本
    if grep -q '"build"' package.json; then
        log_info "✓ build 脚本存在"
        echo ""
        echo "Build 脚本:"
        grep -A 1 '"build"' package.json | tail -1 | sed 's/^[[:space:]]*/  /'
    else
        log_error "✗ build 脚本不存在"
    fi
else
    log_error "✗ package.json 不存在"
fi
echo ""

# 检查 2: 查看 pnpm-lock.yaml
log_step "检查 pnpm-lock.yaml..."
if [ -f pnpm-lock.yaml ]; then
    log_info "✓ pnpm-lock.yaml 存在"
else
    log_error "✗ pnpm-lock.yaml 不存在"
fi
echo ""

# 检查 3: 查看 Dockerfile
log_step "检查 Dockerfile..."
if [ -f Dockerfile ]; then
    log_info "✓ Dockerfile 存在"

    # 检查 pnpm 安装
    if grep -q "npm install -g pnpm" Dockerfile; then
        log_info "✓ Dockerfile 包含 pnpm 安装"
    else
        log_error "✗ Dockerfile 缺少 pnpm 安装"
    fi
else
    log_error "✗ Dockerfile 不存在"
fi
echo ""

# 检查 4: 本地测试构建
log_step "测试本地构建（跳过 Docker）..."
log_warn "这将执行 pnpm run build，可能需要几分钟..."

if command -v pnpm &> /dev/null; then
    log_info "pnpm 已安装"
else
    log_warn "pnpm 未安装，尝试安装..."
    npm install -g pnpm
fi

# 检查依赖
log_info "检查依赖..."
if [ ! -d node_modules ]; then
    log_warn "node_modules 不存在，正在安装依赖..."
    pnpm install --frozen-lockfile
fi

# 尝试构建
log_info "尝试构建..."
if pnpm run build 2>&1 | tee /tmp/build-output.log; then
    log_info "✓ 本地构建成功"
else
    log_error "✗ 本地构建失败"
    echo ""
    echo "构建输出（最后 50 行）:"
    tail -50 /tmp/build-output.log
    echo ""
    log_warn "本地构建也失败了，这说明问题不在 Docker 配置"
    log_warn "请检查上面的错误信息"
    exit 1
fi
echo ""

# 检查 5: Docker 构建
log_step "测试 Docker 构建（仅 builder 阶段）..."
log_warn "这将构建 Docker 镜像，可能需要几分钟..."

if command -v docker &> /dev/null; then
    log_info "Docker 已安装"

    # 尝试构建 builder 阶段
    log_info "构建 builder 阶段..."
    if docker build --target builder -t saibosc:builder . 2>&1 | tee /tmp/docker-build.log; then
        log_info "✓ Docker builder 阶段构建成功"
    else
        log_error "✗ Docker builder 阶段构建失败"
        echo ""
        echo "Docker 构建输出（最后 50 行）:"
        tail -50 /tmp/docker-build.log
        echo ""
        log_warn "请查看完整的错误日志:"
        echo "  cat /tmp/docker-build.log"
        exit 1
    fi
else
    log_warn "Docker 未安装，跳过 Docker 构建测试"
fi
echo ""

# 总结
echo "================================"
log_info "诊断完成"
echo ""
echo "如果所有检查都通过，尝试重新构建:"
echo "  docker compose build --no-cache"
echo ""
echo "如果构建失败，查看完整日志:"
echo "  docker compose build --no-cache 2>&1 | tee build.log"
echo "================================"
