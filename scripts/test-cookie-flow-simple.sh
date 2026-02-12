#!/bin/bash

# ==========================================
# Cookie 追踪测试脚本（简化版）
# 不依赖 jq，使用 grep 和 sed 解析 JSON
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
    echo "用法: bash scripts/test-cookie-flow-simple.sh <base_url>"
    echo ""
    echo "示例:"
    echo "  bash scripts/test-cookie-flow-simple.sh http://localhost"
    echo "  bash scripts/test-cookie-flow-simple.sh https://your-domain.com"
    exit 1
fi

BASE_URL=$1

# 移除末尾的斜杠
BASE_URL=$(echo "$BASE_URL" | sed 's:/*$::')

log_section "Cookie 追踪测试（简化版） - $BASE_URL"

# 创建临时目录保存 Cookie
TEMP_DIR=$(mktemp -d)
COOKIE_FILE="$TEMP_DIR/cookies.txt"

log_info "Cookie 文件: $COOKIE_FILE"
echo ""

# 步骤 1: 清除所有 Cookie
log_step "1. 清除所有 Cookie"
RESPONSE=$(curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/debug/cookie-tracker" \
  -H "Content-Type: application/json" \
  -d '{"action":"clear-all"}' 2>&1)

if echo "$RESPONSE" | grep -q '"success":true'; then
    log_success "已清除所有 Cookie"
else
    log_warn "清除 Cookie 可能失败，继续测试..."
fi
echo ""

# 步骤 2: 登录
log_step "2. 执行登录操作"
LOGIN_RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" \
  -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' 2>&1)

echo "登录响应: $LOGIN_RESPONSE"
echo ""

if echo "$LOGIN_RESPONSE" | grep -q '"success":true'; then
    log_success "登录成功"
    # 提取用户 ID（简化版）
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
    rm -rf "$TEMP_DIR"
    exit 1
fi
echo ""

# 步骤 3: 检查 Cookie 文件
log_step "3. 检查 Cookie 文件"
if [ -f "$COOKIE_FILE" ]; then
    log_success "Cookie 文件已创建"
    echo ""
    echo "Cookie 文件内容:"
    cat "$COOKIE_FILE"
    echo ""

    # 检查是否有 admin_session
    if grep -q "admin_session" "$COOKIE_FILE"; then
        log_success "Cookie 文件中包含 admin_session"
        # 提取 Cookie 值
        COOKIE_VALUE=$(grep "admin_session" "$COOKIE_FILE" | sed -n 's/.*admin_session[[:space:]]*\([^[:space:]]*\).*/\1/p')
        if [ -n "$COOKIE_VALUE" ]; then
            echo "Cookie 值: $COOKIE_VALUE"
        fi
    else
        log_warn "Cookie 文件中未找到 admin_session"
    fi
else
    log_error "Cookie 文件未创建"
fi
echo ""

# 步骤 4: 测试会话验证
log_step "4. 测试会话验证"
AUTH_RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" "$BASE_URL/api/auth/me" 2>&1)

echo "会话验证响应: $AUTH_RESPONSE"
echo ""

if echo "$AUTH_RESPONSE" | grep -q '"success":true'; then
    log_success "会话验证成功 - Cookie 正常工作！"
    echo ""
    log_section "测试通过"
    log_info "Cookie 配置正确，会话验证正常"
elif echo "$AUTH_RESPONSE" | grep -q '"success":false'; then
    log_error "会话验证失败"
    ERROR=$(echo "$AUTH_RESPONSE" | sed -n 's/.*"error":"\([^"]*\)".*/\1/p')
    if [ -n "$ERROR" ]; then
        echo "错误: $ERROR"
    fi
    echo ""

    # 提供诊断建议
    log_section "诊断建议"

    # 检查 Cookie 是否在文件中
    if [ -f "$COOKIE_FILE" ] && grep -q "admin_session" "$COOKIE_FILE"; then
        log_warn "问题：Cookie 在文件中，但未被正确发送或处理"
        echo ""
        echo "可能的原因："
        echo "  1. Cookie 配置错误（Secure 或 Domain）"
        echo "  2. 反向代理未正确转发 Cookie"
        echo "  3. 浏览器隐私设置阻止 Cookie"
        echo ""
        echo "解决方案："
        echo "  1. 检查 .env 文件中的 Cookie 配置"
        echo "  2. 检查 Nginx/OpenResty 配置"
        echo "  3. 清除浏览器 Cookie 后重试"
        echo ""
    else
        log_error "问题：Cookie 未被设置"
        echo ""
        echo "可能的原因："
        echo "  1. 登录 API 失败"
        echo "  2. Cookie 配置错误"
        echo "  3. 服务器端错误"
        echo ""
        echo "解决方案："
        echo "  1. 检查服务器日志"
        echo "  2. 检查 .env 配置"
        echo "  3. 重启服务"
        echo ""
    fi
else
    log_warn "无法解析会话验证响应"
fi

# 清理临时文件
rm -rf "$TEMP_DIR"

log_section "测试完成"
