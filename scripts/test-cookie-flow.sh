#!/bin/bash

# ==========================================
# Cookie 追踪测试脚本
# 用于诊断 Cookie 在请求中是否被正确发送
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
    echo "用法: bash scripts/test-cookie-flow.sh <base_url>"
    echo ""
    echo "示例:"
    echo "  bash scripts/test-cookie-flow.sh http://localhost"
    echo "  bash scripts/test-cookie-flow.sh https://your-domain.com"
    exit 1
fi

BASE_URL=$1

# 移除末尾的斜杠
BASE_URL=$(echo "$BASE_URL" | sed 's:/*$::')

log_section "Cookie 追踪测试 - $BASE_URL"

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

# 检查响应是否为空
if [ -z "$RESPONSE" ]; then
    log_error "清除 Cookie 失败：响应为空"
    exit 1
fi

# 尝试解析 JSON，如果失败则显示原始响应
if echo "$RESPONSE" | jq . > /dev/null 2>&1; then
    echo "$RESPONSE" | jq .
else
    log_warn "JSON 解析失败，显示原始响应:"
    echo "$RESPONSE"
    echo ""
    log_info "继续测试..."
fi

log_success "已尝试清除所有 Cookie"
echo ""

# 步骤 2: 检查 Cookie 状态
log_step "2. 检查初始 Cookie 状态"
RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" "$BASE_URL/api/debug/cookie-tracker" 2>&1)

if [ -z "$RESPONSE" ]; then
    log_error "获取 Cookie 状态失败：响应为空"
    exit 1
fi

# 解析响应
if echo "$RESPONSE" | jq . > /dev/null 2>&1; then
    echo "$RESPONSE" | jq .

    SERVER_HAS_SESSION=$(echo "$RESPONSE" | jq -r '.data.serverSide.hasAdminSession' 2>/dev/null || echo "false")
    REQUEST_HAS_SESSION=$(echo "$RESPONSE" | jq -r '.data.requestSide.hasAdminSession' 2>/dev/null || echo "false")

    if [ "$SERVER_HAS_SESSION" = "true" ]; then
        log_warn "服务器端仍然有 Cookie，清除可能失败"
    else
        log_success "服务器端无 Cookie（符合预期）"
    fi

    if [ "$REQUEST_HAS_SESSION" = "true" ]; then
        log_warn "请求头中仍然有 Cookie，清除可能失败"
    else
        log_success "请求头中无 Cookie（符合预期）"
    fi
else
    log_warn "JSON 解析失败，跳过详细检查"
    echo "原始响应: $RESPONSE"
fi
echo ""

# 步骤 3: 登录
log_step "3. 执行登录操作"
LOGIN_RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" \
  -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' 2>&1)

if [ -z "$LOGIN_RESPONSE" ]; then
    log_error "登录失败：响应为空"
    exit 1
fi

# 解析登录响应
if echo "$LOGIN_RESPONSE" | jq . > /dev/null 2>&1; then
    echo "$LOGIN_RESPONSE" | jq .

    LOGIN_SUCCESS=$(echo "$LOGIN_RESPONSE" | jq -r '.success' 2>/dev/null || echo "false")

    if [ "$LOGIN_SUCCESS" = "true" ]; then
        log_success "登录成功"
        USER_ID=$(echo "$LOGIN_RESPONSE" | jq -r '.data.id' 2>/dev/null || echo "未知")
        echo "用户 ID: $USER_ID"
    else
        log_error "登录失败"
        ERROR=$(echo "$LOGIN_RESPONSE" | jq -r '.error' 2>/dev/null || echo "未知错误")
        echo "错误: $ERROR"
        exit 1
    fi
else
    log_error "JSON 解析失败"
    echo "原始响应: $LOGIN_RESPONSE"
    exit 1
fi
echo ""

# 步骤 4: 检查登录后的 Cookie
log_step "4. 检查登录后的 Cookie"
RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" "$BASE_URL/api/debug/cookie-tracker" 2>&1)

if [ -z "$RESPONSE" ]; then
    log_error "获取 Cookie 状态失败：响应为空"
    exit 1
fi

# 解析响应
if echo "$RESPONSE" | jq . > /dev/null 2>&1; then
    echo "$RESPONSE" | jq .

    SERVER_HAS_SESSION=$(echo "$RESPONSE" | jq -r '.data.serverSide.hasAdminSession' 2>/dev/null || echo "false")
    SERVER_SESSION_VALUE=$(echo "$RESPONSE" | jq -r '.data.serverSide.adminSessionValue' 2>/dev/null || echo "null")
    REQUEST_HAS_SESSION=$(echo "$RESPONSE" | jq -r '.data.requestSide.hasAdminSession' 2>/dev/null || echo "false")
    REQUEST_SESSION_VALUE=$(echo "$RESPONSE" | jq -r '.data.requestSide.adminSessionValue' 2>/dev/null || echo "null")
    COOKIE_MATCH=$(echo "$RESPONSE" | jq -r '.data.analysis.cookieMatch' 2>/dev/null || echo "false")

    log_info "服务器端 Cookie: $SERVER_HAS_SESSION"
    log_info "请求头 Cookie: $REQUEST_HAS_SESSION"
    log_info "Cookie 匹配: $COOKIE_MATCH"
else
    log_warn "JSON 解析失败，跳过详细检查"
    echo "原始响应: $RESPONSE"
    SERVER_HAS_SESSION="false"
    REQUEST_HAS_SESSION="false"
    COOKIE_MATCH="false"
fi

# 检查 Cookie 文件内容
echo ""
log_info "Cookie 文件内容:"
if [ -f "$COOKIE_FILE" ]; then
    cat "$COOKIE_FILE"
else
    echo "（无 Cookie 文件）"
fi
echo ""

# 步骤 5: 测试会话验证
log_step "5. 测试会话验证"
AUTH_RESPONSE=$(curl -s -c "$COOKIE_FILE" -b "$COOKIE_FILE" "$BASE_URL/api/auth/me" 2>&1)

if [ -z "$AUTH_RESPONSE" ]; then
    log_error "会话验证失败：响应为空"
    AUTH_SUCCESS="false"
else
    if echo "$AUTH_RESPONSE" | jq . > /dev/null 2>&1; then
        echo "$AUTH_RESPONSE" | jq .
        AUTH_SUCCESS=$(echo "$AUTH_RESPONSE" | jq -r '.success' 2>/dev/null || echo "false")

        if [ "$AUTH_SUCCESS" = "true" ]; then
            log_success "会话验证成功"
        else
            log_error "会话验证失败"
            ERROR=$(echo "$AUTH_RESPONSE" | jq -r '.error' 2>/dev/null || echo "未知错误")
            echo "错误: $ERROR"
        fi
    else
        log_warn "JSON 解析失败"
        echo "原始响应: $AUTH_RESPONSE"
        AUTH_SUCCESS="false"
    fi
fi
echo ""

# 步骤 6: 诊断分析
log_step "6. 诊断分析"

if [ "$SERVER_HAS_SESSION" = "true" ]; then
    log_success "服务器端成功设置 Cookie"
else
    log_error "服务器端未设置 Cookie"
fi

if [ "$REQUEST_HAS_SESSION" = "true" ]; then
    log_success "请求头成功发送 Cookie"
else
    log_error "请求头未发送 Cookie - 这是问题的根源！"
fi

if [ "$COOKIE_MATCH" = "true" ]; then
    log_success "服务器端和请求头的 Cookie 值匹配"
else
    log_error "服务器端和请求头的 Cookie 值不匹配"
fi

if [ "$AUTH_SUCCESS" = "true" ]; then
    log_success "会话验证成功 - Cookie 正常工作"
else
    log_error "会话验证失败 - Cookie 未被正确处理"
fi

echo ""

# 步骤 7: 显示配置信息
log_step "7. 显示环境配置"
RESPONSE=$(curl -s "$BASE_URL/api/debug/cookie-tracker" 2>&1)

if echo "$RESPONSE" | jq . > /dev/null 2>&1; then
    echo "$RESPONSE" | jq '.data.environment' 2>/dev/null || echo "无法获取环境配置"
else
    log_warn "JSON 解析失败"
    echo "原始响应: $RESPONSE"
fi
echo ""

# 步骤 8: 提供诊断建议
log_section "诊断建议"

if [ "$REQUEST_HAS_SESSION" = "false" ] && [ "$SERVER_HAS_SESSION" = "true" ]; then
    log_error "问题确认：Cookie 在请求中未被发送"
    echo ""
    echo "可能的原因："
    echo "  1. Cookie 配置错误（Secure 或 Domain 不匹配）"
    echo "  2. 浏览器隐私设置阻止 Cookie 发送"
    echo "  3. 反向代理（Nginx/OpenResty）未正确转发 Cookie"
    echo ""
    echo "解决方案："
    echo "  1. 检查 .env 文件中的 Cookie 配置"
    echo "  2. 使用 /debug/cookies 页面诊断 Cookie 问题"
    echo "  3. 检查 Nginx/OpenResty 配置是否正确转发 Cookie"
    echo "  4. 尝试使用 /debug/auth 页面的测试登录功能"
    echo ""
    echo "检查 Cookie 配置："
    echo "  cat .env | grep COOKIE"
    echo ""
elif [ "$COOKIE_MATCH" = "false" ]; then
    log_error "问题确认：Cookie 值不匹配"
    echo ""
    echo "可能的原因："
    echo "  1. Cookie 值被修改"
    echo "  2. 使用了过期的 Cookie"
    echo "  3. 浏览器缓存了旧 Cookie"
    echo ""
    echo "解决方案："
    echo "  1. 清除浏览器 Cookie 和缓存"
    echo "  2. 清除服务器端的 Cookie"
    echo "  3. 重新登录"
    echo ""
else
    log_success "Cookie 工作正常"
    echo ""
    echo "如果仍然有问题，请检查："
    echo "  1. 管理员账号是否存在"
    echo "  2. 用户是否被激活"
    echo "  3. 数据库连接是否正常"
    echo ""
fi

# 清理临时文件
rm -rf "$TEMP_DIR"

log_section "测试完成"
