#!/bin/bash

# 赛博生成 - 一键部署脚本
# 用于快速部署应用到 Docker 环境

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

# 检查 Docker 环境
if ! command -v docker &> /dev/null; then
    log_error "Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! docker compose version &> /dev/null; then
    log_error "Docker Compose 未安装"
    exit 1
fi

# 显示使用说明
if [ "$1" = "help" ] || [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    cat << EOF
赛博生成 - 一键部署脚本

用法: bash scripts/deploy.sh [命令]

命令:
    init        首次部署，初始化环境
    up          启动所有服务
    down        停止所有服务
    restart     重启所有服务
    logs        查看日志
    status      查看服务状态
    help        显示帮助信息

示例:
    bash scripts/deploy.sh init    # 首次部署
    bash scripts/deploy.sh up      # 启动服务
    bash scripts/deploy.sh logs    # 查看日志

EOF
    exit 0
fi

# 根据命令执行操作
case "${1:-init}" in
    init)
        log_section "首次部署初始化"

        # 检查必要文件
        log_info "检查必要文件..."
        required_files=("Dockerfile" "docker-compose.yml" ".env.example" "database.config.json" "docker/postgres/init/init.sql")
        for file in "${required_files[@]}"; do
            if [ -f "$file" ]; then
                log_success "$file"
            else
                log_error "$file 不存在"
                exit 1
            fi
        done

        # 创建 .env 文件
        if [ ! -f .env ]; then
            log_info "创建 .env 文件..."
            cp .env.example .env
            log_success "已创建 .env 文件"
            log_warn "请修改 .env 文件中的 DB_PASSWORD 和 SITE_URL"
        else
            log_success ".env 文件已存在"
        fi

        # 创建必要目录
        log_info "创建必要目录..."
        mkdir -p logs/app logs/nginx docker/nginx/ssl
        log_success "目录创建完成"

        # 启动数据库
        log_section "启动数据库"
        docker compose up -d db
        log_info "等待数据库启动（20秒）..."
        for i in {20..1}; do
            echo -ne "\r    $i 秒"
            sleep 1
        done
        echo -e "\r    0 秒\n"

        # 检查数据库健康状态
        log_info "检查数据库健康状态..."
        max_attempts=10
        attempt=1
        while [ $attempt -le $max_attempts ]; do
            if docker compose exec -T db pg_isready -U saibosc_user -d website_sbsc 2>&1 | grep -q "accepting connections"; then
                log_success "数据库已就绪"
                break
            fi
            if [ $attempt -eq $max_attempts ]; then
                log_error "数据库启动超时"
                exit 1
            fi
            sleep 3
            ((attempt++))
        done

        # 启动应用
        log_section "启动应用"
        docker compose up -d app nginx
        log_info "等待应用启动（15秒）..."
        for i in {15..1}; do
            echo -ne "\r    $i 秒"
            sleep 1
        done
        echo -e "\r    0 秒\n"

        log_section "部署完成"
        docker compose ps
        echo ""
        echo "访问地址："
        echo "  主站: http://localhost"
        echo "  管理平台: http://localhost/admin"
        echo ""
        echo "常用命令："
        echo "  查看日志: bash scripts/deploy.sh logs"
        echo "  查看状态: bash scripts/deploy.sh status"
        echo "  停止服务: bash scripts/deploy.sh down"
        echo ""
        ;;

    up)
        log_section "启动服务"
        docker compose up -d
        log_success "服务已启动"
        docker compose ps
        ;;

    down)
        log_section "停止服务"
        docker compose down
        log_success "服务已停止"
        ;;

    restart)
        log_section "重启服务"
        docker compose restart
        log_success "服务已重启"
        docker compose ps
        ;;

    logs)
        log_info "查看日志（按 Ctrl+C 退出）..."
        docker compose logs -f
        ;;

    status)
        log_section "服务状态"
        docker compose ps
        echo ""
        log_info "服务健康检查："
        docker compose ps
        ;;

    *)
        log_error "未知命令: $1"
        log_info "使用 'bash scripts/deploy.sh help' 查看帮助"
        exit 1
        ;;
esac
