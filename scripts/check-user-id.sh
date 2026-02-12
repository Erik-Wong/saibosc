#!/bin/bash

# ==========================================
# 用户 ID 检查脚本
# 用于检查用户 ID 和 Cookie 的匹配情况
# ==========================================

set -e

echo "================================"
echo "  用户 ID 检查"
echo "================================"
echo ""

# 检查 Docker Compose 是否可用
if docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

# 查询管理员用户 ID
echo "管理员用户信息："
echo "--------------------------------"

USER_INFO=$($DOCKER_COMPOSE exec -T db psql -U saibosc_user -d website_sbsc -t -c \
  "SELECT id, username, email, is_active, created_at FROM users WHERE username = 'admin';" 2>&1)

if [ -z "$USER_INFO" ]; then
    echo "❌ 未找到管理员用户！"
    echo ""
    echo "请运行以下命令创建管理员账号："
    echo "  bash scripts/create-admin.sh"
    exit 1
fi

echo "$USER_INFO"
echo ""

# 提取用户 ID
USER_ID=$(echo "$USER_INFO" | awk '{print $1}')
echo "当前管理员用户 ID: $USER_ID"
echo ""

# 检查用户状态
IS_ACTIVE=$(echo "$USER_INFO" | awk '{print $4}')
if [ "$IS_ACTIVE" = "t" ]; then
    echo "✓ 用户状态：激活"
else
    echo "✗ 用户状态：禁用"
    echo ""
    echo "启用用户："
    echo "  docker-compose exec db psql -U saibosc_user -d website_sbsc \\"
    echo "    -c \"UPDATE users SET is_active = true WHERE username = 'admin';\""
fi

echo ""
echo "================================"
echo "  解决方案"
echo "================================"
echo ""
echo "如果 Cookie 值不匹配，请执行以下步骤："
echo ""
echo "1. 清除浏览器中的所有 Cookie"
echo "   - 按 F12 打开开发者工具"
echo "   - 进入 Application → Cookies"
echo "   - 删除所有 Cookie"
echo ""
echo "2. 关闭所有浏览器窗口"
echo "   - 完全关闭，不要只关闭标签页"
echo ""
echo "3. 重新打开浏览器并登录"
echo "   - 访问: https://your-domain.com/admin/login"
echo "   - 使用: admin / admin123"
echo ""
echo "4. 验证登录"
echo "   - 访问: https://your-domain.com/debug/auth"
echo "   - 应该显示\"已登录\""
echo ""
echo "如果问题仍然存在，请重置管理员账号："
echo "  bash scripts/create-admin.sh"
