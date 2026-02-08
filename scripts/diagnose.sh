#!/bin/bash

# 快速诊断脚本
# 用于快速检查项目状态和常见问题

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

log_section "赛博生成 - 快速诊断"

# 1. 检查 Docker 环境
log_info "检查 Docker 环境..."
if command -v docker &> /dev/null; then
    log_success "Docker 已安装"
    docker --version
else
    log_error "Docker 未安装"
    exit 1
fi

# 2. 检查容器状态
log_section "容器状态"

# 检查容器是否运行
container_status=$(docker compose ps --format json 2>/dev/null || echo "[]")

if [ "$container_status" = "[]" ]; then
    log_warn "容器未运行"
    log_info "启动容器：docker compose up -d"
    exit 1
fi

# 检查每个容器
docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"

# 3. 检查应用健康
log_section "应用健康检查"

# 检查 Nginx
if docker compose ps nginx | grep -q "Up"; then
    log_success "Nginx 容器运行中"

    # 测试 Nginx 健康检查端点
    if curl -s http://localhost/health > /dev/null 2>&1; then
        log_success "Nginx 健康检查通过"
    else
        log_error "Nginx 健康检查失败"
        log_info "检查 Nginx 日志：docker compose logs nginx --tail=20"
    fi
else
    log_error "Nginx 容器未运行"
fi

# 检查应用
if docker compose ps app | grep -q "Up"; then
    log_success "应用容器运行中"

    # 测试应用健康检查端点
    if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
        log_success "应用健康检查通过"
    else
        log_warn "应用健康检查失败（可能是正常的，如果没有 /api/health 端点）"
    fi
else
    log_error "应用容器未运行"
fi

# 检查数据库
if docker compose ps db | grep -q "Up"; then
    log_success "数据库容器运行中"

    # 测试数据库连接
    if docker compose exec -T db pg_isready -U saibosc_user -d website_sbsc 2>&1 | grep -q "accepting connections"; then
        log_success "数据库连接正常"
    else
        log_error "数据库连接失败"
    fi
else
    log_error "数据库容器未运行"
fi

# 4. 检查端口占用
log_section "端口占用检查"

ports=("80" "443" "5000" "5432")
for port in "${ports[@]}"; do
    if ss -tuln 2>/dev/null | grep -q ":$port "; then
        process=$(ss -tuln 2>/dev/null | grep ":$port " | awk '{print $5, $6}' | head -1)
        log_success "端口 $port 已监听 ($process)"
    else
        log_warn "端口 $port 未监听"
    fi
done

# 5. 检查 SSL 证书
log_section "SSL 证书检查"

if [ -f docker/nginx/ssl/fullchain.pem ] && [ -f docker/nginx/ssl/privkey.pem ]; then
    log_success "SSL 证书文件存在"

    # 检查证书有效期
    if command -v openssl &> /dev/null; then
        expiry=$(openssl x509 -enddate -noout -in docker/nginx/ssl/fullchain.pem 2>/dev/null | cut -d= -f2 || echo "未知")
        log_info "证书有效期至：$expiry"
    fi
else
    log_warn "SSL 证书文件不存在"
    log_info "当前配置使用 HTTP 模式"
    log_info "如需使用 HTTPS，请配置 SSL 证书或运行："
    log_info "  bash scripts/switch-nginx-mode.sh http"
fi

# 6. 检查数据库数据
log_section "数据库数据检查"

if docker compose ps db | grep -q "Up"; then
    # 检查表
    tables=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1 | awk '{print $3}' | tail -n +3 | wc -l)

    if [ "$tables" -ge 4 ]; then
        log_success "数据库表正常（$tables 个表）"
    else
        log_warn "数据库表不足（$tables 个表，建议至少 4 个）"
        log_info "运行数据库修复：bash scripts/fix-database.sh"
    fi

    # 检查数据
    website_sections_count=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT COUNT(*) FROM website_sections;" 2>&1 | tr -d ' ' || echo "0")
    theme_settings_count=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT COUNT(*) FROM theme_settings;" 2>&1 | tr -d ' ' || echo "0")
    partners_count=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT COUNT(*) FROM partners;" 2>&1 | tr -d ' ' || echo "0")

    if [ "$website_sections_count" -ge 5 ]; then
        log_success "网站板块数据正常（$website_sections_count 条）"
    else
        log_warn "网站板块数据不足（$website_sections_count 条，建议至少 5 条）"
    fi

    if [ "$theme_settings_count" -ge 8 ]; then
        log_success "主题设置数据正常（$theme_settings_count 条）"
    else
        log_warn "主题设置数据不足（$theme_settings_count 条，建议至少 8 条）"
    fi

    if [ "$partners_count" -ge 6 ]; then
        log_success "合作品牌数据正常（$partners_count 条）"
    else
        log_warn "合作品牌数据不足（$partners_count 条，建议至少 6 条）"
    fi

    if [ "$website_sections_count" -lt 5 ] || [ "$theme_settings_count" -lt 8 ] || [ "$partners_count" -lt 6 ]; then
        log_info "运行数据库修复：bash scripts/fix-database.sh"
    fi
fi

# 7. 访问地址
log_section "访问地址"

if ss -tuln 2>/dev/null | grep -q ":80 "; then
    log_success "HTTP 地址：http://localhost"
else
    log_warn "HTTP 未启动"
fi

if ss -tuln 2>/dev/null | grep -q ":443 "; then
    if [ -f docker/nginx/ssl/fullchain.pem ]; then
        log_success "HTTPS 地址：https://localhost"
    else
        log_warn "HTTPS 端口已监听，但缺少 SSL 证书"
    fi
fi

# 8. 常见问题建议
log_section "常见问题建议"

has_issues=false

# 检查 502 错误
if docker compose ps nginx | grep -q "Up" && docker compose ps app | grep -q "Up"; then
    if ! curl -s http://localhost/health > /dev/null 2>&1; then
        log_warn "可能存在 502 错误"
        log_info "建议运行：bash scripts/switch-nginx-mode.sh http"
        has_issues=true
    fi
fi

# 检查数据缺失
if docker compose ps db | grep -q "Up"; then
    website_sections_count=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT COUNT(*) FROM website_sections;" 2>&1 | tr -d ' ' || echo "0")
    if [ "$website_sections_count" -lt 5 ]; then
        log_warn "数据库数据缺失"
        log_info "建议运行：bash scripts/fix-database.sh"
        has_issues=true
    fi
fi

if [ "$has_issues" = false ]; then
    log_success "未发现明显问题"
fi

log_section "诊断完成"
