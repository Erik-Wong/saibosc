#!/bin/bash

# 部署前配置验证脚本
# 用于检查部署前的环境和配置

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

errors=0
warnings=0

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

log_success "找到项目根目录: $PROJECT_ROOT"

log_section "部署前配置验证"
echo "项目路径: $PROJECT_ROOT"
echo "检查时间: $(date '+%Y-%m-%d %H:%M:%S')"

# 检查 1: Docker 环境
log_section "1. 检查 Docker 环境"

if command -v docker &> /dev/null; then
    log_success "Docker 已安装"
    docker --version 2>/dev/null || echo "  版本信息获取失败"
else
    log_error "Docker 未安装"
    ((errors++))
fi

if docker compose version &> /dev/null; then
    log_success "Docker Compose 已安装"
else
    log_error "Docker Compose 未安装"
    ((errors++))
fi

# 检查 2: 核心文件
log_section "2. 检查核心文件"

required_files=(
    "Dockerfile"
    "docker-compose.yml"
    ".env.example"
    "database.config.json"
    "docker/postgres/init/init.sql"
)

for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        log_success "$file 存在"
    else
        log_error "$file 不存在"
        ((errors++))
    fi
done

# 检查 scripts 目录
if [ -d "scripts" ]; then
    script_count=$(ls scripts/*.sh 2>/dev/null | wc -l)
    log_success "scripts 目录存在，包含 $script_count 个脚本"
else
    log_error "scripts 目录不存在"
    ((errors++))
fi

# 检查 3: 环境变量配置
log_section "3. 检查环境变量配置"

if [ -f .env ]; then
    log_success ".env 文件已创建"

    # 检查关键配置
    if grep -qE "DB_PASSWORD=(saibosc_secure_password|saibosc2026|your_secure_password_here)" .env 2>/dev/null; then
        log_warn "DB_PASSWORD 仍为默认值，请修改为强密码"
        ((warnings++))
    else
        log_success "DB_PASSWORD 已修改"
    fi

    if grep -q "SITE_URL=https://saibosc.com" .env 2>/dev/null; then
        log_warn "SITE_URL 仍为默认值，请修改为实际域名"
        ((warnings++))
    elif grep -q "SITE_URL=" .env 2>/dev/null; then
        log_success "SITE_URL 已配置"
    else
        log_warn ".env 文件中未找到 SITE_URL 配置"
        ((warnings++))
    fi
else
    log_error ".env 文件不存在"
    ((errors++))
    log_info "请运行: cp .env.example .env"
fi

# 检查 4: 端口占用
log_section "4. 检查端口占用"

ports=(80 443 5432)
has_ss=false

if command -v ss &> /dev/null; then
    has_ss=true
else
    log_warn "无法检查端口占用（需要 ss 命令）"
fi

for port in "${ports[@]}"; do
    if $has_ss; then
        if ss -tuln 2>/dev/null | grep -q ":$port "; then
            log_warn "端口 $port 已被占用"
            ((warnings++))
        else
            log_success "端口 $port 可用"
        fi
    else
        log_info "跳过端口 $port 检查"
    fi
done

# 检查 5: 配置文件一致性
log_section "5. 检查配置文件一致性"

# 检查 database.config.json
if [ -f database.config.json ]; then
    if grep -q "host.*db" database.config.json; then
        log_success "database.config.json 配置正确"
    else
        log_warn "database.config.json 配置可能不正确"
        ((warnings++))
    fi
fi

# 检查 docker-compose.yml
if [ -f docker-compose.yml ]; then
    if grep -q "saibosc-network" docker-compose.yml; then
        log_success "docker-compose.yml 网络配置正确"
    else
        log_warn "docker-compose.yml 网络配置可能不正确"
        ((warnings++))
    fi
fi

# 总结
log_section "验证完成"

echo "检查结果："
echo "  错误: $errors"
echo "  警告: $warnings"
echo ""

if [ $errors -gt 0 ]; then
    log_error "发现 $errors 个错误，请修复后再部署"
    exit 1
elif [ $warnings -gt 0 ]; then
    log_warn "发现 $warnings 个警告，建议修复后再部署"
    echo ""
    echo "下一步："
    echo "  修复警告后运行: bash scripts/deploy.sh init"
    exit 0
else
    log_success "所有检查通过，可以开始部署"
    echo ""
    echo "下一步："
    echo "  运行部署命令: bash scripts/deploy.sh init"
    exit 0
fi
