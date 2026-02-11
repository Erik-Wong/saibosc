#!/bin/bash

# ==========================================
# 管理员账号初始化脚本
# 用于在服务器上创建或重置管理员账号
# ==========================================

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

# 默认管理员账号
DEFAULT_USERNAME="admin"
DEFAULT_PASSWORD="admin123"
DEFAULT_EMAIL="admin@saibosc.com"

# 解析参数
USERNAME=$DEFAULT_USERNAME
PASSWORD=$DEFAULT_PASSWORD
EMAIL=$DEFAULT_EMAIL

for arg in "$@"; do
    case $arg in
        --username=*)
        USERNAME="${arg#*=}"
        shift
        ;;
        --password=*)
        PASSWORD="${arg#*=}"
        shift
        ;;
        --email=*)
        EMAIL="${arg#*=}"
        shift
        ;;
        --help|-h)
        echo "用法: bash scripts/create-admin.sh [选项]"
        echo ""
        echo "选项："
        echo "  --username=<用户名>     管理员用户名（默认：admin）"
        echo "  --password=<密码>       管理员密码（默认：admin123）"
        echo "  --email=<邮箱>         管理员邮箱（默认：admin@saibosc.com）"
        echo "  --help, -h              显示帮助信息"
        echo ""
        exit 0
        ;;
    esac
done

log_section "管理员账号初始化"

log_info "账号信息："
echo "  用户名: $USERNAME"
echo "  密码: $PASSWORD"
echo "  邮箱: $EMAIL"
echo ""

# 确认操作
read -p "是否创建此管理员账号？ (y/n): " confirm
if [ "$confirm" != "y" ]; then
    log_warn "操作已取消"
    exit 0
fi

# 检查 Docker Compose 是否可用
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    log_error "未找到 Docker Compose"
    exit 1
fi

# 使用 docker 或 docker-compose
if docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

# 检查数据库容器是否运行
log_info "检查数据库容器状态..."

if $DOCKER_COMPOSE ps | grep -q "db.*Up"; then
    log_success "数据库容器正在运行"
else
    log_error "数据库容器未运行"
    log_info "请先启动数据库："
    echo "  $DOCKER_COMPOSE up -d db"
    exit 1
fi

# 检查管理员账号是否已存在
log_info "检查管理员账号是否已存在..."

EXISTING_USER=$($DOCKER_COMPOSE exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT username FROM users WHERE username = '$USERNAME';" 2>&1 | tr -d ' ')

if [ "$EXISTING_USER" = "$USERNAME" ]; then
    log_warn "管理员账号 '$USERNAME' 已存在"
    echo ""
    read -p "是否重置密码？ (y/n): " reset_confirm

    if [ "$reset_confirm" != "y" ]; then
        log_warn "操作已取消"
        exit 0
    fi

    log_info "重置管理员密码..."

    # 生成密码哈希
    PASSWORD_HASH=$($DOCKER_COMPOSE exec -T app node -e "
        const bcrypt = require('bcrypt');
        bcrypt.hash('$PASSWORD', 10).then(hash => console.log(hash));
    " 2>&1 | tail -1)

    # 更新密码
    $DOCKER_COMPOSE exec -T db psql -U saibosc_user -d website_sbsc -c "UPDATE users SET password = '$PASSWORD_HASH' WHERE username = '$USERNAME';" > /dev/null 2>&1

    if [ $? -eq 0 ]; then
        log_success "管理员密码已重置"
        echo ""
        log_info "登录信息："
        echo "  用户名: $USERNAME"
        echo "  密码: $PASSWORD"
        echo "  管理后台: https://your-domain.com/admin"
    else
        log_error "密码重置失败"
        exit 1
    fi
else
    log_info "创建新管理员账号..."

    # 生成密码哈希
    log_info "生成密码哈希..."
    PASSWORD_HASH=$($DOCKER_COMPOSE exec -T app node -e "
        const bcrypt = require('bcrypt');
        bcrypt.hash('$PASSWORD', 10).then(hash => console.log(hash));
    " 2>&1 | tail -1)

    if [ -z "$PASSWORD_HASH" ]; then
        log_error "密码哈希生成失败"
        log_error "请确保应用容器正在运行"
        exit 1
    fi

    # 创建管理员账号
    log_info "创建管理员账号..."

    $DOCKER_COMPOSE exec -T db psql -U saibosc_user -d website_sbsc -c "
        INSERT INTO users (id, username, password, email, role, is_active, created_at)
        VALUES (gen_random_uuid(), '$USERNAME', '$PASSWORD_HASH', '$EMAIL', 'admin', true, NOW())
        ON CONFLICT (username) DO UPDATE SET
            password = EXCLUDED.password,
            email = EXCLUDED.email;
    " > /dev/null 2>&1

    if [ $? -eq 0 ]; then
        log_success "管理员账号创建成功"
        echo ""
        log_info "登录信息："
        echo "  用户名: $USERNAME"
        echo "  密码: $PASSWORD"
        echo "  邮箱: $EMAIL"
        echo "  管理后台: https://your-domain.com/admin"
    else
        log_error "管理员账号创建失败"
        log_error "请检查数据库连接和权限"
        exit 1
    fi
fi

# 验证账号
echo ""
log_info "验证管理员账号..."

USER_COUNT=$($DOCKER_COMPOSE exec -T db psql -U saibosc_user -d website_sbsc -t -c "SELECT COUNT(*) FROM users WHERE username = '$USERNAME';" 2>&1 | tr -d ' ')

if [ "$USER_COUNT" = "1" ]; then
    log_success "验证成功：管理员账号存在"
else
    log_error "验证失败：管理员账号不存在"
    exit 1
fi

# 显示所有管理员账号
echo ""
log_info "当前所有管理员账号："

$DOCKER_COMPOSE exec -T db psql -U saibosc_user -d website_sbsc << 'EOF'
SELECT
    username AS "用户名",
    email AS "邮箱",
    role AS "角色",
    is_active AS "状态",
    created_at AS "创建时间"
FROM users
WHERE role = 'admin'
ORDER BY created_at DESC;
EOF

echo ""
log_section "初始化完成"

log_success "现在可以使用以下信息登录："
echo ""
echo "  用户名: $USERNAME"
echo "  密码: $PASSWORD"
echo "  管理后台: https://your-domain.com/admin"
echo ""
log_warn "首次登录后，请立即修改默认密码！"
