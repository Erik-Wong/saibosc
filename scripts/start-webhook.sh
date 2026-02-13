#!/bin/bash

# 启动 Webhook 服务（Python 版本）
# 用于手动启动或非 systemd 环境

set -e

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# 配置
PROJECT_PATH="${PROJECT_PATH:-/workspace/projects}"
WEBHOOK_PORT="${WEBHOOK_PORT:-8080}"
WEBHOOK_SECRET="${WEBHOOK_SECRET:-change-this-secret}"
LOG_FILE="/tmp/simple-webhook.log"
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
log "项目路径: $PROJECT_PATH"
log "监听端口: $WEBHOOK_PORT"
log "日志文件: $LOG_FILE"

cd "$PROJECT_PATH"

# 启动 Python Webhook 服务（后台运行）
nohup python3 scripts/simple-webhook.py > "$LOG_FILE" 2>&1 &
PID=$!

# 保存 PID
echo $PID > "$PID_FILE"

sleep 2

# 检查是否启动成功
if ps -p $PID > /dev/null 2>&1; then
    log "✅ Webhook 服务启动成功！"
    log "PID: $PID"
    log ""
    log "Webhook URL:"
    log "  http://$(hostname -I | awk '{print $1}'):$WEBHOOK_PORT/webhook"
    log ""
    log "健康检查:"
    log "  http://$(hostname -I | awk '{print $1}'):$WEBHOOK_PORT/health"
    log ""
    log "查看日志:"
    log "  tail -f $LOG_FILE"
    log ""
    log "停止服务:"
    log "  bash scripts/stop-webhook.sh"
else
    error "Webhook 服务启动失败"
    log "查看日志: tail -20 $LOG_FILE"
    rm -f "$PID_FILE"
    exit 1
fi
