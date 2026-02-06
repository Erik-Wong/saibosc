#!/bin/bash

# 部署前配置验证脚本

echo "================================"
echo "  部署前配置验证"
echo "================================"
echo ""

errors=0
warnings=0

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
    ((errors++))
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
    ((warnings++))
}

log_info() {
    echo -e "${BLUE}[→]${NC} $1"
}

# 检查 1: Docker 和 Docker Compose
echo "================================"
echo "1. 检查 Docker 环境"
echo "================================"

if command -v docker &> /dev/null; then
    log_success "Docker 已安装"
    docker --version
else
    log_error "Docker 未安装"
fi

if command -v docker-compose &> /dev/null || docker compose version &> /dev/null; then
    log_success "Docker Compose 已安装"
    docker compose version 2>/dev/null || docker-compose --version
else
    log_error "Docker Compose 未安装"
fi
echo ""

# 检查 2: 核心文件
echo "================================"
echo "2. 检查核心文件"
echo "================================"

files=(
    "Dockerfile"
    "docker-compose.yml"
    ".env.example"
    "docker/postgres/init/init.sql"
    "database.config.json"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        log_success "$file 存在"
    else
        log_error "$file 不存在"
    fi
done

# 检查 scripts 目录
if [ -d "scripts" ]; then
    script_count=$(ls scripts/*.sh 2>/dev/null | wc -l)
    log_success "scripts 目录存在，包含 $script_count 个脚本"
else
    log_error "scripts 目录不存在"
fi

# 检查 docs 目录
if [ -d "docs" ]; then
    doc_count=$(ls docs/*.md 2>/dev/null | wc -l)
    log_success "docs 目录存在，包含 $doc_count 个文档"
else
    log_error "docs 目录不存在"
fi
echo ""

# 检查 3: .env 文件
echo "================================"
echo "3. 检查环境变量配置"
echo "================================"

if [ -f .env ]; then
    log_success ".env 文件已创建"

    # 检查关键配置
    if grep -q "DB_PASSWORD=saibosc_secure_password" .env; then
        log_warn "DB_PASSWORD 仍为默认值，请修改为强密码"
    else
        log_success "DB_PASSWORD 已修改"
    fi

    if grep -q "SITE_URL=https://saibosc.com" .env; then
        log_warn "SITE_URL 仍为默认值，请修改为实际域名"
    else
        log_success "SITE_URL 已修改"
    fi
else
    log_error ".env 文件不存在"
    log_info "请运行: cp .env.example .env && nano .env"
fi
echo ""

# 检查 4: 端口占用
echo "================================"
echo "4. 检查端口占用"
echo "================================"

ports=(80 443 5432)

for port in "${ports[@]}"; do
    if command -v ss &> /dev/null; then
        if ss -tuln 2>/dev/null | grep -q ":$port "; then
            process=$(ss -tuln 2>/dev/null | grep ":$port " | awk '{print $7}' | cut -d',' -f2)
            log_warn "端口 $port 已被占用 ($process)"
        else
            log_success "端口 $port 可用"
        fi
    elif command -v netstat &> /dev/null; then
        if netstat -tuln 2>/dev/null | grep -q ":$port "; then
            log_warn "端口 $port 已被占用"
        else
            log_success "端口 $port 可用"
        fi
    else
        log_info "无法检查端口占用（需要 ss 或 netstat 命令）"
    fi
done
echo ""

# 检查 5: 配置文件一致性
echo "================================"
echo "5. 检查配置文件一致性"
echo "================================"

# 检查 database.config.json
if [ -f "database.config.json" ]; then
    db_config=$(cat database.config.json)

    if echo "$db_config" | grep -q '"host": "db"'; then
        log_success "database.config.json 中的 host 配置正确"
    else
        log_error "database.config.json 中的 host 配置不正确（应为 db）"
    fi

    if echo "$db_config" | grep -q '"user": "saibosc_user"'; then
        log_success "database.config.json 中的 user 配置正确"
    else
        log_error "database.config.json 中的 user 配置不正确（应为 saibosc_user）"
    fi

    if echo "$db_config" | grep -q '"database": "website_sbsc"'; then
        log_success "database.config.json 中的 database 配置正确"
    else
        log_error "database.config.json 中的 database 配置不正确（应为 website_sbsc）"
    fi
else
    log_error "database.config.json 不存在"
fi
echo ""

# 检查 6: 数据库初始化脚本
echo "================================"
echo "6. 检查数据库初始化脚本"
echo "================================"

if [ -f "docker/postgres/init/init.sql" ]; then
    init_sql=$(cat docker/postgres/init/init.sql)

    if echo "$init_sql" | grep -q "gen_random_uuid()"; then
        log_success "init.sql 使用 UUID 主键"
    else
        log_error "init.sql 应使用 UUID 主键"
    fi

    if echo "$init_sql" | grep -q "CREATE TABLE consultations"; then
        log_success "init.sql 包含 consultations 表"
    else
        log_error "init.sql 缺少 consultations 表"
    fi

    if echo "$init_sql" | grep -q "CREATE TABLE website_sections"; then
        log_success "init.sql 包含 website_sections 表"
    else
        log_error "init.sql 缺少 website_sections 表"
    fi

    if echo "$init_sql" | grep -q "CREATE TABLE theme_settings"; then
        log_success "init.sql 包含 theme_settings 表"
    else
        log_error "init.sql 缺少 theme_settings 表"
    fi
else
    log_error "docker/postgres/init/init.sql 不存在"
fi
echo ""

# 总结
echo "================================"
echo "验证总结"
echo "================================"
echo ""

if [ $errors -eq 0 ] && [ $warnings -eq 0 ]; then
    echo -e "${GREEN}所有检查通过，可以部署！${NC}"
    echo ""
    echo "下一步："
    echo "  bash scripts/fix-database.sh"
    exit 0
elif [ $errors -eq 0 ] && [ $warnings -gt 0 ]; then
    echo -e "${YELLOW}发现 $warnings 个警告，建议修复后部署${NC}"
    echo ""
    echo "下一步："
    echo "  1. 修复上述警告"
    echo "  2. bash scripts/fix-database.sh"
    exit 0
else
    echo -e "${RED}发现 $errors 个错误和 $warnings 个警告，请修复后重试${NC}"
    echo ""
    exit 1
fi
