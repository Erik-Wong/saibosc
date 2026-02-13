#!/bin/bash

# Git 远程仓库配置脚本
# 帮助快速添加和配置 GitHub 远程仓库

set -e

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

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

# 检查是否是 git 仓库
check_git_repo() {
    if [ ! -d ".git" ]; then
        error "当前目录不是 Git 仓库"
        exit 1
    fi
    log "✅ 当前是 Git 仓库"
}

# 检查是否已配置远程仓库
check_remote() {
    if git remote get-url origin &>/dev/null; then
        warn "已配置远程仓库："
        git remote -v
        echo ""
        read -p "是否重新配置？(y/N): " reconfig
        if [[ ! "$reconfig" =~ ^[Yy]$ ]]; then
            log "保留现有配置"
            exit 0
        fi
        git remote remove origin
        log "已删除旧配置"
    fi
}

# 获取仓库地址
get_repo_url() {
    echo ""
    info "请提供 GitHub 仓库地址："
    echo ""
    echo "方式 1：HTTPS 格式"
    echo "  示例：https://github.com/username/repo-name.git"
    echo ""
    echo "方式 2：SSH 格式（推荐）"
    echo "  示例：git@github.com:username/repo-name.git"
    echo ""
    read -p "请输入仓库地址: " repo_url

    if [ -z "$repo_url" ]; then
        error "仓库地址不能为空"
        exit 1
    fi

    # 验证格式
    if [[ ! "$repo_url" =~ ^(https://|git@)github\.com[:/][^/]+/.+\.git$ ]]; then
        warn "仓库地址格式可能不正确，但继续添加..."
    fi

    echo ""
    log "仓库地址: $repo_url"
}

# 添加远程仓库
add_remote() {
    log "添加远程仓库..."
    git remote add origin "$repo_url"
    log "✅ 远程仓库添加成功"
}

# 测试连接
test_connection() {
    echo ""
    info "测试远程仓库连接..."
    if git ls-remote origin &>/dev/null; then
        log "✅ 远程仓库连接成功"
    else
        warn "⚠️  无法连接到远程仓库"
        info "可能原因："
        info "  1. 仓库地址不正确"
        info "  2. 需要配置 SSH 密钥（如果使用 SSH 格式）"
        info "  3. 需要配置 GitHub Token（如果使用 HTTPS 格式）"
        info ""
        info "配置完成后，可以使用以下命令测试："
        info "  git ls-remote origin"
    fi
}

# 显示当前配置
show_config() {
    echo ""
    echo "========================================"
    echo "  当前配置"
    echo "========================================"
    git remote -v
    echo "========================================"
}

# 下一步提示
next_steps() {
    echo ""
    info "下一步操作："
    echo ""
    echo "1. 如果是首次推送："
    echo "   git push -u origin main"
    echo ""
    echo "2. 如果已推送过，只是更新远程地址："
    echo "   git push origin main"
    echo ""
    echo "3. 拉取远程更新："
    echo "   git pull origin main"
    echo ""
}

# 主流程
main() {
    echo ""
    echo "========================================"
    echo "  Git 远程仓库配置助手"
    echo "========================================"
    echo ""

    check_git_repo
    check_remote
    get_repo_url
    add_remote
    test_connection
    show_config
    next_steps
}

# 执行主流程
main
