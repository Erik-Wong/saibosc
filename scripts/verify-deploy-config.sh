#!/bin/bash

# 部署前配置验证脚本（智能版）
# 会自动查找项目根目录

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

# 查找项目根目录（查找 docker-compose.yml）
find_project_root() {
    local current_dir=$(pwd)
    local parent_dir=$(dirname "$current_dir")

    while [ "$current_dir" != "/" ]; do
        if [ -f "$current_dir/docker-compose.yml" ]; then
            echo "$current_dir"
            return 0
        fi
        current_dir="$parent_dir"
        parent_dir=$(dirname "$parent_dir")
    done

    return 1
}

# 查找项目根目录
PROJECT_ROOT=$(find_project_root)

if [ -z "$PROJECT_ROOT" ]; then
    log_error "未找到项目根目录（未找到 docker-compose.yml）"
    log_info "请在项目根目录下运行此脚本"
    exit 1
fi

log_success "找到项目根目录: $PROJECT_ROOT"

# 切换到项目根目录
cd "$PROJECT_ROOT"

echo ""
log_section "部署前配置验证"
echo "项目路径: $PROJECT_ROOT"
echo "检查时间: $(date '+%Y-%m-%d %H:%M:%S')"

# 检查 1: Docker 和 Docker Compose
log_section "1. 检查 Docker 环境"

if command -v docker &> /dev/null; then
    log_success "Docker 已安装"
    docker --version 2>/dev/null || echo "  版本信息获取失败"
else
    log_error "Docker 未安装"
fi

if command -v docker-compose &> /dev/null || docker compose version &> /dev/null; then
    log_success "Docker Compose 已安装"
    docker compose version 2>/dev/null || docker-compose --version 2>/dev/null || echo "  版本信息获取失败"
else
    log_error "Docker Compose 未安装"
fi

# 检查 2: 核心文件
log_section "2. 检查核心文件"

files=(
    "Dockerfile"
    "docker-compose.yml"
    ".env.example"
    "docker/postgres/init/init.sql"
    "database.config.json"
)

all_files_exist=true
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        log_success "$file 存在"
    else
        log_error "$file 不存在"
        all_files_exist=false
    fi
done

# 检查 scripts 目录
if [ -d "scripts" ]; then
    script_count=$(ls scripts/*.sh 2>/dev/null | wc -l)
    log_success "scripts 目录存在，包含 $script_count 个脚本"
else
    log_error "scripts 目录不存在"
    all_files_exist=false
fi

# 检查 docs 目录
if [ -d "docs" ]; then
    doc_count=$(ls docs/*.md 2>/dev/null | wc -l)
    log_success "docs 目录存在，包含 $doc_count 个文档"
else
    log_warn "docs 目录不存在（可选）"
fi

if ! $all_files_exist; then
    log_error "核心文件缺失，无法继续部署"
    log_info "请确保已正确上传所有文件到服务器"
fi

# 检查 3: .env 文件
log_section "3. 检查环境变量配置"

if [ -f .env ]; then
    log_success ".env 文件已创建"

    # 检查关键配置
    if grep -qE "DB_PASSWORD=(saibosc_secure_password|saibosc2026|your_secure_password_here)" .env 2>/dev/null; then
        log_warn "DB_PASSWORD 仍为默认值，请修改为强密码"
        log_info "运行: nano .env"
    else
        log_success "DB_PASSWORD 已修改"
    fi

    if grep -q "SITE_URL=https://saibosc.com" .env 2>/dev/null; then
        log_warn "SITE_URL 仍为默认值，请修改为实际域名"
        log_info "运行: nano .env"
    elif grep -q "SITE_URL=" .env 2>/dev/null; then
        log_success "SITE_URL 已配置"
    else
        log_warn ".env 文件中未找到 SITE_URL 配置"
    fi
else
    log_error ".env 文件不存在"
    log_info "请运行: cp .env.example .env"
    log_info "然后编辑: nano .env"
    log_warn "必须修改 DB_PASSWORD 和 SITE_URL"
fi

# 检查 4: 端口占用
log_section "4. 检查端口占用"

ports=(80 443 5432)
has_ss=false
has_netstat=false

if command -v ss &> /dev/null; then
    has_ss=true
elif command -v netstat &> /dev/null; then
    has_netstat=true
else
    log_warn "无法检查端口占用（需要 ss 或 netstat 命令）"
fi

for port in "${ports[@]}"; do
    port_in_use=false
    process=""

    if $has_ss; then
        if ss -tuln 2>/dev/null | grep -q ":$port "; then
            port_in_use=true
            process=$(ss -tuln 2>/dev/null | grep ":$port " | head -1 | awk '{print $6}')
        fi
    elif $has_netstat; then
        if netstat -tuln 2>/dev/null | grep -q ":$port "; then
            port_in_use=true
            process=$(netstat -tuln 2>/dev/null | grep ":$port " | head -1 | awk '{print $6}')
        fi
    fi

    if $port_in_use; then
        log_warn "端口 $port 已被占用 ($process)"
    else
        log_success "端口 $port 可用"
    fi
done

# 检查 5: 配置文件一致性
log_section "5. 检查配置文件一致性"

if [ -f "database.config.json" ]; then
    db_config=$(cat database.config.json 2>/dev/null)

    if echo "$db_config" | grep -q '"host"\s*:\s*"db"'; then
        log_success "database.config.json 中的 host 配置正确（db）"
    else
        log_error "database.config.json 中的 host 配置不正确（应为 db）"
    fi

    if echo "$db_config" | grep -q '"user"\s*:\s*"saibosc_user"'; then
        log_success "database.config.json 中的 user 配置正确（saibosc_user）"
    else
        log_error "database.config.json 中的 user 配置不正确（应为 saibosc_user）"
    fi

    if echo "$db_config" | grep -q '"database"\s*:\s*"website_sbsc"'; then
        log_success "database.config.json 中的 database 配置正确（website_sbsc）"
    else
        log_error "database.config.json 中的 database 配置不正确（应为 website_sbsc）"
    fi
else
    log_error "database.config.json 不存在"
fi

# 检查 6: docker-compose.yml 配置
log_section "6. 检查 docker-compose.yml 配置"

if [ -f "docker-compose.yml" ]; then
    compose_config=$(cat docker-compose.yml 2>/dev/null)

    if echo "$compose_config" | grep -q "POSTGRES_DB: website_sbsc"; then
        log_success "docker-compose.yml 中的数据库名称配置正确"
    else
        log_error "docker-compose.yml 中的数据库名称配置不正确"
    fi

    if echo "$compose_config" | grep -q "POSTGRES_USER: saibosc_user"; then
        log_success "docker-compose.yml 中的数据库用户配置正确"
    else
        log_error "docker-compose.yml 中的数据库用户配置不正确"
    fi

    if echo "$compose_config" | grep -q "PG_HOST: db"; then
        log_success "docker-compose.yml 中的 PG_HOST 配置正确"
    else
        log_error "docker-compose.yml 中的 PG_HOST 配置不正确"
    fi
else
    log_error "docker-compose.yml 不存在"
fi

# 检查 7: 数据库初始化脚本
log_section "7. 检查数据库初始化脚本"

if [ -f "docker/postgres/init/init.sql" ]; then
    init_sql=$(cat docker/postgres/init/init.sql 2>/dev/null)

    if echo "$init_sql" | grep -q "gen_random_uuid()"; then
        log_success "init.sql 使用 UUID 主键"
    else
        log_error "init.sql 应使用 UUID 主键"
    fi

    table_count=$(echo "$init_sql" | grep -c "CREATE TABLE" || echo "0")
    if [ "$table_count" -ge 3 ]; then
        log_success "init.sql 包含 $table_count 个表"
    else
        log_error "init.sql 应至少包含 3 个表（实际: $table_count）"
    fi
else
    log_error "docker/postgres/init/init.sql 不存在"
fi

# 总结
log_section "验证总结"

if [ $errors -eq 0 ] && [ $warnings -eq 0 ]; then
    echo -e "${GREEN}✅ 所有检查通过，可以部署！${NC}"
    echo ""
    echo "下一步："
    log_info "1. 运行一键部署: bash scripts/fix-database.sh"
    log_info "2. 或手动启动: docker compose up -d"
    echo ""
    exit 0
elif [ $errors -eq 0 ] && [ $warnings -gt 0 ]; then
    echo -e "${YELLOW}⚠️  发现 $warnings 个警告，建议修复后部署${NC}"
    echo ""
    if [ ! -f .env ]; then
        log_info "1. 创建环境变量: cp .env.example .env"
        log_info "2. 编辑配置: nano .env"
        log_info "3. 运行部署: bash scripts/fix-database.sh"
    else
        log_info "1. 修复上述警告"
        log_info "2. 运行部署: bash scripts/fix-database.sh"
    fi
    echo ""
    exit 0
else
    echo -e "${RED}❌ 发现 $errors 个错误和 $warnings 个警告${NC}"
    echo ""
    echo "请修复以下问题后重试："
    echo ""
    if [ ! -f .env ]; then
        log_info "1. 创建环境变量: cp .env.example .env"
    fi
    if [ ! -f database.config.json ]; then
        log_info "2. 确保 database.config.json 存在"
    fi
    if [ ! -f docker/postgres/init/init.sql ]; then
        log_info "3. 确保 docker/postgres/init/init.sql 存在"
    fi
    echo ""
    exit 1
fi
