#!/bin/bash

# Docker 部署脚本
# 用于快速部署应用到 Docker 环境

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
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

# 检查函数
check_command() {
    if ! command -v $1 &> /dev/null; then
        log_error "$1 未安装"
        return 1
    fi
    return 0
}

# 显示帮助信息
show_help() {
    cat << EOF
Docker 部署脚本

用法: $0 [选项]

选项:
    install     安装 Docker 和 Docker Compose
    deploy      部署应用
    update      更新应用
    stop        停止所有服务
    start       启动所有服务
    restart     重启所有服务
    logs        查看日志
    backup      备份数据库
    restore     恢复数据库
    health      健康检查
    cleanup     清理资源
    help        显示帮助信息

示例:
    $0 install    # 首次使用，安装 Docker
    $0 deploy     # 部署应用
    $0 logs       # 查看日志

EOF
}

# 安装 Docker
install_docker() {
    log_step "开始安装 Docker..."

    # 检查是否已安装
    if check_command docker; then
        log_warn "Docker 已安装，跳过安装"
        return 0
    fi

    # 检测操作系统
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        OS=$ID
    else
        log_error "无法检测操作系统"
        exit 1
    fi

    log_info "检测到操作系统: $OS"

    # 根据操作系统安装 Docker
    case $OS in
        ubuntu|debian)
            log_info "安装 Docker (Ubuntu/Debian)..."

            # 更新包索引
            sudo apt-get update

            # 安装依赖
            sudo apt-get install -y \
                ca-certificates \
                curl \
                gnupg \
                lsb-release

            # 添加 Docker 官方 GPG key
            sudo mkdir -p /etc/apt/keyrings
            curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

            # 设置仓库
            echo \
              "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
              $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

            # 安装 Docker
            sudo apt-get update
            sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

            # 启动 Docker
            sudo systemctl start docker
            sudo systemctl enable docker
            ;;

        centos|rhel|fedora)
            log_info "安装 Docker (CentOS/RHEL)..."

            # 安装依赖
            sudo yum install -y yum-utils

            # 添加 Docker 仓库
            sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo

            # 安装 Docker
            sudo yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

            # 启动 Docker
            sudo systemctl start docker
            sudo systemctl enable docker
            ;;

        *)
            log_error "不支持的操作系统: $OS"
            log_info "请手动安装 Docker: https://docs.docker.com/get-docker/"
            exit 1
            ;;
    esac

    # 配置用户权限
    log_info "配置 Docker 用户权限..."
    sudo usermod -aG docker $USER

    # 验证安装
    if check_command docker; then
        log_info "Docker 安装成功"
        docker --version
    else
        log_error "Docker 安装失败"
        exit 1
    fi

    log_info "安装完成！请运行 'newgrp docker' 或重新登录以应用用户组更改"
}

# 部署应用
deploy() {
    log_step "开始部署应用..."

    # 检查 Docker 是否安装
    if ! check_command docker; then
        log_error "Docker 未安装，请先运行 '$0 install'"
        exit 1
    fi

    # 检查环境变量文件
    if [ ! -f .env ]; then
        log_warn ".env 文件不存在，从 .env.production.example 创建"
        cp .env.production.example .env

        log_warn "请编辑 .env 文件，配置必要的环境变量"
        read -p "是否现在编辑 .env 文件？(y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            ${EDITOR:-nano} .env
        fi
    fi

    # 创建必要目录
    log_info "创建必要的目录..."
    mkdir -p logs/app logs/nginx backups docker/nginx/ssl
    chmod -R 755 logs

    # 构建镜像
    log_info "构建 Docker 镜像..."
    docker compose build

    # 启动服务
    log_info "启动服务..."
    docker compose up -d

    # 等待服务启动
    log_info "等待服务启动..."
    sleep 10

    # 初始化数据库
    log_info "初始化数据库..."
    docker compose exec -T app sh -c "pnpm drizzle-kit push:pg" || log_warn "数据库初始化失败，请检查日志"

    # 显示服务状态
    log_info "服务状态："
    docker compose ps

    log_info "部署完成！"
    log_info "应用访问地址: http://localhost"
    log_info "查看日志: $0 logs"
}

# 更新应用
update() {
    log_step "开始更新应用..."

    # 拉取最新代码
    log_info "拉取最新代码..."
    git pull origin production || log_warn "无法拉取代码，请检查 Git 配置"

    # 重新构建
    log_info "重新构建镜像..."
    docker compose build

    # 重启服务
    log_info "重启服务..."
    docker compose up -d

    log_info "更新完成！"
}

# 停止服务
stop() {
    log_step "停止所有服务..."
    docker compose down
    log_info "服务已停止"
}

# 启动服务
start() {
    log_step "启动所有服务..."
    docker compose up -d
    log_info "服务已启动"
}

# 重启服务
restart() {
    log_step "重启所有服务..."
    docker compose restart
    log_info "服务已重启"
}

# 查看日志
logs() {
    log_step "查看日志 (Ctrl+C 退出)..."
    docker compose logs -f
}

# 备份数据库
backup() {
    log_step "备份数据库..."

    # 创建备份目录
    mkdir -p backups

    # 备份数据库
    local backup_file="backups/backup_$(date +%Y%m%d_%H%M%S).sql"
    log_info "备份数据库到 $backup_file..."

    docker compose exec -T db pg_dump -U saibosc_user website_sbsc > $backup_file

    if [ $? -eq 0 ]; then
        log_info "备份成功: $backup_file"
        ls -lh $backup_file
    else
        log_error "备份失败"
        exit 1
    fi
}

# 恢复数据库
restore() {
    log_step "恢复数据库..."

    # 列出备份文件
    log_info "可用的备份文件:"
    ls -lt backups/*.sql 2>/dev/null || { log_error "没有找到备份文件"; exit 1; }

    # 选择备份文件
    read -p "请输入要恢复的备份文件路径: " backup_file

    if [ ! -f "$backup_file" ]; then
        log_error "文件不存在: $backup_file"
        exit 1
    fi

    # 确认恢复
    read -p "确认恢复数据库？这将覆盖现有数据！(y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log_warn "已取消恢复"
        exit 0
    fi

    # 恢复数据库
    log_info "恢复数据库..."
    docker compose exec -T db psql -U saibosc_user website_sbsc < $backup_file

    if [ $? -eq 0 ]; then
        log_info "恢复成功"
    else
        log_error "恢复失败"
        exit 1
    fi
}

# 健康检查
health() {
    log_step "执行健康检查..."

    errors=0

    # 检查容器状态
    echo -n "检查容器状态: "
    if docker compose ps | grep -q "Up"; then
        echo -e "${GREEN}✓ 正常${NC}"
    else
        echo -e "${RED}✗ 异常${NC}"
        docker compose ps
        ((errors++))
    fi

    # 检查应用健康
    echo -n "检查应用健康: "
    if curl -sf http://localhost/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 正常${NC}"
    else
        echo -e "${RED}✗ 异常${NC}"
        ((errors++))
    fi

    # 检查数据库连接
    echo -n "检查数据库连接: "
    if docker compose exec -T db pg_isready -U saibosc_user > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 正常${NC}"
    else
        echo -e "${RED}✗ 异常${NC}"
        ((errors++))
    fi

    # 检查磁盘空间
    echo -n "检查磁盘空间: "
    local disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ "$disk_usage" -lt 80 ]; then
        echo -e "${GREEN}✓ 使用率 $disk_usage%${NC}"
    else
        echo -e "${YELLOW}⚠ 使用率 $disk_usage%${NC}"
    fi

    # 总结
    echo ""
    if [ $errors -eq 0 ]; then
        echo -e "${GREEN}所有检查通过！系统运行正常。${NC}"
        exit 0
    else
        echo -e "${RED}发现 $errors 个问题，请查看上面的详细信息。${NC}"
        exit 1
    fi
}

# 清理资源
cleanup() {
    log_step "清理 Docker 资源..."

    log_info "清理未使用的镜像..."
    docker image prune -a

    log_info "清理未使用的容器..."
    docker container prune

    log_info "清理未使用的卷..."
    docker volume prune

    log_info "清理完成！"
}

# 主函数
main() {
    case "${1:-help}" in
        install)
            install_docker
            ;;
        deploy)
            deploy
            ;;
        update)
            update
            ;;
        stop)
            stop
            ;;
        start)
            start
            ;;
        restart)
            restart
            ;;
        logs)
            logs
            ;;
        backup)
            backup
            ;;
        restore)
            restore
            ;;
        health)
            health
            ;;
        cleanup)
            cleanup
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            log_error "未知命令: $1"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"
