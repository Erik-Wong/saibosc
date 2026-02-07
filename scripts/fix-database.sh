#!/bin/bash

# 数据库一键修复脚本
# 用于修复数据库连接和初始化问题
# 自动检查缺失的表并执行初始化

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

log_section "数据库一键修复"

# 定义必需的表
REQUIRED_TABLES=("consultations" "website_sections" "theme_settings" "partners")

# 步骤 1: 停止现有服务
log_info "停止现有服务..."
docker compose down
log_success "服务已停止"

# 步骤 2: 启动数据库
log_section "启动数据库"
docker compose up -d db

log_info "等待数据库启动（20秒）..."
for i in {20..1}; do
    echo -ne "\r    $i 秒"
    sleep 1
done
echo -e "\r    0 秒\n"

# 步骤 3: 检查数据库健康状态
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
        echo ""
        echo "数据库日志："
        docker compose logs db --tail=30
        exit 1
    fi

    sleep 3
    ((attempt++))
done

# 步骤 4: 检查表状态
log_section "检查数据表状态"

# 获取所有表
all_tables=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1 | awk '{print $3}' | tail -n +3)

missing_tables=()
existing_tables=()

# 检查每个必需的表
for table in "${REQUIRED_TABLES[@]}"; do
    if echo "$all_tables" | grep -q "^${table}$"; then
        existing_tables+=("$table")
        log_success "$table 表已存在"
    else
        missing_tables+=("$table")
        log_warn "$table 表不存在"
    fi
done

echo ""
if [ ${#missing_tables[@]} -eq 0 ]; then
    log_success "所有必需的表都已存在，跳过初始化"
else
    log_warn "发现 ${#missing_tables[@]} 个缺失的表，开始初始化..."
    echo "缺失的表: ${missing_tables[*]}"
    echo ""

    # 步骤 5: 初始化数据库表
    log_info "执行数据库初始化脚本..."

    if [ -f docker/postgres/init/init.sql ]; then
        docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
        docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql

        if [ $? -eq 0 ]; then
            log_success "数据库表初始化成功"
            echo ""
            log_info "已创建的表："
            for table in "${missing_tables[@]}"; do
                log_success "  ✓ $table"
            done
        else
            log_error "数据库表初始化失败"
            exit 1
        fi
    else
        log_error "初始化脚本不存在: docker/postgres/init/init.sql"
        exit 1
    fi
fi

# 显示表列表
echo ""
log_info "当前数据库表列表："
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"

# 步骤 6: 启动应用
log_section "启动应用"
docker compose up -d app nginx

log_info "等待应用启动（15秒）..."
for i in {15..1}; do
    echo -ne "\r    $i 秒"
    sleep 1
done
echo -e "\r    0 秒\n"

# 检查应用状态
if docker compose ps app | grep -q "Up"; then
    log_success "应用容器已启动"
else
    log_error "应用容器启动失败"
fi

# 步骤 7: 验证连接
log_section "验证连接"

# 测试数据库连接
log_info "测试数据库查询..."
result=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT COUNT(*) FROM consultations;" 2>&1)
if echo "$result" | grep -q "^\s*[0-9]"; then
    log_success "数据库连接正常"
    echo "  咨询记录数: $(echo $result | tr -d ' ')"
else
    log_warn "数据库查询失败"
fi

# 检查应用日志
log_info "检查应用日志..."
app_logs=$(docker compose logs app --tail=5)
if echo "$app_logs" | grep -i "error\|failed"; then
    log_warn "应用日志中包含错误信息"
    echo "$app_logs" | sed 's/^/    /'
else
    log_success "应用日志正常"
fi

log_section "修复完成"
echo ""
echo "服务状态："
docker compose ps
echo ""
echo "访问地址："
echo "  主站: http://localhost"
echo "  管理平台: http://localhost/admin"
echo ""
echo "常用命令："
echo "  查看日志: docker compose logs -f"
echo "  重启服务: docker compose restart"
echo "  停止服务: docker compose down"
