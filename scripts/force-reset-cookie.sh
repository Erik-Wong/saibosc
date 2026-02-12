#!/bin/bash

# ==========================================
# Cookie 强制清除和重置脚本
# 用于解决 Cookie 值不匹配问题
# ==========================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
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

log_step() {
    echo -e "${CYAN}[Step]${NC} $1"
}

log_section() {
    echo ""
    echo "================================"
    echo "  $1"
    echo "================================"
    echo ""
}

# 检查参数
if [ -z "$1" ]; then
    echo "用法: bash scripts/force-reset-cookie.sh <base_url>"
    echo ""
    echo "示例:"
    echo "  bash scripts/force-reset-cookie.sh http://localhost"
    echo "  bash scripts/force-reset-cookie.sh https://your-domain.com"
    exit 1
fi

BASE_URL=$1

# 移除末尾的斜杠
BASE_URL=$(echo "$BASE_URL" | sed 's:/*$::')

log_section "Cookie 强制清除和重置 - $BASE_URL"

log_warn "警告：此操作将清除所有 Cookie 并强制重新登录"
echo ""

# 确认操作
read -p "是否继续？ (y/n): " confirm
if [ "$confirm" != "y" ]; then
    log_warn "操作已取消"
    exit 0
fi

# 创建临时目录保存 Cookie
TEMP_DIR=$(mktemp -d)
COOKIE_FILE="$TEMP_DIR/cookies.txt"

log_info "Cookie 文件: $COOKIE_FILE"
echo ""

# 步骤 1: 显示当前 Cookie 状态
log_step "1. 检查当前 Cookie 状态"
RESPONSE=$(curl -s "$BASE_URL/api/debug/cookie-tracker" 2>&1)

if echo "$RESPONSE" | grep -q '"serverSide"'; then
    HAS_SESSION=$(echo "$RESPONSE" | sed -n 's/.*"hasAdminSession":\([^,}]*\).*/\1/p')
    if [ "$HAS_SESSION" = "true" ]; then
        SESSION_VALUE=$(echo "$RESPONSE" | sed -n 's/.*"adminSessionValue":"\([^"]*\)".*/\1/p' | head -1)
        log_info "服务器端 Cookie: 存在"
        log_info "Cookie 值: ${SESSION_VALUE:0:20}..."
    else
        log_info "服务器端 Cookie: 不存在"
    fi
else
    log_warn "无法获取 Cookie 状态"
fi
echo ""

# 步骤 2: 清除服务器端 Cookie
log_step "2. 清除服务器端 Cookie"
RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" \
  -X POST "$BASE_URL/api/debug/cookie-tracker" \
  -H "Content-Type: application/json" \
  -d '{"action":"clear-all"}' 2>&1)

if echo "$RESPONSE" | grep -q '"success":true'; then
    log_success "服务器端 Cookie 已清除"
else
    log_warn "清除服务器端 Cookie 可能失败"
fi

# 等待一下，确保清除生效
sleep 1
echo ""

# 步骤 3: 再次检查 Cookie 状态
log_step "3. 验证清除结果"
RESPONSE=$(curl -s "$BASE_URL/api/debug/cookie-tracker" 2>&1)

if echo "$RESPONSE" | grep -q '"serverSide"'; then
    HAS_SESSION=$(echo "$RESPONSE" | sed -n 's/.*"hasAdminSession":\([^,}]*\).*/\1/p')
    if [ "$HAS_SESSION" = "true" ]; then
        log_warn "服务器端仍然有 Cookie，可能需要手动清除"
    else
        log_success "服务器端 Cookie 已清除"
    fi
fi
echo ""

# 步骤 4: 重新登录
log_step "4. 重新登录"
log_info "使用默认账号登录 (admin / admin123)"
echo ""

LOGIN_RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" \
  -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' 2>&1)

echo "登录响应: $LOGIN_RESPONSE"
echo ""

if echo "$LOGIN_RESPONSE" | grep -q '"success":true'; then
    log_success "登录成功"

    # 提取用户 ID
    USER_ID=$(echo "$LOGIN_RESPONSE" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p' | head -1)
    if [ -n "$USER_ID" ]; then
        echo "用户 ID: $USER_ID"
    fi
else
    log_error "登录失败"
    ERROR=$(echo "$LOGIN_RESPONSE" | sed -n 's/.*"error":"\([^"]*\)".*/\1/p')
    if [ -n "$ERROR" ]; then
        echo "错误: $ERROR"
    fi

    # 检查是否是用户不存在
    if echo "$ERROR" | grep -qi "用户名或密码错误"; then
        echo ""
        log_warn "用户名或密码错误，可能需要重置管理员账号"
        echo ""
        echo "运行以下命令重置管理员账号："
        echo "  bash scripts/create-admin.sh"
    fi

    rm -rf "$TEMP_DIR"
    exit 1
fi
echo ""

# 步骤 5: 检查新的 Cookie
log_step "5. 检查新的 Cookie"
if [ -f "$COOKIE_FILE" ]; then
    echo "Cookie 文件内容:"
    cat "$COOKIE_FILE"
    echo ""

    if grep -q "admin_session" "$COOKIE_FILE"; then
        log_success "新 Cookie 已设置"

        # 提取 Cookie 值
        COOKIE_VALUE=$(grep "admin_session" "$COOKIE_FILE" | sed -n 's/.*admin_session[[:space:]]*\([^[:space:]]*\).*/\1/p')
        if [ -n "$COOKIE_VALUE" ]; then
            echo "新 Cookie 值: ${COOKIE_VALUE:0:20}..."
        fi

        # 检查 Cookie 配置
        DOMAIN=$(grep "admin_session" "$COOKIE_FILE" | awk '{print $1}')
        SECURE=$(grep "admin_session" "$COOKIE_FILE" | awk '{print $4}')
        PATH=$(grep "admin_session" "$COOKIE_FILE" | awk '{print $6}')

        echo ""
        log_info "Cookie 配置:"
        echo "  Domain: $DOMAIN"
        echo "  Secure: $SECURE"
        echo "  Path: $PATH"
    else
        log_warn "Cookie 文件中未找到 admin_session"
    fi
else
    log_error "Cookie 文件未创建"
fi
echo ""

# 步骤 6: 验证会话
log_step "6. 验证会话"
AUTH_RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" "$BASE_URL/api/auth/me" 2>&1)

echo "会话验证响应: $AUTH_RESPONSE"
echo ""

if echo "$AUTH_RESPONSE" | grep -q '"success":true'; then
    log_success "会话验证成功 - Cookie 正常工作！"
    echo ""

    # 检查 Cookie 匹配
    RESPONSE=$(curl -s "$BASE_URL/api/debug/cookie-tracker" 2>&1)
    COOKIE_MATCH=$(echo "$RESPONSE" | sed -n 's/.*"cookieMatch":\([^,}]*\).*/\1/p')

    if [ "$COOKIE_MATCH" = "true" ]; then
        log_success "服务器端和请求端的 Cookie 值匹配"
    else
        log_warn "Cookie 值不匹配（可能是正常情况，因为是独立请求）"
    fi

    log_section "重置成功"

    log_success "Cookie 已成功重置，现在可以正常登录！"
    echo ""
    echo "下一步："
    echo "  1. 清除浏览器中的所有 Cookie"
    echo "  2. 刷新浏览器页面"
    echo "  3. 使用 admin / admin123 登录"
    echo ""
    echo "清除浏览器 Cookie 的方法："
    echo "  - Chrome/Edge: Ctrl+Shift+Delete"
    echo "  - Firefox: Ctrl+Shift+Delete"
    echo "  - Safari: Cmd+Option+E (Mac)"

elif echo "$AUTH_RESPONSE" | grep -q '"success":false'; then
    log_error "会话验证失败"
    ERROR=$(echo "$AUTH_RESPONSE" | sed -n 's/.*"error":"\([^"]*\)".*/\1/p')
    if [ -n "$ERROR" ]; then
        echo "错误: $ERROR"
    fi
    echo ""

    # 如果是"用户不存在"错误
    if echo "$ERROR" | grep -qi "用户不存在"; then
        log_warn "用户 ID 不存在，可能需要重置管理员账号"
        echo ""
        echo "运行以下命令重置管理员账号："
        echo "  bash scripts/create-admin.sh"
    fi

    log_section "重置失败"

    log_error "Cookie 重置失败，请检查以下事项："
    echo ""
    echo "1. 检查管理员账号是否存在："
    echo "   bash scripts/create-admin.sh"
    echo ""
    echo "2. 检查数据库连接："
    echo "   docker-compose exec db psql -U saibosc_user -d website_sbsc -c 'SELECT * FROM users;'"
    echo ""
    echo "3. 检查服务器日志："
    echo "   docker-compose logs --tail=50 web"
    echo ""
    echo "4. 检查 Cookie 配置："
    echo "   cat .env | grep COOKIE"
else
    log_warn "无法解析会话验证响应"
fi

# 清理临时文件
rm -rf "$TEMP_DIR"

echo ""
log_section "操作完成"
