#!/bin/bash

# 赛博生成官网 - 回滚脚本
# 使用方法: ./rollback.sh [备份版本]

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
APP_NAME="saibosc"
DEPLOY_DIR="/opt/${APP_NAME}"
BACKUP_DIR="/opt/${APP_NAME}_backup"

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  赛博生成官网回滚脚本${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}错误: 请使用 root 用户或 sudo 运行此脚本${NC}"
    exit 1
fi

# 列出可用备份
echo -e "${YELLOW}可用备份版本:${NC}"
BACKUPS=$(ls -dt ${BACKUP_DIR}/${APP_NAME}_* 2>/dev/null || true)

if [ -z "$BACKUPS" ]; then
    echo -e "${RED}错误: 没有可用的备份${NC}"
    exit 1
fi

i=1
for backup in $BACKUPS; do
    echo "  [$i] $(basename $backup)"
    i=$((i+1))
done

# 选择备份
if [ -z "$1" ]; then
    echo ""
    read -p "请选择要回滚的备份版本 [1]: " choice
    choice=${choice:-1}
else
    choice=$1
fi

# 获取备份路径
backup_path=$(echo "$BACKUPS" | sed -n "${choice}p")

if [ ! -d "$backup_path" ]; then
    echo -e "${RED}错误: 备份不存在${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}准备回滚到: $(basename $backup_path)${NC}"
read -p "确认回滚? (y/N): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo "取消回滚"
    exit 0
fi

# 停止应用
echo -e "${YELLOW}[1/3] 停止应用...${NC}"
pm2 stop "${APP_NAME}"
echo -e "${GREEN}✓ 应用已停止${NC}"

# 备份当前版本
echo -e "${YELLOW}[2/3] 备份当前版本...${NC}
BACKUP_TIME=$(date +%Y%m%d_%H%M%S)
mv "${DEPLOY_DIR}" "${DEPLOY_DIR}_before_rollback_${BACKUP_TIME}"
echo -e "${GREEN}✓ 当前版本已备份${NC}"

# 恢复备份
echo -e "${YELLOW}[3/3] 恢复备份...${NC}"
cp -r "$backup_path" "${DEPLOY_DIR}"
echo -e "${GREEN}✓ 备份已恢复${NC}"

# 启动应用
echo -e "${YELLOW}[4/4] 启动应用...${NC}"
cd "${DEPLOY_DIR}"
pm2 start ecosystem.config.json
echo -e "${GREEN}✓ 应用已启动${NC}"

echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  回滚完成！${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo "查看应用状态: pm2 status"
echo "查看应用日志: pm2 logs ${APP_NAME}"
echo ""
