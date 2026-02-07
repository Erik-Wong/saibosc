#!/bin/bash

# 清理重建脚本
# 用于清理 Docker 缓存并重新构建

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
}

log_info() {
    echo -e "${BLUE}[→]${NC} $1"
}

log_section() {
    echo ""
    echo "================================"
    echo "  $1"
    echo "================================"
    echo ""
}

# 查找项目根目录
find_project_root() {
    local current_dir=$(pwd)
    while [ "$current_dir" != "/" ]; do
        if [ -f "$current_dir/docker-compose.yml" ]; then
            echo "$current_dir"
            return 0
        fi
        current_dir=$(dirname "$current_dir")
    done
    return 1
}

PROJECT_ROOT=$(find_project_root)
if [ -z "$PROJECT_ROOT" ]; then
    log_error "未找到项目根目录（未找到 docker-compose.yml）"
    exit 1
fi

cd "$PROJECT_ROOT"

log_section "清理 Docker 缓存并重新构建"

# 显示警告
log_warn "此操作将："
echo "  1. 停止并删除所有容器"
echo "  2. 删除所有数据卷（包括数据库数据）"
echo "  3. 清理构建缓存"
echo "  4. 重新构建所有镜像"
echo ""
read -p "确认继续？(yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    log_info "操作已取消"
    exit 0
fi

# 步骤 1: 停止并删除容器和卷
log_info "停止并删除容器和卷..."
docker compose down -v 2>/dev/null || echo "没有运行的容器或卷"
log_success "容器和卷已删除"

# 步骤 2: 清理构建缓存
log_info "清理构建缓存..."
docker builder prune -f 2>/dev/null || echo "没有构建缓存"
log_success "构建缓存已清理"

# 步骤 3: 清理所有未使用的镜像
log_info "清理未使用的镜像..."
docker image prune -a -f 2>/dev/null || echo "没有未使用的镜像"
log_success "未使用的镜像已清理"

# 步骤 4: 清理所有未使用的网络
log_info "清理未使用的网络..."
docker network prune -f 2>/dev/null || echo "没有未使用的网络"
log_success "未使用的网络已清理"

# 步骤 5: 清理所有未使用的资源
log_info "清理所有未使用的资源..."
docker system prune -f 2>/dev/null || echo "没有未使用的资源"
log_success "所有未使用的资源已清理"

# 显示当前 Docker 状态
log_section "当前 Docker 状态"
docker system df

# 开始重新构建
log_section "开始重新构建"

if docker compose build --no-cache; then
    log_section "构建成功！"
    echo ""
    echo "下一步："
    echo "  1. 首次部署: bash scripts/deploy.sh init"
    echo "  2. 或者仅启动: docker compose up -d"
    echo "  3. 查看状态: docker compose ps"
    echo "  4. 查看日志: docker compose logs app"
    echo ""
else
    log_section "构建失败！"
    echo ""
    echo "常见问题："
    echo "  1. 检查 Dockerfile 语法"
    echo "  2. 检查 package.json 依赖"
    echo "  3. 检查是否有足够的磁盘空间"
    echo ""
    exit 1
fi
