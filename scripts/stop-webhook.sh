#!/bin/bash

# 停止 Webhook 服务

set -e

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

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

# 检查 PID 文件
if [ ! -f "$PID_FILE" ]; then
    warn "Webhook 服务未运行（没有 PID 文件）"
    exit 0
fi

# 读取 PID
PID=$(cat "$PID_FILE")

# 检查进程是否存在
if ! ps -p $PID > /dev/null 2>&1; then
    warn "Webhook 服务未运行（PID: $PID 不存在）"
    rm -f "$PID_FILE"
    exit 0
fi

# 停止服务
log "停止 Webhook 服务 (PID: $PID)..."
kill $PID

# 等待进程结束
sleep 2

# 检查是否已停止
if ps -p $PID > /dev/null 2>&1; then
    warn "服务未正常停止，强制终止..."
    kill -9 $PID
    sleep 1
fi

# 清理 PID 文件
rm -f "$PID_FILE"

log "✅ Webhook 服务已停止"
