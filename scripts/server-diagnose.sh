#!/bin/bash

#############################################
# 服务器登录问题诊断脚本
# 在服务器上运行此脚本来检查登录问题
#############################################

set -e

echo "========================================"
echo "服务器登录问题诊断"
echo "========================================"
echo ""

# 1. 检查服务状态
echo "1. 检查服务状态..."
echo "----------------------------------------"

# 检查 Docker 容器状态
if command -v docker-compose &> /dev/null; then
    echo "Docker Compose 容器状态:"
    docker-compose ps
elif command -v docker &> /dev/null; then
    echo "Docker 容器状态:"
    docker ps -a | grep -E "web|app|next"
else
    echo "⚠️  未找到 Docker 或 Docker Compose"
fi

echo ""

# 2. 检查服务是否正在运行
echo "2. 检查 Web 服务是否正在运行..."
echo "----------------------------------------"

# 检查端口 5000
if netstat -tuln 2>/dev/null | grep -q ':5000'; then
    echo "✅ 端口 5000 正在监听"
else
    echo "❌ 端口 5000 未监听"
fi

echo ""

# 3. 测试服务响应
echo "3. 测试服务响应..."
echo "----------------------------------------"

# 测试登录 API
echo "测试登录 API..."
LOGIN_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"admin123"}' \
    http://localhost:5000/api/auth/login)

echo "响应: $LOGIN_RESPONSE"

if echo "$LOGIN_RESPONSE" | grep -q '"success":true'; then
    echo "✅ 登录 API 正常工作"

    # 检查 Cookie
    if echo "$LOGIN_RESPONSE" | grep -q 'set-cookie'; then
        echo "✅ Cookie 设置正常"
    else
        echo "⚠️  Cookie 可能未设置"
    fi
else
    echo "❌ 登录 API 返回错误"
fi

echo ""

# 4. 检查数据库连接
echo "4. 检查数据库连接..."
echo "----------------------------------------"

if [ -f ".env" ]; then
    echo "找到 .env 文件"

    # 提取数据库配置
    if grep -q "PG_HOST" .env; then
        echo "数据库配置:"
        echo "  Host: $(grep PG_HOST .env | cut -d'=' -f2)"
        echo "  Port: $(grep PG_PORT .env | cut -d'=' -f2)"
        echo "  Database: $(grep PG_DATABASE .env | cut -d'=' -f2)"
        echo "  User: $(grep PG_USER .env | cut -d'=' -f2)"
    else
        echo "⚠️  未找到数据库配置"
    fi
else
    echo "⚠️  未找到 .env 文件"
fi

echo ""

# 5. 检查 Cookie 配置
echo "5. 检查 Cookie 配置..."
echo "----------------------------------------"

if [ -f ".env" ]; then
    if grep -q "COOKIE_SECURE" .env; then
        echo "COOKIE_SECURE=$(grep COOKIE_SECURE .env | cut -d'=' -f2)"
    else
        echo "⚠️  未设置 COOKIE_SECURE（将使用默认值）"
    fi

    if grep -q "COOKIE_DOMAIN" .env; then
        echo "COOKIE_DOMAIN=$(grep COOKIE_DOMAIN .env | cut -d'=' -f2)"
    else
        echo "⚠️  未设置 COOKIE_DOMAIN（将使用默认值）"
    fi
else
    echo "⚠️  未找到 .env 文件"
fi

echo ""

# 6. 检查日志
echo "6. 检查最近的应用日志..."
echo "----------------------------------------"

if [ -f "/opt/logs/app/app.log" ]; then
    echo "最近 20 行日志:"
    tail -n 20 /opt/logs/app/app.log
elif [ -f "logs/app.log" ]; then
    echo "最近 20 行日志:"
    tail -n 20 logs/app.log
elif docker-compose &> /dev/null; then
    echo "Docker Compose 日志 (最近 20 行):"
    docker-compose logs --tail=20 web 2>/dev/null || docker-compose logs --tail=20 app 2>/dev/null || echo "无法获取日志"
else
    echo "⚠️  未找到日志文件"
fi

echo ""

# 7. 检查 HTTPS 配置
echo "7. 检查 HTTPS 配置..."
echo "----------------------------------------"

if command -v curl &> /dev/null; then
    DOMAIN=$(grep -E "^NEXT_PUBLIC_SITE_URL|^SITE_URL" .env 2>/dev/null | cut -d'=' -f2 | sed 's/https:\/\///' | sed 's/http:\/\///' | sed 's/\/$//' || echo "")

    if [ -n "$DOMAIN" ]; then
        echo "域名: $DOMAIN"

        # 测试 HTTPS
        echo "测试 HTTPS 连接..."
        if curl -I --max-time 5 https://$DOMAIN 2>/dev/null | grep -q "HTTP"; then
            echo "✅ HTTPS 配置正常"

            # 检查 SSL 证书
            EXPIRY=$(echo | openssl s_client -servername $DOMAIN -connect $DOMAIN:443 2>/dev/null | openssl x509 -noout -dates 2>/dev/null | grep notAfter | cut -d'=' -f2 || echo "")
            if [ -n "$EXPIRY" ]; then
                echo "SSL 证书有效期至: $EXPIRY"
            fi
        else
            echo "⚠️  HTTPS 不可用，可能配置为 HTTP"
        fi

        # 测试 HTTP
        echo ""
        echo "测试 HTTP 连接..."
        if curl -I --max-time 5 http://$DOMAIN 2>/dev/null | grep -q "HTTP"; then
            echo "⚠️  HTTP 也可访问（建议只使用 HTTPS）"
        fi
    else
        echo "⚠️  未找到域名配置"
    fi
fi

echo ""

# 8. 检查数据库用户数据
echo "8. 检查数据库用户数据..."
echo "----------------------------------------"

if command -v docker &> /dev/null; then
    # 尝试在容器中运行诊断
    echo "尝试在 Web 容器中运行数据库诊断..."

    if docker-compose &> /dev/null; then
        docker-compose exec -T web node scripts/diagnose-login.js 2>/dev/null || \
        docker-compose exec -T app node scripts/diagnose-login.js 2>/dev/null || \
        echo "⚠️  无法在容器中运行诊断"
    elif docker ps | grep -q "web"; then
        WEB_CONTAINER=$(docker ps | grep web | awk '{print $1}')
        docker exec -T $WEB_CONTAINER node scripts/diagnose-login.js 2>/dev/null || \
        echo "⚠️  无法在容器中运行诊断"
    else
        echo "⚠️  未找到 Web 容器"
    fi
else
    echo "⚠️  Docker 不可用"
fi

echo ""

# 9. 提供解决方案建议
echo "========================================"
echo "诊断完成"
echo "========================================"
echo ""
echo "常见问题和解决方案："
echo ""
echo "问题1: 登录 API 返回成功，但浏览器无法登录"
echo "解决: 检查 Cookie 配置"
echo "  - 如果使用 HTTPS: COOKIE_SECURE=true"
echo "  - 如果使用 HTTP: COOKIE_SECURE=false"
echo "  - 检查 COOKIE_DOMAIN 是否与域名匹配"
echo ""
echo "问题2: 提示'用户名或密码错误'"
echo "解决: 运行数据库诊断脚本重置密码"
echo "  docker-compose exec web node scripts/diagnose-login.js"
echo ""
echo "问题3: Cookie 未被浏览器保存"
echo "解决: 检查浏览器设置"
echo "  - 确保浏览器允许 Cookie"
echo "  - 清除浏览器缓存后重试"
echo "  - 检查是否使用了隐私模式"
echo ""
echo "问题4: 服务无法启动"
echo "解决: 检查日志"
echo "  docker-compose logs web"
echo "  或查看日志文件"
echo ""
echo "详细信息请参考: SERVER_LOGIN_TROUBLESHOOTING.md"
