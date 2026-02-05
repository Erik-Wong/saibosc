#!/bin/bash

# 健康检查脚本
# 用于检查应用和服务是否正常运行

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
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

# 检查函数
check_service() {
    local service_name=$1
    local check_command=$2

    echo -n "检查 $service_name: "
    if eval "$check_command" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 正常${NC}"
        return 0
    else
        echo -e "${RED}✗ 异常${NC}"
        return 1
    fi
}

# 检查端口
check_port() {
    local port=$1
    local service_name=$2

    echo -n "检查 $service_name (端口 $port): "
    if netstat -tuln 2>/dev/null | grep -q ":$port " || ss -tuln 2>/dev/null | grep -q ":$port "; then
        echo -e "${GREEN}✓ 正在监听${NC}"
        return 0
    else
        echo -e "${RED}✗ 未监听${NC}"
        return 1
    fi
}

# 检查 HTTP 服务
check_http() {
    local url=$1
    local service_name=$2

    echo -n "检查 $service_name ($url): "
    local status_code=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null || echo "000")

    if [ "$status_code" = "200" ] || [ "$status_code" = "301" ] || [ "$status_code" = "302" ]; then
        echo -e "${GREEN}✓ HTTP $status_code${NC}"
        return 0
    else
        echo -e "${RED}✗ HTTP $status_code${NC}"
        return 1
    fi
}

# 检查进程
check_process() {
    local process_name=$1
    local display_name=${2:-$process_name}

    echo -n "检查 $display_name 进程: "
    if pgrep -f "$process_name" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 运行中${NC}"
        return 0
    else
        echo -e "${RED}✗ 未运行${NC}"
        return 1
    fi
}

# 检查磁盘空间
check_disk() {
    local threshold=${1:-80}

    echo -n "检查磁盘空间: "
    local disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')

    if [ "$disk_usage" -lt "$threshold" ]; then
        echo -e "${GREEN}✓ 使用率 $disk_usage%${NC}"
        return 0
    else
        echo -e "${RED}✗ 使用率 $disk_usage% (超过阈值 $threshold%)${NC}"
        return 1
    fi
}

# 检查内存使用
check_memory() {
    local threshold=${1:-90}

    echo -n "检查内存使用: "
    local mem_usage=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')

    if [ "$mem_usage" -lt "$threshold" ]; then
        echo -e "${GREEN}✓ 使用率 $mem_usage%${NC}"
        return 0
    else
        echo -e "${RED}✗ 使用率 $mem_usage% (超过阈值 $threshold%)${NC}"
        return 1
    fi
}

echo "================================"
echo "  赛博生成应用健康检查"
echo "================================"
echo ""

# 错误计数
errors=0

# 检查系统资源
echo "--- 系统资源 ---"
check_disk 80 || ((errors++))
check_memory 90 || ((errors++))
echo ""

# 检查进程
echo "--- 进程状态 ---"
check_process "node" "Node.js 应用" || ((errors++))
check_process "openresty" "OpenResty" || ((errors++))
check_process "pm2" "PM2" || ((errors++))
echo ""

# 检查端口
echo "--- 端口监听 ---"
check_port 80 "HTTP 服务" || ((errors++))
check_port 5000 "应用端口" || ((errors++))
check_port 5432 "PostgreSQL" || ((errors++))
echo ""

# 检查 HTTP 服务
echo "--- HTTP 服务 ---"
check_http "http://localhost" "OpenResty" || ((errors++))
check_http "http://localhost:5000" "Node.js 应用" || ((errors++))
check_http "http://localhost/api/health" "健康检查 API" || ((errors++))
echo ""

# 检查 PM2 应用
echo "--- PM2 应用 ---"
if command -v pm2 &> /dev/null; then
    echo -n "检查 PM2 应用状态: "
    if pm2 list | grep -q "online"; then
        echo -e "${GREEN}✓ 在线${NC}"
        pm2 list
    else
        echo -e "${RED}✗ 无在线应用${NC}"
        ((errors++))
    fi
else
    log_warn "PM2 未安装"
fi
echo ""

# 检查数据库连接（可选）
if [ -f .env.production ]; then
    echo "--- 数据库连接 ---"
    source .env.production

    if [ -n "$PG_HOST" ] && [ -n "$PG_USER" ]; then
        echo -n "检查 PostgreSQL 连接: "
        if PGPASSWORD=$PG_PASSWORD psql -h $PG_HOST -p $PG_PORT -U $PG_USER -c "SELECT 1" > /dev/null 2>&1; then
            echo -e "${GREEN}✓ 连接正常${NC}"
        else
            echo -e "${RED}✗ 连接失败${NC}"
            ((errors++))
        fi
    fi
    echo ""
fi

# 检查日志错误
echo "--- 最近错误日志 ---"
if [ -f "/opt/logs/pm2/saibosc-app-error.log" ]; then
    echo "PM2 错误日志（最近 10 行）："
    tail -n 10 /opt/logs/pm2/saibosc-app-error.log 2>/dev/null | grep -i error || echo -e "${GREEN}无错误${NC}"
fi
echo ""

# 总结
echo "================================"
if [ $errors -eq 0 ]; then
    echo -e "${GREEN}所有检查通过！系统运行正常。${NC}"
    exit 0
else
    echo -e "${RED}发现 $errors 个问题，请查看上面的详细信息。${NC}"
    exit 1
fi
