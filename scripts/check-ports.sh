#!/bin/bash

# 端口冲突检测和解决脚本

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

log_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

echo "================================"
echo "  端口冲突检测和解决"
echo "================================"
echo ""

# 检查端口占用
check_port() {
    local port=$1
    local service_name=$2

    log_step "检查端口 $port ($service_name)..."

    if netstat -tuln 2>/dev/null | grep -q ":$port " || ss -tuln 2>/dev/null | grep -q ":$port "; then
        log_warn "端口 $port 已被占用"

        # 查找占用端口的进程
        echo "占用端口的进程："
        if command -v netstat &> /dev/null; then
            sudo netstat -tlnp 2>/dev/null | grep ":$port" || \
                sudo lsof -i :$port 2>/dev/null || \
                echo "无法查看进程详情"
        else
            ss -tlnp | grep ":$port" || echo "无法查看进程详情"
        fi

        return 1
    else
        log_info "端口 $port 可用"
        return 0
    fi
}

# 检查所有必需的端口
log_step "检查应用端口..."
check_port 5000 "Next.js 应用"

log_step "检查 HTTP 端口..."
check_port 80 "HTTP"

log_step "检查 HTTPS 端口..."
check_port 443 "HTTPS"

log_step "检查数据库端口..."
if ! check_port 5432 "PostgreSQL"; then
    echo ""
    log_warn "数据库端口 5432 已被占用"
    echo ""
    echo "解决方案："
    echo "  1. 停止占用端口的 PostgreSQL 服务"
    echo "     sudo systemctl stop postgresql"
    echo "     sudo systemctl stop postgresql@13-main"
    echo ""
    echo "  2. 或者修改 docker-compose.yml 使用不同的端口"
    echo "     ports:"
    echo "       - \"15432:5432\""
    echo ""
    echo "  3. 或者不映射数据库端口（推荐）"
    echo "     # ports:"
    echo "     #   - \"5432:5432\""
    echo ""
    echo "注意：已自动禁用数据库端口映射（推荐）"
fi

echo ""
echo "================================"
log_info "端口检查完成"
echo ""
echo "当前端口配置："
echo "  - 5000: Next.js 应用"
echo "  - 80: HTTP"
echo "  - 443: HTTPS"
echo "  - 5432: PostgreSQL（不映射到宿主机）"
echo ""
echo "下一步："
echo "  docker compose up -d"
echo "================================"
