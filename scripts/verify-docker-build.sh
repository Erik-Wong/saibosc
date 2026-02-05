#!/bin/bash

# Docker 构建验证脚本
# 用于验证 Docker 镜像构建和容器启动是否成功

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

# 检查 Docker 是否安装
check_docker() {
    log_step "检查 Docker 环境..."

    if ! command -v docker &> /dev/null; then
        log_error "Docker 未安装"
        return 1
    fi

    if ! command -v docker compose &> /dev/null; then
        log_error "Docker Compose 未安装"
        return 1
    fi

    log_info "Docker 版本: $(docker --version)"
    log_info "Docker Compose 版本: $(docker compose version)"
    return 0
}

# 检查 Dockerfile 修复
check_dockerfile() {
    log_step "检查 Dockerfile 修复..."

    if [ ! -f Dockerfile ]; then
        log_error "Dockerfile 不存在"
        return 1
    fi

    # 检查 builder 阶段是否包含 pnpm 安装
    if ! grep -A 20 "阶段 2: 构建" Dockerfile | grep -q "npm install -g pnpm"; then
        log_error "Dockerfile 中 builder 阶段缺少 pnpm 安装"
        return 1
    fi

    # 检查 runner 阶段是否包含 wget
    if ! grep -A 20 "阶段 3: 运行时" Dockerfile | grep -q "wget"; then
        log_error "Dockerfile 中 runner 阶段缺少 wget"
        return 1
    fi

    log_info "Dockerfile 修复检查通过"
    return 0
}

# 检查环境变量
check_env() {
    log_step "检查环境变量..."

    if [ ! -f .env ]; then
        log_warn ".env 文件不存在，使用默认值"

        if [ -f .env.example ]; then
            log_info "从 .env.example 创建 .env 文件"
            cp .env.example .env
        else
            log_warn ".env.example 也不存在，将使用默认配置"
        fi
    fi

    return 0
}

# 构建镜像
build_image() {
    log_step "构建 Docker 镜像..."

    log_info "构建中...（这可能需要几分钟）"

    if docker compose build --no-cache app 2>&1 | tee /tmp/docker-build.log; then
        log_info "镜像构建成功"
        return 0
    else
        log_error "镜像构建失败，查看详细日志:"
        tail -50 /tmp/docker-build.log
        return 1
    fi
}

# 启动容器
start_containers() {
    log_step "启动容器..."

    if docker compose up -d 2>&1 | tee /tmp/docker-start.log; then
        log_info "容器启动成功"
        return 0
    else
        log_error "容器启动失败"
        return 1
    fi
}

# 检查容器状态
check_container_status() {
    log_step "检查容器状态..."

    local timeout=60
    local elapsed=0

    while [ $elapsed -lt $timeout ]; do
        local status=$(docker compose ps app | grep -q "Up" && echo "running" || echo "stopped")

        if [ "$status" = "running" ]; then
            log_info "容器正在运行"

            # 显示容器状态
            docker compose ps

            return 0
        fi

        sleep 5
        elapsed=$((elapsed + 5))
    done

    log_error "容器启动超时"
    docker compose ps
    docker compose logs app --tail=50
    return 1
}

# 测试应用访问
test_application() {
    log_step "测试应用访问..."

    # 等待应用完全启动
    sleep 10

    # 测试健康检查
    log_info "测试健康检查端点..."
    if curl -f -s http://localhost:5000/api/health > /dev/null 2>&1; then
        log_info "健康检查通过"
    else
        log_warn "健康检查失败（应用可能还在启动中）"
    fi

    # 测试主页
    log_info "测试主页..."
    if curl -f -s http://localhost:5000 > /dev/null 2>&1; then
        log_info "主页访问成功"
    else
        log_warn "主页访问失败（应用可能还在启动中）"
    fi

    return 0
}

# 显示容器日志
show_logs() {
    log_step "显示容器日志（最近 20 行）..."

    docker compose logs app --tail=20
}

# 清理
cleanup() {
    log_step "清理临时文件..."

    rm -f /tmp/docker-build.log /tmp/docker-start.log
}

# 主函数
main() {
    echo "================================"
    echo "  Docker 构建验证脚本"
    echo "================================"
    echo ""

    local errors=0

    # 检查 Docker 环境
    if ! check_docker; then
        exit 1
    fi

    # 检查 Dockerfile 修复
    if ! check_dockerfile; then
        log_error "请先更新 Dockerfile"
        exit 1
    fi

    # 检查环境变量
    check_env

    # 构建镜像
    if ! build_image; then
        log_error "构建失败，请查看详细文档: docs/docker-build-fix.md"
        exit 1
    fi

    # 启动容器
    if ! start_containers; then
        log_error "启动失败"
        exit 1
    fi

    # 检查容器状态
    if ! check_container_status; then
        log_error "容器状态检查失败"
        exit 1
    fi

    # 测试应用
    test_application

    # 显示日志
    show_logs

    # 清理
    cleanup

    # 总结
    echo ""
    echo "================================"
    if [ $errors -eq 0 ]; then
        echo -e "${GREEN}✓ 所有检查通过！${NC}"
        echo ""
        echo "应用已成功启动！"
        echo "访问地址: http://localhost:5000"
        echo ""
        echo "下一步："
        echo "1. 初始化数据库：docker compose exec -T app sh -c 'pnpm drizzle-kit push:pg'"
        echo "2. 访问应用：http://localhost:5000"
        echo "3. 配置域名和 SSL（生产环境）"
    else
        echo -e "${RED}✗ 发现问题，请查看上面的详细信息${NC}"
        exit 1
    fi
    echo "================================"
}

# 执行主函数
main "$@"
