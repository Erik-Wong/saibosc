#!/bin/bash

# Webhook 自动部署快速配置脚本

set -e

# 配置
PROJECT_DIR="${PROJECT_DIR:-/root/saibosc}"
WEBHOOK_PORT="${WEBHOOK_PORT:-8080}"
WEBHOOK_SECRET="${WEBHOOK_SECRET:-$(openssl rand -hex 32)}"
LOG_FILE="/var/log/webhook-deploy.log"

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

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

# 检查是否为 root
check_root() {
    if [ "$EUID" -ne 0 ]; then
        error "请使用 root 权限运行此脚本"
        exit 1
    fi
}

# 检查项目目录
check_project_dir() {
    if [ ! -d "$PROJECT_DIR" ]; then
        error "项目目录不存在: $PROJECT_DIR"
        exit 1
    fi
    log "项目目录: $PROJECT_DIR"
}

# 安装依赖
install_dependencies() {
    log "检查 Node.js..."
    if ! command -v node &> /dev/null; then
        warn "Node.js 未安装，正在安装..."
        curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
        apt-get install -y nodejs
    fi
    log "Node.js 版本: $(node -v)"

    log "检查 npm..."
    if ! command -v npm &> /dev/null; then
        error "npm 未安装"
        exit 1
    fi
    log "npm 版本: $(npm -v)"
}

# 创建日志文件
create_log_file() {
    log "创建日志文件..."
    mkdir -p /var/log
    touch "$LOG_FILE"
    chmod 644 "$LOG_FILE"
    log "日志文件: $LOG_FILE"
}

# 配置 systemd 服务
configure_systemd() {
    log "配置 systemd 服务..."

    cat > /etc/systemd/system/webhook-deploy.service << EOF
[Unit]
Description=Webhook Auto Deploy Service
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$PROJECT_DIR
Environment=NODE_ENV=production
Environment="WEBHOOK_PORT=$WEBHOOK_PORT"
Environment="WEBHOOK_SECRET=$WEBHOOK_SECRET"
Environment="PROJECT_DIR=$PROJECT_DIR"
Environment="LOG_FILE=$LOG_FILE"
Environment="ALLOWED_BRANCHES=main,master"
ExecStart=/usr/bin/node $PROJECT_DIR/scripts/webhook-server.js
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

    log "启动 webhook-deploy 服务..."
    systemctl start webhook-deploy

    log "设置开机自启..."
    systemctl enable webhook-deploy

    sleep 2

    log "检查服务状态..."
    if systemctl is-active --quiet webhook-deploy; then
        log "✅ 服务启动成功！"
    else
        error "服务启动失败，查看日志："
        journalctl -u webhook-deploy -n 20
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

# 显示信息
show_info() {
    echo ""
    echo "========================================"
    echo "  Webhook 自动部署配置完成！"
    echo "========================================"
    echo ""
    echo "服务状态: $(systemctl is-active webhook-deploy)"
    echo ""
    echo "配置信息:"
    echo "  - 端口: $WEBHOOK_PORT"
    echo "  - 项目目录: $PROJECT_DIR"
    echo "  - 日志文件: $LOG_FILE"
    echo "  - Secret: $WEBHOOK_SECRET"
    echo ""
    echo "Webhook URL:"
    echo "  - HTTP: http://$(hostname -I | awk '{print $1}'):$WEBHOOK_PORT/webhook"
    echo "  - HTTPS (需要配置 SSL): https://your-domain.com:$WEBHOOK_PORT/webhook"
    echo ""
    echo "常用命令:"
    echo "  - 查看状态: systemctl status webhook-deploy"
    echo "  - 查看日志: tail -f $LOG_FILE"
    echo "  - 重启服务: systemctl restart webhook-deploy"
    echo "  - 停止服务: systemctl stop webhook-deploy"
    echo ""
    echo "GitHub/GitLab Webhook 配置:"
    echo "  - URL: http://$(hostname -I | awk '{print $1}'):$WEBHOOK_PORT/webhook"
    echo "  - Secret: $WEBHOOK_SECRET"
    echo "  - Content Type: application/json"
    echo "  - Events: Push events"
    echo ""
    warn "请妥善保管 Secret，不要泄露给他人！"
    echo ""
}

# 主函数
main() {
    echo ""
    echo "========================================"
    echo "  Webhook 自动部署配置向导"
    echo "========================================"
    echo ""

    check_root
    check_project_dir
    install_dependencies
    create_log_file
    configure_systemd
    start_service
    configure_firewall
    show_info

    log "配置完成！"
}

# 运行主函数
main "$@"
