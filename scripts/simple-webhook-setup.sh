#!/bin/bash

# 简化版 Webhook 自动部署配置脚本
# 专为 1Panel 环境设计
# 支持 Python 和 Node.js 两种版本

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
USE_PYTHON="${USE_PYTHON:-}"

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

# 检查并选择运行时
check_runtime() {
    log "检查运行时环境..."

    has_python3=false
    has_node=false

    # 检查 Python3
    if command -v python3 &> /dev/null; then
        has_python3=true
        log "✅ 检测到 Python3: $(python3 --version)"
    fi

    # 检查 Node.js
    if command -v node &> /dev/null; then
        has_node=true
        log "✅ 检测到 Node.js: $(node -v)"
    fi

    # 如果用户已指定，使用用户的选择
    if [ -n "$USE_PYTHON" ]; then
        if [ "$USE_PYTHON" = "true" ]; then
            if [ "$has_python3" = true ]; then
                log "✅ 使用 Python 版本（用户指定）"
                return 0
            else
                error "用户指定使用 Python，但系统未安装 Python3"
                exit 1
            fi
        else
            if [ "$has_node" = true ]; then
                log "✅ 使用 Node.js 版本（用户指定）"
                return 0
            else
                error "用户指定使用 Node.js，但系统未安装 Node.js"
                exit 1
            fi
        fi
    fi

    # 自动选择
    if [ "$has_python3" = true ] && [ "$has_node" = false ]; then
        USE_PYTHON="true"
        log "✅ 自动选择 Python 版本（仅 Python 可用）"
        return 0
    fi

    if [ "$has_node" = true ] && [ "$has_python3" = false ]; then
        USE_PYTHON="false"
        log "✅ 自动选择 Node.js 版本（仅 Node.js 可用）"
        return 0
    fi

    if [ "$has_python3" = true ] && [ "$has_node" = true ]; then
        info ""
        info "检测到 Python3 和 Node.js 都可用"
        info "请选择使用哪个版本："
        info "  1) Python3（推荐，轻量级）"
        info "  2) Node.js"
        read -p "请输入选择 [1-2]: " choice

        case $choice in
            1)
                USE_PYTHON="true"
                log "✅ 使用 Python 版本"
                ;;
            2)
                USE_PYTHON="false"
                log "✅ 使用 Node.js 版本"
                ;;
            *)
                USE_PYTHON="true"
                warn "无效选择，默认使用 Python 版本"
                ;;
        esac
        return 0
    fi

    # 都没有
    error "未检测到 Python3 或 Node.js"
    info ""
    info "请先安装其中一个："
    info ""
    info "安装 Python3："
    info "  CentOS/RHEL: yum install -y python3"
    info "  Ubuntu/Debian: apt-get install -y python3"
    info ""
    info "安装 Node.js："
    info "  curl -fsSL https://rpm.nodesource.com/setup_lts.x | bash -"
    info "  yum install -y nodejs"
    info ""
    exit 1
}

# 检查 Webhook 脚本是否存在
check_webhook_script() {
    if [ "$USE_PYTHON" = "true" ]; then
        if [ ! -f "$PROJECT_PATH/scripts/simple-webhook.py" ]; then
            error "Python 版本脚本不存在: $PROJECT_PATH/scripts/simple-webhook.py"
            exit 1
        fi
        chmod +x "$PROJECT_PATH/scripts/simple-webhook.py"
        log "✅ Python 脚本已准备就绪"
    else
        if [ ! -f "$PROJECT_PATH/scripts/simple-webhook.js" ]; then
            error "Node.js 脚本不存在: $PROJECT_PATH/scripts/simple-webhook.js"
            exit 1
        fi
        chmod +x "$PROJECT_PATH/scripts/simple-webhook.js"
        log "✅ Node.js 脚本已准备就绪"
    fi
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

    if [ "$USE_PYTHON" = "true" ]; then
        cat > /etc/systemd/system/${SERVICE_NAME}.service << EOF
[Unit]
Description=Simple Webhook Auto Deploy Service (Python)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$PROJECT_PATH
Environment="WEBHOOK_PORT=$WEBHOOK_PORT"
Environment="WEBHOOK_SECRET=$WEBHOOK_SECRET"
Environment="PROJECT_PATH=$PROJECT_PATH"
Environment="LOG_FILE=$LOG_FILE"
Environment="ALLOWED_BRANCHES=main,master"
ExecStart=/usr/bin/python3 $PROJECT_PATH/scripts/simple-webhook.py
Restart=always
RestartSec=10
StandardOutput=append:$LOG_FILE
StandardError=append:$LOG_FILE

[Install]
WantedBy=multi-user.target
EOF
    else
        cat > /etc/systemd/system/${SERVICE_NAME}.service << EOF
[Unit]
Description=Simple Webhook Auto Deploy Service (Node.js)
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
    fi

    log "systemd 服务文件已创建"
}

# 启动服务
start_service() {
    log "重载 systemd..."
    systemctl daemon-reload

    log "停止旧服务（如果存在）..."
    systemctl stop ${SERVICE_NAME} 2>/dev/null || true

    log "启动 ${SERVICE_NAME} 服务..."
    systemctl start ${SERVICE_NAME}

    log "设置开机自启..."
    systemctl enable ${SERVICE_NAME}

    sleep 2

    if systemctl is-active --quiet ${SERVICE_NAME}; then
        log "✅ 服务启动成功！"
    else
        error "服务启动失败"
        journalctl -u ${SERVICE_NAME} -n 30 --no-pager
        exit 1
    fi
}

# 配置防火墙
configure_firewall() {
    log "配置防火墙..."

    if command -v ufw &> /dev/null; then
        ufw allow $WEBHOOK_PORT/tcp 2>/dev/null || true
        log "UFW 防火墙已配置"
    elif command -v firewall-cmd &> /dev/null; then
        firewall-cmd --permanent --add-port=$WEBHOOK_PORT/tcp 2>/dev/null || true
        firewall-cmd --reload 2>/dev/null || true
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
    RUNTIME_NAME="Python3"
    if [ "$USE_PYTHON" = "false" ]; then
        RUNTIME_NAME="Node.js"
    fi

    echo ""
    echo "========================================"
    echo "  配置完成！"
    echo "========================================"
    echo ""
    echo "📋 配置信息:"
    echo "  - 项目路径: $PROJECT_PATH"
    echo "  - Webhook 端口: $WEBHOOK_PORT"
    echo "  - Webhook Secret: $WEBHOOK_SECRET"
    echo "  - 运行时: $RUNTIME_NAME"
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
}

# 主流程
main() {
    echo ""
    echo "========================================"
    echo "  简化版 Webhook 自动部署配置"
    echo "  专为 1Panel 环境设计"
    echo "========================================"
    echo ""

    check_root
    check_project_path
    check_runtime
    check_webhook_script
    create_log_file
    create_systemd_service
    start_service
    configure_firewall
    show_info
}

# 执行主流程
main
