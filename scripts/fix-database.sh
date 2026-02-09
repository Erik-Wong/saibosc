#!/bin/bash

# 数据库一键修复脚本
# 用于修复数据库连接和初始化问题
# 自动检查缺失的表并执行初始化
# 支持强制重新初始化数据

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

# 解析参数
FORCE_INIT=false
for arg in "$@"; do
    case $arg in
        --force|-f)
            FORCE_INIT=true
            shift
            ;;
        --help|-h)
            echo "用法: bash scripts/fix-database.sh [选项]"
            echo ""
            echo "选项："
            echo "  --force, -f    强制重新初始化所有数据（会删除现有数据并重新创建）"
            echo "  --help, -h     显示帮助信息"
            echo ""
            echo "说明："
            echo "  默认模式下，脚本会："
            echo "  - 检查所有必需的表是否存在"
            echo "  - 检查每个表的数据是否完整"
            echo "  - 自动补充缺失的数据"
            echo ""
            echo "  使用 --force 模式会："
            echo "  - 删除所有表的现有数据"
            echo "  - 重新执行完整的初始化脚本"
            echo "  - 插入所有默认数据"
            exit 0
            ;;
    esac
done

log_section "数据库一键修复"

if [ "$FORCE_INIT" = true ]; then
    log_warn "警告：强制重新初始化模式，所有数据将被删除并重新创建"
    echo ""
fi

# 定义必需的表及其最小记录数
declare -A MIN_RECORDS=(
    ["website_sections"]=5
    ["theme_settings"]=8
    ["partners"]=6
    ["users"]=1
    ["notifications"]=0
)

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

# 步骤 4: 检查表状态和数据
log_section "检查数据表和数据状态"

# 获取所有表
all_tables=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1 | awk '{print $3}' | tail -n +3)

missing_tables=()
existing_tables=()
missing_data=()

# 检查每个必需的表
for table in "${!MIN_RECORDS[@]}"; do
    if echo "$all_tables" | grep -q "^${table}$"; then
        # 表存在，检查数据数量
        count=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT COUNT(*) FROM $table;" 2>&1 | tr -d ' ')
        min_required=${MIN_RECORDS[$table]}

        existing_tables+=("$table")

        if [ "$count" -lt "$min_required" ]; then
            log_warn "$table 表数据不足（当前：$count 条，需要：$min_required 条）"
            missing_data+=("$table")
        else
            log_success "$table 表数据正常（$count 条记录）"
        fi
    else
        # 表不存在
        missing_tables+=("$table")
        log_warn "$table 表不存在"
    fi
done

echo ""

# 判断是否需要初始化
needs_init=false

if [ ${#missing_tables[@]} -gt 0 ]; then
    needs_init=true
    log_warn "发现 ${#missing_tables[@]} 个缺失的表：${missing_tables[*]}"
fi

if [ ${#missing_data[@]} -gt 0 ]; then
    needs_init=true
    log_warn "发现 ${#missing_data[@]} 个表的数据不足：${missing_data[*]}"
fi

if [ "$FORCE_INIT" = true ]; then
    needs_init=true
    log_warn "强制重新初始化模式"
fi

if [ "$needs_init" = true ]; then
    echo ""
    if [ "$FORCE_INIT" = true ]; then
        log_warn "开始强制重新初始化所有数据..."
    else
        log_info "开始初始化数据库表和数据..."
    fi
    echo ""

    # 步骤 5: 初始化数据库
    if [ "$FORCE_INIT" = true ]; then
        # 强制模式：清空所有表的数据
        log_info "清空现有数据..."
        for table in "${!MIN_RECORDS[@]}"; do
            docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "TRUNCATE TABLE $table CASCADE;" > /dev/null 2>&1
            log_success "  ✓ 已清空 $table"
        done
        echo ""
    fi

    log_info "执行数据库初始化脚本..."

    if [ -f docker/postgres/init/init.sql ]; then
        docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
        docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql > /dev/null 2>&1

        if [ $? -eq 0 ]; then
            log_success "数据库初始化成功"
            echo ""
            log_info "当前数据统计："
            for table in "${!MIN_RECORDS[@]}"; do
                count=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT COUNT(*) FROM $table;" 2>&1 | tr -d ' ')
                if [ "$count" -ge "${MIN_RECORDS[$table]}" ]; then
                    log_success "  ✓ $table: $count 条记录"
                else
                    log_warn "  ! $table: $count 条记录（建议：${MIN_RECORDS[$table]} 条）"
                fi
            done
        else
            log_error "数据库初始化失败"
            echo ""
            echo "错误日志："
            docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql
            exit 1
        fi
    else
        log_error "初始化脚本不存在: docker/postgres/init/init.sql"
        exit 1
    fi
else
    log_success "所有表和数据都正常，无需初始化"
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

echo ""
log_section "修复完成"

if [ "$needs_init" = true ]; then
    echo "数据库已成功初始化，包含以下数据："
    echo ""
    docker compose exec -T db psql -U saibosc_user -d website_sbsc << 'EOF'
SELECT
    'website_sections' AS table_name,
    COUNT(*) AS record_count
FROM website_sections
UNION ALL
SELECT
    'theme_settings',
    COUNT(*)
FROM theme_settings
UNION ALL
SELECT
    'partners',
    COUNT(*)
FROM partners
UNION ALL
SELECT
    'users',
    COUNT(*)
FROM users
UNION ALL
SELECT
    'notifications',
    COUNT(*)
FROM notifications
ORDER BY table_name;
EOF
else
    echo "数据库状态正常，无需修复"
fi

echo ""
log_success "访问地址："
echo "  - 主站: http://localhost"
echo "  - 管理平台: http://localhost/admin"
