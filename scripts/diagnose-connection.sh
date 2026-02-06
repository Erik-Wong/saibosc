#!/bin/bash

# Docker 容器连接问题诊断脚本

echo "================================"
echo "  Docker 容器连接问题诊断工具"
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

log_info() {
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

log_step() {
    echo -e "${BLUE}[→]${NC} $1"
}

# 检查 1: Docker 是否运行
echo "================================"
echo "1. 检查 Docker 环境"
echo "================================"
if ! command -v docker &> /dev/null; then
    log_error "Docker 未安装"
    exit 1
fi
if ! docker ps &> /dev/null; then
    log_error "Docker 服务未运行"
    echo "请启动 Docker: sudo systemctl start docker"
    exit 1
fi
log_info "Docker 正在运行"
docker --version
echo ""

# 检查 2: Docker Compose 文件
echo "================================"
echo "2. 检查 Docker Compose 配置"
echo "================================"
if [ ! -f docker-compose.yml ]; then
    log_error "docker-compose.yml 不存在"
    exit 1
fi
log_info "docker-compose.yml 存在"

# 检查是否有备用配置
if [ -f docker-compose-alt-ports.yml ]; then
    log_info "发现备用端口配置: docker-compose-alt-ports.yml"
fi
echo ""

# 检查 3: 容器状态
echo "================================"
echo "3. 检查容器状态"
echo "================================"
if ! docker compose ps &> /dev/null; then
    log_error "Docker Compose 配置错误"
    docker compose ps
    exit 1
fi

echo "容器列表:"
docker compose ps
echo ""

# 检查每个容器
echo "容器详情:"
for service in db app nginx; do
    if docker compose ps -q $service &> /dev/null; then
        container_id=$(docker compose ps -q $service)
        if [ -n "$container_id" ]; then
            status=$(docker inspect --format='{{.State.Status}}' $container_id)
            if [ "$status" = "running" ]; then
                log_info "$service 容器正在运行"
            else
                log_error "$service 容器状态: $status"
                docker compose logs $service --tail=20
            fi
        else
            log_warn "$service 容器未创建"
        fi
    else
        log_warn "$service 服务不存在"
    fi
done
echo ""

# 检查 4: 端口监听
echo "================================"
echo "4. 检查端口监听"
echo "================================"

# 检查 5000 端口
log_step "检查 5000 端口 (应用)"
if netstat -tuln 2>/dev/null | grep -q ":5000 " || ss -tuln 2>/dev/null | grep -q ":5000 "; then
    log_info "5000 端口正在监听"
else
    log_error "5000 端口未监听"
fi

# 检查 80 端口
log_step "检查 80 端口 (HTTP)"
if netstat -tuln 2>/dev/null | grep -q ":80 " || ss -tuln 2>/dev/null | grep -q ":80 "; then
    log_info "80 端口正在监听"
    # 检查是否是我们的容器
    if docker compose ps nginx | grep -q "Up"; then
        log_info "Nginx 容器正在运行"
    else
        log_warn "80 端口被其他服务占用"
    fi
else
    if docker compose ps nginx | grep -q "Up"; then
        log_error "Nginx 容器正在运行但 80 端口未监听"
    else
        log_warn "80 端口未监听（Nginx 容器未运行）"
    fi
fi

# 检查 8080 端口（备用）
log_step "检查 8080 端口 (备用 HTTP)"
if netstat -tuln 2>/dev/null | grep -q ":8080 " || ss -tuln 2>/dev/null | grep -q ":8080 "; then
    log_info "8080 端口正在监听（使用备用端口）"
else
    echo "  8080 端口未监听"
fi

# 检查 443 端口
log_step "检查 443 端口 (HTTPS)"
if netstat -tuln 2>/dev/null | grep -q ":443 " || ss -tuln 2>/dev/null | grep -q ":443 "; then
    log_info "443 端口正在监听"
else
    echo "  443 端口未监听"
fi
echo ""

# 检查 5: 网络连接
echo "================================"
echo "5. 测试网络连接"
echo "================================"

# 获取服务器 IP
server_ip=$(hostname -I | awk '{print $1}')
log_step "服务器 IP: $server_ip"

# 测试本地连接
log_step "测试本地连接到应用 (5000 端口)"
if curl -sf -o /dev/null --max-time 5 http://localhost:5000 2>&1; then
    log_info "本地连接成功"
else
    log_error "本地连接失败"
fi

# 测试 Nginx（如果运行）
if docker compose ps nginx | grep -q "Up"; then
    log_step "测试本地连接到 Nginx (80 端口)"
    if curl -sf -o /dev/null --max-time 5 http://localhost:80 2>&1; then
        log_info "Nginx 本地连接成功"
    else
        log_error "Nginx 本地连接失败"
    fi

    # 测试备用端口
    if curl -sf -o /dev/null --max-time 5 http://localhost:8080 2>&1; then
        log_info "备用端口 (8080) 连接成功"
    fi
fi
echo ""

# 检查 6: 容器日志
echo "================================"
echo "6. 检查容器日志（最近 20 行）"
echo "================================"

for service in app db nginx; do
    if docker compose ps $service | grep -q "Up"; then
        echo "--- $service 日志 ---"
        docker compose logs $service --tail=20
        echo ""
    fi
done

# 检查 7: 数据库连接
echo "================================"
echo "7. 检查数据库连接"
echo "================================"

if docker compose ps db | grep -q "Up"; then
    log_step "测试数据库连接"
    if docker compose exec -T db pg_isready -U saibosc_user -d website_sbsc 2>&1 | grep -q "accepting connections"; then
        log_info "数据库连接正常"
    else
        log_error "数据库连接失败"
    fi

    # 检查数据库表
    log_step "检查数据库表"
    tables=$(docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt" 2>&1 | grep -c "consultations\|website_sections\|theme_settings" || echo "0")
    if [ "$tables" -gt 0 ]; then
        log_info "数据库表存在 ($tables 张)"
    else
        log_warn "数据库表可能不存在，需要初始化"
    fi
else
    log_error "数据库容器未运行"
fi
echo ""

# 检查 8: 防火墙
echo "================================"
echo "8. 检查防火墙状态"
echo "================================"

if command -v ufw &> /dev/null; then
    log_step "检查 UFW 防火墙"
    if sudo ufw status | grep -q "Status: active"; then
        log_warn "UFW 防火墙已启用"
        echo "  允许的端口:"
        sudo ufw status | grep -E "80|443|5000|8080" || echo "  无相关端口规则"
        echo ""
        echo "  如果需要开放端口，请执行:"
        echo "  sudo ufw allow 80/tcp"
        echo "  sudo ufw allow 443/tcp"
        echo "  sudo ufw allow 5000/tcp"
    else
        log_info "UFW 防火墙未启用"
    fi
elif command -v firewall-cmd &> /dev/null; then
    log_step "检查 firewalld 防火墙"
    if systemctl is-active --quiet firewalld; then
        log_warn "firewalld 已启用"
        echo "  允许的端口:"
        sudo firewall-cmd --list-ports 2>/dev/null || echo "  无端口规则"
        echo ""
        echo "  如果需要开放端口，请执行:"
        echo "  sudo firewall-cmd --permanent --add-service=http"
        echo "  sudo firewall-cmd --permanent --add-service=https"
        echo "  sudo firewall-cmd --reload"
    else
        log_info "firewalld 未启用"
    fi
else
    log_info "未检测到防火墙（或防火墙工具不可用）"
fi
echo ""

# 检查 9: 应用健康检查
echo "================================"
echo "9. 应用健康检查"
echo "================================"

if docker compose ps app | grep -q "Up"; then
    log_step "测试应用健康检查端点"
    if curl -sf http://localhost:5000/api/health 2>&1 | grep -q "healthy\|ok\|success"; then
        log_info "应用健康检查通过"
    else
        log_warn "应用健康检查未通过或端点不存在"
        log_step "尝试访问主页"
        if curl -sf http://localhost:5000 2>&1 | head -20; then
            log_info "主页可访问"
        else
            log_error "主页无法访问"
        fi
    fi
else
    log_error "应用容器未运行"
fi
echo ""

# 总结
echo "================================"
echo "诊断总结"
echo "================================"
echo ""

if [ $errors -eq 0 ]; then
    echo -e "${GREEN}所有检查通过！${NC}"
    echo ""
    echo "容器运行正常，可能的原因："
    echo "  1. 浏览器缓存问题 - 尝试清除缓存或使用隐私模式"
    echo "  2. DNS 解析问题 - 尝试使用 IP 地址访问"
    echo "  3. 云服务商安全组 - 检查云平台的安全组规则"
    echo ""
    echo "访问地址："
    echo "  - HTTP:  http://$server_ip:8080 或 http://$server_ip:80"
    echo "  - HTTPS: https://$server_ip:8443 或 https://$server_ip:443"
    echo "  - 直接: http://$server_ip:5000"
else
    echo -e "${RED}发现 $errors 个问题${NC}"
    echo ""
    echo "建议的修复步骤："
    echo ""
    if [ $errors -gt 0 ]; then
        echo "1. 查看容器日志："
        echo "   docker compose logs -f"
        echo ""
        echo "2. 重启容器："
        echo "   docker compose restart"
        echo ""
        echo "3. 如果数据库连接失败："
        echo "   docker compose exec -T app sh -c 'pnpm drizzle-kit push:pg'"
        echo ""
        echo "4. 检查防火墙规则"
    fi
fi

if [ $warnings -gt 0 ]; then
    echo ""
    echo -e "${YELLOW}发现 $warnings 个警告${NC}"
fi

echo ""
echo "================================"
echo "诊断完成"
echo "================================"
