#!/bin/bash

# Nginx 配置切换脚本
# 用于在 HTTP 和 HTTPS 配置之间切换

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

# 检查参数
if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    echo "用法: bash scripts/switch-nginx-mode.sh [模式]"
    echo ""
    echo "模式："
    echo "  http    - 切换到 HTTP 模式（适合开发/测试环境）"
    echo "  https   - 切换到 HTTPS 模式（适合生产环境，需要 SSL 证书）"
    echo ""
    echo "注意："
    echo "  - HTTPS 模式需要先配置 SSL 证书文件"
    echo "  - 切换后会自动重启 Nginx 服务"
    exit 0
fi

MODE=${1:-http}

if [ "$MODE" != "http" ] && [ "$MODE" != "https" ]; then
    log_error "无效的模式，请使用 'http' 或 'https'"
    exit 1
fi

log_section "切换 Nginx 配置模式"

if [ "$MODE" = "http" ]; then
    log_info "切换到 HTTP 模式..."

    if [ ! -f docker/nginx/conf.d/saibosc.conf ]; then
        log_error "HTTP 配置文件不存在：docker/nginx/conf.d/saibosc.conf"
        exit 1
    fi

    log_success "配置文件已存在"
else
    log_info "切换到 HTTPS 模式..."

    if [ ! -f docker/nginx/conf.d/saibosc.https.conf.backup ]; then
        log_error "HTTPS 配置备份文件不存在"
        exit 1
    fi

    # 检查 SSL 证书
    if [ ! -f docker/nginx/ssl/fullchain.pem ] || [ ! -f docker/nginx/ssl/privkey.pem ]; then
        log_warn "警告：未检测到 SSL 证书文件"
        log_warn "HTTPS 模式需要以下文件："
        log_warn "  - docker/nginx/ssl/fullchain.pem"
        log_warn "  - docker/nginx/ssl/privkey.pem"
        echo ""
        read -p "是否继续？(y/N) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            log_info "已取消"
            exit 0
        fi
    fi

    # 复制 HTTPS 配置
    cp docker/nginx/conf.d/saibosc.https.conf.backup docker/nginx/conf.d/saibosc.conf
    log_success "已切换到 HTTPS 配置"
fi

# 重启 Nginx
log_info "重启 Nginx 服务..."
docker compose restart nginx

log_success "Nginx 已重启"
echo ""
log_success "当前模式：$MODE"
log_success "访问地址："
if [ "$MODE" = "http" ]; then
    echo "  - http://localhost"
else
    echo "  - https://localhost"
fi
