#!/bin/bash

# 创建 partners 表脚本
# 用于在已有数据库中添加 partners 表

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

log_section "创建 partners 表"

# 检查数据库是否运行
log_info "检查数据库状态..."
if ! docker compose ps db | grep -q "Up"; then
    log_error "数据库容器未运行"
    log_info "请先启动数据库：docker compose up -d db"
    exit 1
fi

log_success "数据库容器正在运行"

# 等待数据库就绪
log_info "等待数据库就绪..."
max_attempts=10
attempt=1
while [ $attempt -le $max_attempts ]; do
    if docker compose exec -T db pg_isready -U saibosc_user -d website_sbsc 2>&1 | grep -q "accepting connections"; then
        log_success "数据库已就绪"
        break
    fi

    if [ $attempt -eq $max_attempts ]; then
        log_error "数据库连接超时"
        exit 1
    fi

    sleep 2
    ((attempt++))
done

# 检查 SQL 文件是否存在
SQL_FILE="docker/postgres/init/create-partners-table.sql"
if [ ! -f "$SQL_FILE" ]; then
    log_error "SQL 文件不存在: $SQL_FILE"
    exit 1
fi

log_success "SQL 文件存在: $SQL_FILE"

# 检查表是否已存在
log_info "检查 partners 表是否已存在..."
table_exists=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1 | grep -c "partners" || echo "0")

if [ "$table_exists" -gt 0 ]; then
    log_warn "partners 表已存在"
    echo ""
    read -p "是否继续执行？（将添加示例数据，不会删除现有数据）(y/n): " confirm
    if [[ ! $confirm =~ ^[Yy]$ ]]; then
        log_info "操作已取消"
        exit 0
    fi
fi

# 执行 SQL 脚本
log_info "执行 SQL 脚本..."

docker compose cp "$SQL_FILE" db:/tmp/create-partners-table.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/create-partners-table.sql

if [ $? -eq 0 ]; then
    log_success "SQL 脚本执行成功"
else
    log_error "SQL 脚本执行失败"
    exit 1
fi

# 显示表中的数据
echo ""
log_info "partners 表中的数据："
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT id, name, display_order, is_active FROM partners ORDER BY display_order;"

# 显示表列表
echo ""
log_info "当前数据库表列表："
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"

log_section "完成"
echo ""
echo "partners 表已创建/更新完成！"
echo ""
echo "下一步："
echo "  1. 重启应用服务: docker compose restart app"
echo "  2. 访问管理后台: http://localhost/admin"
echo "  3. 查看'合作品牌'标签页"
