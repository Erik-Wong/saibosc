#!/bin/bash

# GitHub Actions SSH 密钥生成脚本
# 用于生成 GitHub Actions 自动化部署所需的 SSH 密钥对

set -e

# 配置
KEY_NAME="${KEY_NAME:-github_actions}"
KEY_TYPE="${KEY_TYPE:-rsa}"
KEY_BITS="${KEY_BITS:-4096}"
KEY_COMMENT="${KEY_COMMENT:-github-actions}"
SSH_DIR="$HOME/.ssh"

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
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

info() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

# 检查 SSH 目录
check_ssh_dir() {
    if [ ! -d "$SSH_DIR" ]; then
        log "创建 SSH 目录: $SSH_DIR"
        mkdir -p "$SSH_DIR"
        chmod 700 "$SSH_DIR"
    fi
}

# 生成密钥对
generate_key_pair() {
    local private_key_path="$SSH_DIR/$KEY_NAME"
    local public_key_path="$SSH_DIR/$KEY_NAME.pub"

    # 检查密钥是否已存在
    if [ -f "$private_key_path" ]; then
        warn "密钥已存在: $private_key_path"
        read -p "是否覆盖？(y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            log "取消生成密钥"
            return 1
        fi
        log "删除旧密钥..."
        rm -f "$private_key_path" "$public_key_path"
    fi

    log "生成 SSH 密钥对..."
    ssh-keygen -t "$KEY_TYPE" -b "$KEY_BITS" -C "$KEY_COMMENT" -f "$private_key_path" -N ""

    # 设置权限
    chmod 600 "$private_key_path"
    chmod 644 "$public_key_path"

    log "✅ 密钥对生成成功！"
    info "私钥: $private_key_path"
    info "公钥: $public_key_path"
}

# 显示公钥
show_public_key() {
    local public_key_path="$SSH_DIR/$KEY_NAME.pub"

    echo ""
    echo "========================================"
    echo "  公钥内容（复制到服务器）"
    echo "========================================"
    cat "$public_key_path"
    echo ""
    echo "========================================"
}

# 显示私钥
show_private_key() {
    local private_key_path="$SSH_DIR/$KEY_NAME"

    echo ""
    echo "========================================"
    echo "  私钥内容（复制到 GitHub Secrets）"
    echo "========================================"
    cat "$private_key_path"
    echo ""
    echo "========================================"
    warn "请妥善保管私钥，不要泄露给他人！"
}

# 复制公钥到服务器
copy_public_key_to_server() {
    local public_key_path="$SSH_DIR/$KEY_NAME.pub"
    local server_host=""
    local server_user="root"

    echo ""
    read -p "是否将公钥复制到服务器？(Y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Nn]$ ]]; then
        read -p "请输入服务器 IP 地址或域名: " server_host
        if [ -n "$server_host" ]; then
            log "正在复制公钥到 $server_host..."
            ssh-copy-id -i "$public_key_path" $server_user@$server_host

            if [ $? -eq 0 ]; then
                log "✅ 公钥复制成功！"

                # 测试连接
                log "测试 SSH 连接..."
                ssh -i "$SSH_DIR/$KEY_NAME" -o StrictHostKeyChecking=no $server_user@$server_host "echo '连接成功！'"

                if [ $? -eq 0 ]; then
                    log "✅ SSH 连接测试成功！"
                else
                    error "❌ SSH 连接测试失败，请检查配置"
                fi
            else
                error "❌ 公钥复制失败"
            fi
        fi
    fi
}

# 显示配置信息
show_config_info() {
    echo ""
    echo "========================================"
    echo "  配置信息"
    echo "========================================"
    info "密钥名称: $KEY_NAME"
    info "密钥类型: $KEY_TYPE"
    info "密钥位数: $KEY_BITS"
    info "密钥注释: $KEY_COMMENT"
    info "私钥路径: $SSH_DIR/$KEY_NAME"
    info "公钥路径: $SSH_DIR/$KEY_NAME.pub"
    echo ""
}

# 显示 GitHub Secrets 配置说明
show_github_secrets_info() {
    echo ""
    echo "========================================"
    echo "  GitHub Secrets 配置步骤"
    echo "========================================"
    echo ""
    echo "1. 打开您的 GitHub 仓库"
    echo "2. 点击 Settings → Secrets and variables → Actions"
    echo "3. 点击 New repository secret 按钮"
    echo "4. 添加以下 Secrets："
    echo ""
    echo "   Name: SERVER_HOST"
    echo "   Value: 您的服务器 IP 地址或域名"
    echo ""
    echo "   Name: SERVER_USER"
    echo "   Value: SSH 用户名（通常是 root）"
    echo ""
    echo "   Name: SERVER_PORT"
    echo "   Value: SSH 端口（默认 22）"
    echo ""
    echo "   Name: SSH_PRIVATE_KEY"
    echo "   Value: 上面的私钥内容（完整的私钥）"
    echo ""
    echo "   Name: SERVER_URL"
    echo "   Value: 您的网站地址（例如: https://your-domain.com）"
    echo ""
    echo "========================================"
}

# 主函数
main() {
    echo ""
    echo "========================================"
    echo "  GitHub Actions SSH 密钥生成器"
    echo "========================================"
    echo ""

    # 显示配置
    show_config_info

    # 检查 SSH 目录
    check_ssh_dir

    # 生成密钥对
    if generate_key_pair; then
        # 显示公钥
        show_public_key

        # 复制到服务器
        copy_public_key_to_server

        # 显示私钥
        echo ""
        read -p "是否显示私钥内容？(Y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            show_private_key
        fi

        # 显示 GitHub Secrets 配置说明
        show_github_secrets_info

        echo ""
        log "✅ 配置完成！"
        echo ""
        info "下一步："
        echo "  1. 将公钥添加到服务器（如果还没有）"
        echo "  2. 在 GitHub 仓库中配置 Secrets"
        echo "  3. 测试部署"
        echo ""
        info "详细配置说明请参考: GITHUB_ACTIONS_QUICK_START.md"
    else
        error "密钥生成失败"
        exit 1
    fi
}

# 运行主函数
main "$@"
