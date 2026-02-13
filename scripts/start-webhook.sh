#!/bin/bash

# 启动 Webhook 服务（Python 版本）
# 用于手动启动或非 systemd 环境

set -e

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# 获取脚本所在目录的父目录（项目根目录）
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# 加载 .env 文件（如果存在）
ENV_FILE="$SCRIPT_DIR/simple-webhook.env"
if [ -f "$ENV_FILE" ]; then
    log() {
        echo -e "${GREEN}[INFO]${NC} $1"
    }
    log "加载配置文件: $ENV_FILE"
    export $(cat "$ENV_FILE" | grep -v '^#' | xargs)
fi

# 配置（环境变量优先）
PROJECT_PATH="${PROJECT_PATH:-$PROJECT_ROOT}"
WEBHOOK_PORT="${WEBHOOK_PORT:-8080}"
WEBHOOK_SECRET="${WEBHOOK_SECRET:-change-this-secret}"
LOG_FILE="${LOG_FILE:-/tmp/simple-webhook.log}"
PID_FILE="/tmp/simple-webhook.pid"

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

# 检查项目路径是否存在
if [ ! -d "$PROJECT_PATH" ]; then
    error "项目路径不存在: $PROJECT_PATH"
    info "请修改 $ENV_FILE 文件中的 PROJECT_PATH"
    info "或使用环境变量: export PROJECT_PATH=/your/project/path"
    exit 1
fi

# 检查是否是 Git 仓库
if [ ! -d "$PROJECT_PATH/.git" ]; then
    error "项目路径不是 Git 仓库: $PROJECT_PATH"
    info "请确保 PROJECT_PATH 指向正确的项目目录"
    exit 1
fi

# 检查是否已运行
if [ -f "$PID_FILE" ]; then
    PID=$(cat "$PID_FILE")
    if ps -p $PID > /dev/null 2>&1; then
        warn "Webhook 服务已在运行 (PID: $PID)"
        log "如需重启，请先停止服务："
        log "  bash scripts/stop-webhook.sh"
        exit 0
    else
        warn "发现旧的 PID 文件，正在清理..."
        rm -f "$PID_FILE"
    fi
fi

# 检查端口占用
if ss -tuln 2>/dev/null | grep -q ":$WEBHOOK_PORT "; then
    error "端口 $WEBHOOK_PORT 已被占用"
    log "请检查是否有其他服务在使用该端口"
    exit 1
fi

# 启动服务
log "启动 Webhook 服务..."
info "项目路径: $PROJECT_PATH"
info "监听端口: $WEBHOOK_PORT"
info "日志文件: $LOG_FILE"

cd "$PROJECT_PATH"

# 启动 Python Webhook 服务（后台运行）
export PROJECT_PATH WEBHOOK_PORT WEBHOOK_SECRET LOG_FILE ALLOWED_BRANCHES
nohup python3 scripts/simple-webhook.py > "$LOG_FILE" 2>&1 &
PID=$!

# 保存 PID
echo $PID > "$PID_FILE"

sleep 2

# 检查是否启动成功
if ps -p $PID > /dev/null 2>&1; then
    log "✅ Webhook 服务启动成功！"
    info "PID: $PID"
    info ""
    info "Webhook URL:"
    info "  http://$(hostname -I | awk '{print $1}'):$WEBHOOK_PORT/webhook"
    info ""
    info "健康检查:"
    info "  http://$(hostname -I | awk '{print $1}'):$WEBHOOK_PORT/health"
    info ""
    info "查看日志:"
    info "  tail -f $LOG_FILE"
    info ""
    info "停止服务:"
    info "  bash scripts/stop-webhook.sh"
else
    error "Webhook 服务启动失败"
    info "查看日志: tail -20 $LOG_FILE"
    rm -f "$PID_FILE"
    exit 1
fi
