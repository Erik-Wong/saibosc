#!/bin/bash

# 数据库初始化脚本
# 用于创建数据库、用户和表结构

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

# 加载环境变量
if [ -f .env.production ]; then
    source .env.production
    log_info "已加载 .env.production 配置"
else
    log_error ".env.production 文件不存在，请先创建配置文件"
    exit 1
fi

# 检查必要的变量
if [ -z "$PG_HOST" ] || [ -z "$PG_PORT" ] || [ -z "$PG_DATABASE" ] || [ -z "$PG_USER" ] || [ -z "$PG_PASSWORD" ]; then
    log_error "缺少必要的环境变量，请检查 .env.production 配置"
    exit 1
fi

# 数据库管理员凭据（从环境变量或使用默认值）
PG_ADMIN_USER=${PG_ADMIN_USER:-postgres}
PG_ADMIN_PASSWORD=${PG_ADMIN_PASSWORD:-}

# 显示配置信息
log_info "数据库配置："
echo "  - 主机: $PG_HOST"
echo "  - 端口: $PG_PORT"
echo "  - 数据库: $PG_DATABASE"
echo "  - 用户: $PG_USER"

# 确认继续
read -p "是否继续？(y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    log_warn "已取消操作"
    exit 0
fi

# 创建数据库和用户
log_info "正在创建数据库和用户..."

# 使用管理员权限执行 SQL
if [ -n "$PG_ADMIN_PASSWORD" ]; then
    export PGPASSWORD=$PG_ADMIN_PASSWORD
    PG_CMD="psql -h $PG_HOST -p $PG_PORT -U $PG_ADMIN_USER"
else
    # 尝试使用 trust 认证
    PG_CMD="psql -h $PG_HOST -p $PG_PORT -U $PG_ADMIN_USER"
fi

# 检查数据库是否已存在
DB_EXISTS=$($PG_CMD -tAc "SELECT 1 FROM pg_database WHERE datname='$PG_DATABASE'" 2>/dev/null || echo "")

if [ "$DB_EXISTS" = "1" ]; then
    log_warn "数据库 $PG_DATABASE 已存在"
    read -p "是否删除并重新创建？这将删除所有数据！(y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        $PG_CMD -c "DROP DATABASE IF EXISTS $PG_DATABASE;"
        log_info "已删除现有数据库"
    else
        log_info "跳过数据库创建"
    fi
fi

# 如果数据库不存在，则创建
DB_EXISTS=$($PG_CMD -tAc "SELECT 1 FROM pg_database WHERE datname='$PG_DATABASE'" 2>/dev/null || echo "")
if [ "$DB_EXISTS" != "1" ]; then
    $PG_CMD -c "CREATE DATABASE $PG_DATABASE ENCODING 'UTF8';"
    log_info "已创建数据库 $PG_DATABASE"
fi

# 检查用户是否已存在
USER_EXISTS=$($PG_CMD -tAc "SELECT 1 FROM pg_roles WHERE rolname='$PG_USER'" 2>/dev/null || echo "")

if [ "$USER_EXISTS" != "1" ]; then
    $PG_CMD -c "CREATE USER $PG_USER WITH PASSWORD '$PG_PASSWORD';"
    log_info "已创建用户 $PG_USER"
else
    log_warn "用户 $PG_USER 已存在，将更新密码"
    $PG_CMD -c "ALTER USER $PG_USER WITH PASSWORD '$PG_PASSWORD';"
fi

# 授予权限
$PG_CMD -c "GRANT ALL PRIVILEGES ON DATABASE $PG_DATABASE TO $PG_USER;"
log_info "已授予数据库权限"

# 连接到数据库并授予 schema 权限
export PGPASSWORD=$PG_PASSWORD
DB_CMD="psql -h $PG_HOST -p $PG_PORT -U $PG_USER -d $PG_DATABASE"

$DB_CMD -c "GRANT ALL ON SCHEMA public TO $PG_USER;"
$DB_CMD -c "GRANT ALL ON ALL TABLES IN SCHEMA public TO $PG_USER;"
$DB_CMD -c "GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO $PG_USER;"
log_info "已授予 schema 权限"

# 创建扩展
log_info "正在创建扩展..."
$DB_CMD -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";" 2>/dev/null || log_warn "uuid-ossp 扩展创建失败（可能已存在）"

# 执行数据库迁移
log_info "正在执行数据库迁移..."

# 检查 pnpm 是否安装
if ! command -v pnpm &> /dev/null; then
    log_error "pnpm 未安装，请先安装 pnpm"
    exit 1
fi

# 运行数据库迁移
if [ -d "src/db" ]; then
    pnpm drizzle-kit push:pg
    log_info "数据库迁移完成"
else
    log_warn "未找到 src/db 目录，跳过数据库迁移"
fi

# 导入默认数据（如果存在）
if [ -f "scripts/seed-data.sql" ]; then
    log_info "正在导入默认数据..."
    $DB_CMD -f scripts/seed-data.sql
    log_info "默认数据导入完成"
fi

log_info "数据库初始化完成！"

# 显示连接信息
echo ""
log_info "数据库连接信息："
echo "  - 主机: $PG_HOST:$PG_PORT"
echo "  - 数据库: $PG_DATABASE"
echo "  - 用户: $PG_USER"
echo ""
log_info "测试连接："
echo "  psql -h $PG_HOST -p $PG_PORT -U $PG_USER -d $PG_DATABASE"
