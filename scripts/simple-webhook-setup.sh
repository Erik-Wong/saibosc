#!/bin/bash

# 简化版 Webhook 自动部署配置脚本
# 专为 1Panel 环境设计

set -e

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 默认配置
PROJECT_PATH="${PROJECT_PATH:-/www/wwwroot/saibosc}"
WEBHOOK_PORT="${WEBHOOK_PORT:-8080}"
WEBHOOK_SECRET="${WEBHOOK_SECRET:-$(openssl rand -hex 16)}"
LOG_FILE="/var/log/simple-webhook.log"
SERVICE_NAME="simple-webhook"

# 日志函数
log() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

info() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

# 检查是否为 root
check_root() {
    if [ "$EUID" -ne 0 ]; then
        error "请使用 root 权限运行此脚本"
        exit 1
    fi
}

# 检查项目路径
check_project_path() {
    if [ ! -d "$PROJECT_PATH" ]; then
        error "项目路径不存在: $PROJECT_PATH"
        info "请设置正确的项目路径，例如："
        info "  export PROJECT_PATH=/www/wwwroot/saibosc"
        info "  bash scripts/simple-webhook-setup.sh"
        exit 1
    fi
    log "项目路径: $PROJECT_PATH"
}

# 检查 Node.js
check_nodejs() {
    if ! command -v node &> /dev/null; then
        error "Node.js 未安装"
        info "请先安装 Node.js"
        exit 1
    fi
    log "Node.js 版本: $(node -v)"
}

# 创建日志文件
create_log_file() {
    log "创建日志文件..."
    mkdir -p /var/log
    touch "$LOG_FILE"
    chmod 644 "$LOG_FILE"
}

# 创建 systemd 服务
create_systemd_service() {
    log "创建 systemd 服务..."

    cat > /etc/systemd/system/${SERVICE_NAME}.service << EOF
[Unit]
Description=Simple Webhook Auto Deploy Service
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$PROJECT_PATH
Environment=NODE_ENV=production
Environment="WEBHOOK_PORT=$WEBHOOK_PORT"
Environment="WEBHOOK_SECRET=$WEBHOOK_SECRET"
Environment="PROJECT_PATH=$PROJECT_PATH"
Environment="LOG_FILE=$LOG_FILE"
Environment="ALLOWED_BRANCHES=main,master"
ExecStart=/usr/bin/node $PROJECT_PATH/scripts/simple-webhook.js
Restart=always
RestartSec=10
StandardOutput=append:$LOG_FILE
StandardError=append:$LOG_FILE

[Install]
WantedBy=multi-user.target
EOF

    log "systemd 服务文件已创建"
}

# 启动服务
start_service() {
    log "重载 systemd..."
    systemctl daemon-reload

    log "启动 ${SERVICE_NAME} 服务..."
    systemctl start ${SERVICE_NAME}

    log "设置开机自启..."
    systemctl enable ${SERVICE_NAME}

    sleep 2

    if systemctl is-active --quiet ${SERVICE_NAME}; then
        log "✅ 服务启动成功！"
    else
        error "服务启动失败"
        journalctl -u ${SERVICE_NAME} -n 20
        exit 1
    fi
}

# 配置防火墙
configure_firewall() {
    log "配置防火墙..."

    if command -v ufw &> /dev/null; then
        ufw allow $WEBHOOK_PORT/tcp
        log "UFW 防火墙已配置"
    elif command -v firewall-cmd &> /dev/null; then
        firewall-cmd --permanent --add-port=$WEBHOOK_PORT/tcp
        firewall-cmd --reload
        log "firewalld 防火墙已配置"
    else
        warn "未检测到防火墙工具，请手动开放端口 $WEBHOOK_PORT/tcp"
    fi
}

# 获取服务器 IP
get_server_ip() {
    if command -v hostname &> /dev/null; then
        hostname -I | awk '{print $1}'
    else
        echo "your-server-ip"
    fi
}

# 显示配置信息
show_info() {
    SERVER_IP=$(get_server_ip)

    echo ""
    echo "========================================"
    echo "  配置完成！"
    echo "========================================"
    echo ""
    echo "📋 配置信息:"
    echo "  - 项目路径: $PROJECT_PATH"
    echo "  - Webhook 端口: $WEBHOOK_PORT"
    echo "  - Webhook Secret: $WEBHOOK_SECRET"
    echo "  - 日志文件: $LOG_FILE"
    echo ""
    echo "🌐 Webhook URL:"
    echo "  http://$SERVER_IP:$WEBHOOK_PORT/webhook"
    echo ""
    echo "🧪 健康检查:"
    echo "  http://$SERVER_IP:$WEBHOOK_PORT/health"
    echo ""
    echo "📝 GitHub Webhook 配置:"
    echo "  1. 打开你的 GitHub 仓库"
    echo "  2. 进入 Settings → Webhooks"
    echo "  3. 点击 'Add webhook'"
    echo "  4. 配置:"
    echo "     - Payload URL: http://$SERVER_IP:$WEBHOOK_PORT/webhook"
    echo "     - Content type: application/json"
    echo "     - Secret: $WEBHOOK_SECRET"
    echo "     - Events: 勾选 'Push events'"
    echo "  5. 点击 'Add webhook'"
    echo ""
    echo "🔧 常用命令:"
    echo "  - 查看状态: systemctl status ${SERVICE_NAME}"
    echo "  - 查看日志: tail -f $LOG_FILE"
    echo "  - 重启服务: systemctl restart ${SERVICE_NAME}"
    echo "  - 停止服务: systemctl stop ${SERVICE_NAME}"
    echo ""
    warn "请妥善保管 Secret，不要泄露给他人！"
    echo ""
    log "✅ 配置完成！"
    echo ""
    info "下一步："
    echo "  1. 配置 GitHub Webhook（参考上面说明）"
    echo "  2. 推送代码到 GitHub"
    echo "  3. 服务器将自动拉取并部署"
    echo ""
}

# 主函数
main() {
    echo ""
    echo "========================================"
    echo "  简化版 Webhook 自动部署配置"
    echo "========================================"
    echo ""

    check_root
    check_project_path
    check_nodejs
    create_log_file
    create_systemd_service
    start_service
    configure_firewall
    show_info
}

# 运行主函数
main "$@"
