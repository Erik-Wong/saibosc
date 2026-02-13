#!/bin/bash

# Webhook 服务诊断脚本
# 自动检查服务状态、端口、防火墙等

set -e

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

success() {
    echo -e "${GREEN}✅${NC} $1"
}

failed() {
    echo -e "${RED}❌${NC} $1"
}

echo ""
echo "========================================"
echo "  Webhook 服务诊断"
echo "========================================"
echo ""

# 检查服务运行状态
echo "1️⃣  检查服务运行状态..."
if ps aux | grep -q '[s]imple-webhook.py\|[s]imple-webhook.js'; then
    PID=$(ps aux | grep -E '[s]imple-webhook.py|[s]imple-webhook.js' | awk '{print $2}')
    success "服务正在运行 (PID: $PID)"
    PROCESS_INFO=$(ps aux | grep -E '[s]imple-webhook.py|[s]imple-webhook.js' | head -1)
    echo "   进程: $PROCESS_INFO"
else
    failed "服务未运行"
    echo "   请运行: bash scripts/start-webhook.sh"
fi
echo ""

# 检查端口监听
echo "2️⃣  检查端口监听..."
if ss -tuln 2>/dev/null | grep -q ':8080 '; then
    success "端口 8080 正在监听"
    PORT_INFO=$(ss -tuln 2>/dev/null | grep ':8080 ')
    echo "   $PORT_INFO"
    
    # 检查监听地址
    if echo "$PORT_INFO" | grep -q '0.0.0.0:8080'; then
        success "监听地址: 0.0.0.0 (允许外部访问)"
    elif echo "$PORT_INFO" | grep -q '127.0.0.1:8080'; then
        warn "监听地址: 127.0.0.1 (仅本地访问)"
        echo "   ⚠️  外部无法访问，需要修改为 0.0.0.0"
    else
        info "监听地址: $(echo $PORT_INFO | awk '{print $5}')"
    fi
else
    failed "端口 8080 未监听"
    echo "   服务可能未启动或端口被占用"
fi
echo ""

# 检查防火墙
echo "3️⃣  检查防火墙配置..."
if command -v ufw &> /dev/null; then
    info "使用 UFW 防火墙"
    UFW_STATUS=$(ufw status 2>/dev/null)
    if echo "$UFW_STATUS" | grep -q '8080'; then
        success "端口 8080 已开放"
        echo "$UFW_STATUS" | grep 8080
    else
        failed "端口 8080 未开放"
        echo "   运行: ufw allow 8080/tcp"
    fi
elif command -v firewall-cmd &> /dev/null; then
    info "使用 firewalld"
    if firewall-cmd --list-ports 2>/dev/null | grep -q '8080/tcp'; then
        success "端口 8080 已开放"
    else
        failed "端口 8080 未开放"
        echo "   运行: firewall-cmd --permanent --add-port=8080/tcp && firewall-cmd --reload"
    fi
else
    info "未检测到 UFW 或 firewalld"
    if command -v iptables &> /dev/null; then
        info "检查 iptables..."
        if iptables -L -n 2>/dev/null | grep -q '8080'; then
            success "iptables 已配置 8080 端口"
            iptables -L -n 2>/dev/null | grep 8080
        else
            warn "iptables 未配置 8080 端口"
            echo "   运行: iptables -I INPUT -p tcp --dport 8080 -j ACCEPT"
        fi
    fi
fi
echo ""

# 健康检查
echo "4️⃣  健康检查 (本地)..."
HEALTH=$(curl -s http://localhost:8080/health 2>/dev/null)
if [ "$HEALTH" = '{"status": "ok"}' ]; then
    success "本地健康检查通过"
    echo "   响应: $HEALTH"
else
    failed "本地健康检查失败"
    echo "   错误: $HEALTH"
fi
echo ""

# 检查日志
echo "5️⃣  检查服务日志..."
LOG_FILE="/tmp/simple-webhook.log"
if [ -f "$LOG_FILE" ]; then
    success "日志文件存在"
    echo "   最近 10 行日志:"
    echo "   ----------------------------------------"
    tail -10 "$LOG_FILE" | sed 's/^/   /'
    echo "   ----------------------------------------"
else
    warn "日志文件不存在"
fi
echo ""

# 网络信息
echo "6️⃣  网络信息..."
if command -v hostname &> /dev/null; then
    HOSTNAME=$(hostname -I | awk '{print $1}')
    info "服务器内网 IP: $HOSTNAME"
    success "Webhook URL: http://$HOSTNAME:8080/webhook"
    success "健康检查: http://$HOSTNAME:8080/health"
fi
echo ""

# 公网 IP
echo "7️⃣  检查公网 IP..."
PUBLIC_IP=$(curl -s ifconfig.me 2>/dev/null || curl -s icanhazip.com 2>/dev/null || echo "无法获取")
if [ "$PUBLIC_IP" != "无法获取" ]; then
    info "公网 IP: $PUBLIC_IP"
    success "公网 Webhook URL: http://$PUBLIC_IP:8080/webhook"
    success "公网健康检查: http://$PUBLIC_IP:8080/health"
    echo ""
    echo "   请从外部浏览器或终端测试:"
    echo "   curl http://$PUBLIC_IP:8080/health"
fi
echo ""

# GitHub Webhook 配置提示
echo "========================================"
echo "  GitHub Webhook 配置"
echo "========================================"
if command -v openssl &> /dev/null; then
    SECRET=$(openssl rand -hex 16 2>/dev/null || echo "change-this-secret")
    info "建议的 Webhook Secret: $SECRET"
fi
echo ""
info "Payload URL: http://$PUBLIC_IP:8080/webhook"
info "Content type: application/json"
info "Secret: (使用上面生成的随机值或自定义)"
echo ""

# 诊断总结
echo "========================================"
echo "  诊断总结"
echo "========================================"
echo ""
info "如果服务未运行："
echo "   bash scripts/start-webhook.sh"
echo ""
info "如果端口未开放："
echo "   ufw allow 8080/tcp"
echo "   或"
echo "   firewall-cmd --permanent --add-port=8080/tcp && firewall-cmd --reload"
echo ""
info "如果外部无法访问："
echo "   1. 检查云服务器安全组配置"
echo "   2. 确保端口 8080 已在安全组中开放"
echo ""
info "查看日志："
echo "   tail -f /tmp/simple-webhook.log"
echo ""
info "停止服务："
echo "   bash scripts/stop-webhook.sh"
echo ""
echo "========================================"
echo "  诊断完成"
echo "========================================"
