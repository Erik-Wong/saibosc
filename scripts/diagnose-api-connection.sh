#!/bin/bash

# API 数据库连接问题诊断脚本
# 用于诊断部署后 API 调用数据库失败的问题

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

# 检查 Docker 环境
log_section "1. 检查 Docker 环境"

if ! command -v docker &> /dev/null; then
    log_error "Docker 未安装"
    exit 1
fi

log_success "Docker 已安装"

if ! command -v docker compose &> /dev/null && ! docker compose version &> /dev/null; then
    log_error "Docker Compose 未安装"
    exit 1
fi

log_success "Docker Compose 已安装"

# 检查容器状态
log_section "2. 检查容器状态"

if ! docker compose ps &> /dev/null; then
    log_error "Docker Compose 配置文件不存在或格式错误"
    exit 1
fi

echo ""
docker compose ps

# 检查应用日志
log_section "3. 检查应用日志（最近 20 行）"

echo ""
docker compose logs app --tail=20 2>&1 | sed 's/^/    /'

# 检查数据库日志
log_section "4. 检查数据库日志（最近 20 行）"

echo ""
docker compose logs db --tail=20 2>&1 | sed 's/^/    /'

# 检查环境变量
log_section "5. 检查应用环境变量"

log_info "检查应用容器的环境变量..."

app_env=$(docker compose exec -T app env 2>&1 || echo "")

if echo "$app_env" | grep -q "PG_HOST"; then
    log_success "应用环境变量已配置"

    echo ""
    echo "数据库相关环境变量："
    echo "$app_env" | grep -E "^(PG_|DATABASE_)" | sed 's/^/    /' | sed 's/=.*/=***/'
else
    log_error "应用环境变量未配置"
fi

# 测试数据库连接（从应用容器）
log_section "6. 测试数据库连接（从应用容器）"

log_info "测试应用容器能否连接到数据库..."

if docker compose exec -T app ping -c 1 db &> /dev/null; then
    log_success "应用容器可以 ping 通数据库容器"
else
    log_error "应用容器无法 ping 通数据库容器"
fi

if docker compose exec -T app nc -zv db 5432 &> /dev/null || docker compose exec -T app timeout 5 bash -c 'cat < /dev/null > /dev/tcp/db/5432' 2>&1; then
    log_success "应用容器可以连接到数据库端口 5432"
else
    log_warn "无法测试端口连接（可能缺少 nc 工具）"
fi

# 测试 API 健康检查
log_section "7. 测试 API 健康检查"

log_info "测试应用健康检查端点..."

health_check=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/health 2>&1 || echo "000")

if [ "$health_check" = "200" ]; then
    log_success "API 健康检查通过 (200)"
else
    log_error "API 健康检查失败 ($health_check)"
fi

# 测试数据库测试 API
log_section "8. 测试数据库测试 API"

log_info "测试数据库连接 API..."

db_test=$(curl -s http://localhost:5000/api/database/test?action=basic 2>&1 || echo "")

if echo "$db_test" | grep -q '"success":true'; then
    log_success "数据库连接测试通过"

    echo ""
    echo "测试结果："
    echo "$db_test" | sed 's/^/    /'
else
    log_error "数据库连接测试失败"

    echo ""
    echo "错误信息："
    echo "$db_test" | sed 's/^/    /'
fi

# 检查数据库表
log_section "9. 检查数据库表"

log_info "检查数据库表是否创建..."

db_tables=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1 || echo "")

if echo "$db_tables" | grep -q "consultations"; then
    log_success "数据库表已创建"

    echo ""
    echo "表列表："
    echo "$db_tables" | sed 's/^/    /'
else
    log_error "数据库表未创建"
fi

# 检查数据库数据
log_section "10. 检查数据库数据"

log_info "检查数据库中的数据..."

consultation_count=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT COUNT(*) FROM consultations;" -t 2>&1 || echo "")

if [ -n "$consultation_count" ]; then
    log_success "可以查询数据库表"
    echo "  咨询记录数: $consultation_count"
else
    log_error "无法查询数据库表"
fi

# 检查网络配置
log_section "11. 检查网络配置"

log_info "检查 Docker 网络..."

network_info=$(docker network inspect saibosc-network 2>&1 || echo "")

if echo "$network_info" | grep -q "saibosc-network"; then
    log_success "Docker 网络 saibosc-network 存在"

    echo ""
    echo "网络中的容器："
    echo "$network_info" | jq -r '.[0].Containers[]? | "\(.Name): \(.IPv4Address)"' 2>/dev/null || echo "  无法解析网络信息"
else
    log_error "Docker 网络 saibosc-network 不存在"
fi

# 检查数据持久化
log_section "12. 检查数据持久化"

log_info "检查数据卷..."

if docker volume ls | grep -q "saibosc-postgres-data"; then
    log_success "数据卷 saibosc-postgres-data 存在"

    echo ""
    echo "数据卷信息："
    docker volume inspect saibosc-postgres-data 2>&1 | sed 's/^/    /'
else
    log_error "数据卷 saibosc-postgres-data 不存在"
fi

# 总结
log_section "诊断总结"

log_info "常见问题和解决方案："
echo ""
echo "1. 数据库连接失败"
echo "   → 检查环境变量是否正确配置"
echo "   → 运行: bash scripts/fix-database.sh"
echo ""
echo "2. API 返回 500 错误"
echo "   → 检查应用日志: docker compose logs app"
echo "   → 检查数据库日志: docker compose logs db"
echo ""
echo "3. 数据库表未创建"
echo "   → 重新初始化数据库: docker compose exec db psql -U saibosc_user -d website_sbsc -f /docker-entrypoint-initdb.d/init.sql"
echo ""
echo "4. 容器无法启动"
echo "   → 清理重建: bash scripts/clean-rebuild.sh"
echo ""
echo "5. 端口冲突"
echo "   → 使用备用端口: docker compose -f docker-compose-alt-ports.yml up -d"
echo ""
echo "获取详细日志："
echo "  docker compose logs -f"
echo ""
echo "进入应用容器："
echo "  docker compose exec app sh"
echo ""
echo "进入数据库容器："
echo "  docker compose exec db psql -U saibosc_user -d website_sbsc"
