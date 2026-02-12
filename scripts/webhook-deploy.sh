#!/bin/bash

# Webhook 自动部署脚本
# 当 Git push 到 main 分支时自动触发部署

set -e

# 配置
PROJECT_DIR="/root/saibosc"
WEBHOOK_SECRET="${WEBHOOK_SECRET:-your-secret-key}"
WEBHOOK_PORT="${WEBHOOK_PORT:-8080}"
LOG_FILE="/var/log/webhook-deploy.log"

# 日志函数
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# 部署函数
deploy() {
    log "开始部署..."

    cd "$PROJECT_DIR"

    # 停止旧容器
    log "停止旧容器..."
    docker compose down || true

    # 拉取最新代码
    log "拉取最新代码..."
    git fetch origin
    git reset --hard origin/main

    # 构建新镜像
    log "构建新镜像..."
    docker build -t saibosc-app:latest .

    # 启动服务
    log "启动服务..."
    docker compose up -d

    # 等待服务启动
    log "等待服务启动..."
    sleep 10

    # 检查服务状态
    log "检查服务状态..."
    docker compose ps

    # 清理旧镜像
    log "清理旧镜像..."
    docker image prune -af --filter "until=72h" || true

    log "✅ 部署完成！"

    # 发送通知（可选）
    send_notification "✅ 部署成功" "应用已成功部署到服务器"
}

# 发送通知函数
send_notification() {
    local title="$1"
    local message="$2"

    # 可以在这里添加邮件、钉钉、企业微信等通知
    log "通知: $title - $message"
}

# Webhook 服务器
start_webhook_server() {
    log "启动 Webhook 服务器，端口: $WEBHOOK_PORT"

    while true; do
        # 使用 socat 或 nc 监听端口
        echo "HTTP/1.1 200 OK"
        echo "Content-Type: text/plain"
        echo ""
        echo "Webhook received"

        # 验证 secret
        # 这里简化处理，实际应该验证 HMAC 签名
        deploy
    done | nc -l -p "$WEBHOOK_PORT"
}

# 主函数
main() {
    log "Webhook 自动部署服务启动"

    # 检查项目目录
    if [ ! -d "$PROJECT_DIR" ]; then
        log "错误: 项目目录不存在: $PROJECT_DIR"
        exit 1
    fi

    # 启动 webhook 服务器
    start_webhook_server
}

# 运行主函数
main
