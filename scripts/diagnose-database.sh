#!/bin/bash

# 数据库连接问题诊断脚本

echo "================================"
echo "  数据库连接诊断工具"
echo "================================"
echo ""

errors=0

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
    ((errors++))
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
}

log_step() {
    echo -e "${BLUE}[→]${NC} $1"
}

# 检查 1: 数据库容器状态
echo "================================"
echo "1. 检查数据库容器"
echo "================================"

if docker compose ps db | grep -q "Up"; then
    log_info "数据库容器正在运行"

    # 获取容器 ID
    db_container=$(docker compose ps -q db)

    # 检查健康状态
    health_status=$(docker inspect --format='{{.State.Health.Status}}' $db_container 2>/dev/null || echo "none")
    if [ "$health_status" = "healthy" ]; then
        log_info "数据库健康检查通过"
    else
        log_warn "数据库健康状态: $health_status"
    fi

    # 查看启动时间
    started=$(docker inspect --format='{{.State.StartedAt}}' $db_container | cut -d'T' -f2 | cut -d'.' -f1)
    log_info "数据库启动时间: $started"

else
    log_error "数据库容器未运行"

    # 尝试启动
    echo ""
    read -p "是否启动数据库容器？(y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "启动数据库容器..."
        docker compose up -d db
        sleep 10
    else
        exit 1
    fi
fi
echo ""

# 检查 2: 数据库连接测试
echo "================================"
echo "2. 测试数据库连接"
echo "================================"

if docker compose ps db | grep -q "Up"; then
    log_step "测试 PostgreSQL 连接"

    # 测试 pg_isready
    if docker compose exec -T db pg_isready -U saibosc_user -d website_sbsc 2>&1 | grep -q "accepting connections"; then
        log_info "PostgreSQL 接受连接"
    else
        log_error "PostgreSQL 拒绝连接"
        docker compose logs db --tail=20
    fi

    # 尝试连接并执行查询
    log_step "测试数据库查询"
    result=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT 1;" 2>&1)
    if echo "$result" | grep -q "1"; then
        log_info "数据库查询成功"
    else
        log_error "数据库查询失败"
        echo "错误信息:"
        echo "$result" | head -10
    fi
else
    log_error "数据库容器未运行，跳过连接测试"
fi
echo ""

# 检查 3: 数据库配置
echo "================================"
echo "3. 检查数据库配置"
echo "================================"

log_step "检查环境变量配置"
if [ -f .env ]; then
    echo "读取 .env 文件..."
    PG_HOST=$(grep "^PG_HOST=" .env | cut -d'=' -f2)
    PG_PORT=$(grep "^PG_PORT=" .env | cut -d'=' -f2)
    PG_DATABASE=$(grep "^PG_DATABASE=" .env | cut -d'=' -f2)
    PG_USER=$(grep "^PG_USER=" .env | cut -d'=' -f2)
    PG_PASSWORD=$(grep "^PG_PASSWORD=" .env | cut -d'=' -f2)

    echo "  PG_HOST: ${PG_HOST:-未设置}"
    echo "  PG_PORT: ${PG_PORT:-未设置}"
    echo "  PG_DATABASE: ${PG_DATABASE:-未设置}"
    echo "  PG_USER: ${PG_USER:-未设置}"
    echo "  PG_PASSWORD: ${PG_PASSWORD:-******}"

    if [ "$PG_HOST" = "db" ] && [ "$PG_DATABASE" = "website_sbsc" ]; then
        log_info "环境变量配置正确"
    else
        log_warn "环境变量可能配置不正确"
    fi
else
    log_warn ".env 文件不存在，使用 docker-compose.yml 中的默认配置"
fi

log_step "检查 docker-compose.yml 配置"
if grep -A 5 "environment:" docker-compose.yml | grep -q "PG_HOST: db"; then
    log_info "docker-compose.yml 配置正确"
else
    log_warn "docker-compose.yml 中 PG_HOST 配置可能有问题"
fi
echo ""

# 检查 4: 数据库表
echo "================================"
echo "4. 检查数据库表"
echo "================================"

if docker compose ps db | grep -q "Up"; then
    log_step "列出所有数据库表"
    tables=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1)

    if echo "$tables" | grep -q "consultations\|website_sections\|theme_settings"; then
        log_info "数据库表存在"

        echo ""
        echo "表列表:"
        echo "$tables" | grep -v "Did not find" | grep -v "^$"

        # 统计表数量
        table_count=$(echo "$tables" | grep -c "consultations\|website_sections\|theme_settings" || echo "0")
        log_info "发现 $table_count 张业务表"
    else
        log_error "数据库表不存在"
        echo ""
        echo "当前表列表:"
        echo "$tables"
        echo ""
        echo "需要初始化数据库表"
    fi
else
    log_error "数据库容器未运行，跳过表检查"
fi
echo ""

# 检查 5: 应用连接
echo "================================"
echo "5. 测试应用连接数据库"
echo "================================"

if docker compose ps app | grep -q "Up"; then
    log_step "检查应用环境变量"

    app_env=$(docker compose exec -T app env | grep "^PG_")
    echo "$app_env" | head -5
    echo "  ..."

    # 检查应用日志中的数据库连接信息
    log_step "检查应用日志中的数据库连接"
    db_errors=$(docker compose logs app 2>&1 | grep -i "database\|pg\|connection" | tail -10)

    if [ -n "$db_errors" ]; then
        echo "数据库相关日志（最近 10 条）:"
        echo "$db_errors"

        if echo "$db_errors" | grep -i "error\|failed\|cannot connect"; then
            log_error "应用日志中包含数据库连接错误"
        fi
    else
        log_info "应用日志中未发现数据库错误"
    fi
else
    log_error "应用容器未运行，跳过应用连接检查"
fi
echo ""

# 检查 6: 网络连接
echo "================================"
echo "6. 检查网络连接"
echo "================================"

log_step "检查 Docker 网络"
if docker network ls | grep -q "saibosc-network"; then
    log_info "Docker 网络 saibosc-network 存在"

    # 检查容器是否在同一网络
    if docker compose ps db | grep -q "Up" && docker compose ps app | grep -q "Up"; then
        db_network=$(docker inspect $(docker compose ps -q db) | grep "saibosc-network")
        app_network=$(docker inspect $(docker compose ps -q app) | grep "saibosc-network")

        if [ -n "$db_network" ] && [ -n "$app_network" ]; then
            log_info "数据库和应用容器在同一网络中"
        else
            log_error "数据库和应用容器不在同一网络中"
        fi
    fi
else
    log_error "Docker 网络 saibosc-network 不存在"
fi
echo ""

# 修复建议
echo "================================"
echo "修复建议"
echo "================================"
echo ""

if [ $errors -eq 0 ]; then
    echo -e "${GREEN}数据库连接正常！${NC}"
    echo ""
    echo "如果应用仍然无法连接，可能的原因："
    echo "  1. 应用代码中的连接配置问题"
    echo "  2. 应用容器需要重启以应用新配置"
    echo ""
    echo "建议："
    echo "  docker compose restart app"
else
    echo -e "${RED}发现 $errors 个问题${NC}"
    echo ""
    echo "根据检测结果，请执行相应的修复步骤："
    echo ""

    # 根据错误类型提供修复建议
    if ! docker compose ps db | grep -q "Up"; then
        echo "1. 启动数据库容器："
        echo "   docker compose up -d db"
        echo ""
    fi

    if docker compose ps db | grep -q "Up" && ! docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT 1;" 2>&1 | grep -q "1"; then
        echo "2. 数据库连接失败，检查："
        echo "   - 数据库是否完全启动（等待 10-30 秒）"
        echo "   - 环境变量配置是否正确"
        echo "   - 数据库密码是否匹配"
        echo ""
    fi

    if docker compose ps db | grep -q "Up" && ! docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1 | grep -q "consultations"; then
        echo "3. 数据库表不存在，需要初始化："
        echo "   docker compose exec -T app sh -c 'pnpm drizzle-kit push:pg'"
        echo ""
    fi

    if docker compose ps app | grep -q "Up"; then
        echo "4. 重启应用容器："
        echo "   docker compose restart app"
        echo ""
    fi

    echo "5. 查看完整日志："
    echo "   docker compose logs -f"
    echo ""
fi

echo "================================"
echo "诊断完成"
echo "================================"
