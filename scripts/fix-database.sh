#!/bin/bash

# 一键修复数据库连接问题

echo "================================"
echo "  数据库连接问题一键修复"
echo "================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

log_step() {
    echo -e "${YELLOW}[→]${NC} $1"
}

# 步骤 1: 停止所有服务
echo "步骤 1/6: 停止现有服务"
docker compose down
echo ""

# 步骤 2: 创建必要的目录
echo "步骤 2/6: 创建必要的目录"
mkdir -p docker/postgres/data
mkdir -p docker/postgres/logs
log_info "目录创建完成"
echo ""

# 步骤 3: 检查环境变量配置
echo "步骤 3/6: 检查环境变量配置"
if [ -f .env ]; then
    log_info ".env 文件已存在"
else
    log_info "从 .env.example 创建 .env 文件"
    cp .env.example .env
    log_info "已创建 .env 文件，请根据需要修改配置"
fi
echo ""

# 步骤 4: 启动数据库
echo "步骤 4/6: 启动数据库并初始化"
docker compose up -d db

log_step "等待数据库启动（20秒）..."
for i in {20..1}; do
    echo -ne "\r    $i 秒"
    sleep 1
done
echo -e "\r    0 秒\n"

# 检查数据库健康状态
max_attempts=10
attempt=1
while [ $attempt -le $max_attempts ]; do
    log_step "检查数据库健康状态（尝试 $attempt/$max_attempts）..."

    if docker compose exec -T db pg_isready -U saibosc_user -d website_sbsc 2>&1 | grep -q "accepting connections"; then
        log_info "数据库已就绪"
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
echo ""

# 步骤 5: 初始化数据库表
echo "步骤 5/6: 初始化数据库表"

# 检查表是否存在
tables=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1)
if echo "$tables" | grep -q "consultations"; then
    log_info "数据库表已存在，跳过初始化"
else
    log_step "执行数据库初始化脚本"

    if [ -f docker/postgres/init/init.sql ]; then
        # 将 SQL 文件复制到容器中执行
        docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
        docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql

        if [ $? -eq 0 ]; then
            log_info "数据库表初始化成功"
        else
            log_error "数据库表初始化失败"
        fi
    else
        log_error "初始化脚本不存在: docker/postgres/init/init.sql"
    fi
fi

# 显示表列表
echo ""
echo "当前数据库表："
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"
echo ""

# 步骤 6: 启动应用
echo "步骤 6/6: 启动应用"
docker compose up -d app

log_step "等待应用启动（15秒）..."
for i in {15..1}; do
    echo -ne "\r    $i 秒"
    sleep 1
done
echo -e "\r    0 秒\n"

# 检查应用状态
if docker compose ps app | grep -q "Up"; then
    log_info "应用容器已启动"
else
    log_error "应用容器启动失败"
fi
echo ""

# 验证连接
echo "================================"
echo "  验证数据库连接"
echo "================================"

# 测试数据库连接
log_step "测试数据库查询"
result=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT COUNT(*) FROM consultations;" 2>&1)
if echo "$result" | grep -q "^\s*[0-9]"; then
    log_info "数据库连接正常"
    echo "  咨询记录数: $(echo $result | tr -d ' ')"
fi

# 检查应用日志
log_step "检查应用日志"
app_logs=$(docker compose logs app --tail=5)
echo "  最近 5 条日志:"
echo "$app_logs" | sed 's/^/    /'

if echo "$app_logs" | grep -i "error\|failed"; then
    log_warn "应用日志中包含错误信息"
fi
echo ""

# 总结
echo "================================"
echo "  修复完成"
echo "================================"
echo ""

echo "服务状态："
docker compose ps
echo ""

echo "访问地址："
echo "  主站: http://localhost:8080"
echo "  管理平台: http://localhost:8080/admin"
echo ""

echo "常用命令："
echo "  查看日志: docker compose logs -f"
echo "  重启服务: docker compose restart"
echo "  停止服务: docker compose down"
echo "  进入数据库: docker compose exec db psql -U saibosc_user -d website_sbsc"
echo ""

echo "如果仍有问题，请运行诊断脚本："
echo "  bash scripts/diagnose-database.sh"
