#!/bin/bash

# 赛博生成官网 - OpenResty 部署脚本
# 使用方法: ./deploy.sh [环境]
# 示例: ./deploy.sh production

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
ENV="${1:-production}"
APP_NAME="saibosc"
DEPLOY_DIR="/opt/${APP_NAME}"
BACKUP_DIR="/opt/${APP_NAME}_backup"
LOG_DIR="/var/log/pm2"
NGINX_SITES_AVAILABLE="/etc/openresty/sites-available"
NGINX_SITES_ENABLED="/etc/openresty/sites-enabled"

# 项目目录
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  赛博生成官网部署脚本${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo "环境: ${ENV}"
echo "部署目录: ${DEPLOY_DIR}"
echo ""

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}错误: 请使用 root 用户或 sudo 运行此脚本${NC}"
    exit 1
fi

# 创建必要的目录
echo -e "${YELLOW}[1/8] 创建目录结构...${NC}"
mkdir -p "${DEPLOY_DIR}"
mkdir -p "${BACKUP_DIR}"
mkdir -p "${LOG_DIR}"
mkdir -p "${NGINX_SITES_AVAILABLE}"
mkdir -p "${NGINX_SITES_ENABLED}"
echo -e "${GREEN}✓ 目录创建完成${NC}"

# 备份现有部署
if [ -d "${DEPLOY_DIR}" ] && [ "$(ls -A ${DEPLOY_DIR})" ]; then
    echo -e "${YELLOW}[2/8] 备份现有部署...${NC}"
    BACKUP_TIME=$(date +%Y%m%d_%H%M%S)
    BACKUP_PATH="${BACKUP_DIR}/${APP_NAME}_${BACKUP_TIME}"
    cp -r "${DEPLOY_DIR}" "${BACKUP_PATH}"
    echo -e "${GREEN}✓ 备份完成: ${BACKUP_PATH}${NC}"
else
    echo -e "${YELLOW}[2/8] 跳过备份（首次部署）${NC}"
fi

# 复制应用文件
echo -e "${YELLOW}[3/8] 复制应用文件...${NC}"
rm -rf "${DEPLOY_DIR:?}"/*
cp -r "${PROJECT_DIR}"/* "${DEPLOY_DIR}/"
cp -r "${PROJECT_DIR}"/.[^.]* "${DEPLOY_DIR}/" 2>/dev/null || true
echo -e "${GREEN}✓ 文件复制完成${NC}"

# 安装依赖
echo -e "${YELLOW}[4/8] 安装依赖...${NC}"
cd "${DEPLOY_DIR}"
if command -v pnpm &> /dev/null; then
    pnpm install --production --frozen-lockfile
else
    echo -e "${RED}错误: pnpm 未安装${NC}"
    exit 1
fi
echo -e "${GREEN}✓ 依赖安装完成${NC}"

# 配置 OpenResty
echo -e "${YELLOW}[5/8] 配置 OpenResty...${NC}"
if [ -f "${DEPLOY_DIR}/deploy/openresty/saibosc.conf" ]; then
    cp "${DEPLOY_DIR}/deploy/openresty/saibosc.conf" "${NGINX_SITES_AVAILABLE}/${APP_NAME}.conf"
    ln -sf "${NGINX_SITES_AVAILABLE}/${APP_NAME}.conf" "${NGINX_SITES_ENABLED}/${APP_NAME}.conf"
    echo -e "${GREEN}✓ OpenResty 配置完成${NC}"
else
    echo -e "${YELLOW}警告: OpenResty 配置文件不存在${NC}"
fi

# 配置 PM2
echo -e "${YELLOW}[6/8] 配置 PM2...${NC}"
if [ -f "${DEPLOY_DIR}/deploy/pm2/ecosystem.config.json" ]; then
    cp "${DEPLOY_DIR}/deploy/pm2/ecosystem.config.json" "${DEPLOY_DIR}/"
    echo -e "${GREEN}✓ PM2 配置文件已复制${NC}"
else
    echo -e "${YELLOW}警告: PM2 配置文件不存在${NC}"
fi

# 设置权限
echo -e "${YELLOW}[7/8] 设置文件权限...${NC}"
chown -R $(logname):$(logname) "${DEPLOY_DIR}"
chown -R $(logname):$(logname) "${LOG_DIR}"
chmod 755 "${DEPLOY_DIR}"
echo -e "${GREEN}✓ 权限设置完成${NC}"

# 启动/重启应用
echo -e "${YELLOW}[8/8] 启动应用...${NC}"
if command -v pm2 &> /dev/null; then
    # 停止现有进程
    pm2 stop "${APP_NAME}" 2>/dev/null || true
    pm2 delete "${APP_NAME}" 2>/dev/null || true

    # 启动新进程
    cd "${DEPLOY_DIR}"
    pm2 start ecosystem.config.json
    pm2 save

    echo -e "${GREEN}✓ 应用已启动${NC}"
else
    echo -e "${YELLOW}警告: PM2 未安装，请手动启动应用${NC}"
fi

# 测试 OpenResty 配置
echo ""
echo -e "${YELLOW}[测试] OpenResty 配置...${NC}"
if command -v openresty &> /dev/null; then
    openresty -t
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ OpenResty 配置测试通过${NC}"
        echo -e "${YELLOW}请手动执行: openresty -s reload${NC}"
    else
        echo -e "${RED}✗ OpenResty 配置测试失败${NC}"
    fi
elif command -v nginx &> /dev/null; then
    nginx -t
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Nginx 配置测试通过${NC}"
        echo -e "${YELLOW}请手动执行: nginx -s reload${NC}"
    else
        echo -e "${RED}✗ Nginx 配置测试失败${NC}"
    fi
else
    echo -e "${YELLOW}警告: OpenResty/Nginx 未安装${NC}"
fi

# 完成
echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  部署完成！${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo "部署目录: ${DEPLOY_DIR}"
echo "备份目录: ${BACKUP_DIR}"
echo ""
echo "后续操作:"
echo "  1. 修改 OpenResty 配置文件中的域名"
echo "  2. 如需 SSL，配置 HTTPS 证书"
echo "  3. 重启 OpenResty: openresty -s reload"
echo "  4. 查看应用状态: pm2 status"
echo "  5. 查看应用日志: pm2 logs ${APP_NAME}"
echo ""
