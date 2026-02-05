#!/bin/bash

# 赛博生成官网 - 快速更新脚本
# 使用方法: ./update.sh

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
APP_NAME="saibosc"
DEPLOY_DIR="/opt/${APP_NAME}"

# 项目目录
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  赛博生成官网更新脚本${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}错误: 请使用 root 用户或 sudo 运行此脚本${NC}"
    exit 1
fi

# 检查部署目录是否存在
if [ ! -d "${DEPLOY_DIR}" ]; then
    echo -e "${RED}错误: 部署目录不存在，请先运行部署脚本${NC}"
    exit 1
fi

echo -e "${YELLOW}[1/4] 备份当前版本...${NC}"
BACKUP_TIME=$(date +%Y%m%d_%H%M%S)
cp -r "${DEPLOY_DIR}" "${DEPLOY_DIR}_backup_${BACKUP_TIME}"
echo -e "${GREEN}✓ 备份完成${NC}"

echo -e "${YELLOW}[2/4] 复制新文件...${NC}"
rm -rf "${DEPLOY_DIR:?}/"{.next,node_modules,public}
cp -r "${PROJECT_DIR}"/* "${DEPLOY_DIR}/"
echo -e "${GREEN}✓ 文件复制完成${NC}"

echo -e "${YELLOW}[3/4] 安装依赖...${NC}"
cd "${DEPLOY_DIR}"
pnpm install --production --frozen-lockfile
echo -e "${GREEN}✓ 依赖安装完成${NC}"

echo -e "${YELLOW}[4/4] 重启应用...${NC}"
pm2 reload "${APP_NAME}" --update-env
echo -e "${GREEN}✓ 应用已重启${NC}"

echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  更新完成！${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo "查看应用状态: pm2 status"
echo "查看应用日志: pm2 logs ${APP_NAME}"
echo ""
