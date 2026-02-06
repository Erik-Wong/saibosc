#!/bin/bash

# 部署包准备脚本
# 用于创建部署包并上传到服务器

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
}

log_info() {
    echo -e "${BLUE}[→]${NC} $1"
}

log_section() {
    echo ""
    echo "================================"
    echo "  $1"
    echo "================================"
    echo ""
}

# 查找项目根目录
find_project_root() {
    local current_dir=$(pwd)
    local parent_dir=$(dirname "$current_dir")

    while [ "$current_dir" != "/" ]; do
        if [ -f "$current_dir/docker-compose.yml" ]; then
            echo "$current_dir"
            return 0
        fi
        current_dir="$parent_dir"
        parent_dir=$(dirname "$parent_dir")
    done

    return 1
}

# 查找项目根目录
PROJECT_ROOT=$(find_project_root)

if [ -z "$PROJECT_ROOT" ]; then
    log_error "未找到项目根目录（未找到 docker-compose.yml）"
    exit 1
fi

log_success "找到项目根目录: $PROJECT_ROOT"
cd "$PROJECT_ROOT"

echo ""
log_section "部署包准备"

# 1. 检查必要文件
log_info "检查必要文件..."

required_files=(
    "Dockerfile"
    "docker-compose.yml"
    ".dockerignore"
    ".env.example"
    "database.config.json"
    "docker/postgres/init/init.sql"
    "scripts/fix-database.sh"
    "scripts/diagnose-database.sh"
)

all_files_exist=true
for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        log_success "$file"
    else
        log_error "$file 不存在"
        all_files_exist=false
    fi
done

if ! $all_files_exist; then
    log_error "缺少必要文件，请检查项目完整性"
    exit 1
fi

# 2. 创建 .env 文件（如果不存在）
if [ ! -f .env ]; then
    log_info ".env 文件不存在，从 .env.example 创建..."
    cp .env.example .env
    log_success "已创建 .env 文件"
    log_warn "请编辑 .env 文件，修改 DB_PASSWORD 和 SITE_URL"
else
    log_success ".env 文件已存在"
fi

# 3. 创建部署包
log_info "创建部署包..."

DEPLOY_PACKAGE="saibosc-deploy-$(date +%Y%m%d-%H%M%S).tar.gz"

tar -czf "$DEPLOY_PACKAGE" \
    Dockerfile \
    docker-compose*.yml \
    .dockerignore \
    .env.example \
    database.config.json \
    next.config.ts \
    package.json \
    pnpm-lock.yaml \
    tsconfig.json \
    tailwind.config.ts \
    postcss.config.mjs \
    src/ \
    public/ \
    docker/ \
    scripts/ \
    docs/

if [ -f "$DEPLOY_PACKAGE" ]; then
    PACKAGE_SIZE=$(du -h "$DEPLOY_PACKAGE" | cut -f1)
    log_success "部署包已创建: $DEPLOY_PACKAGE (大小: $PACKAGE_SIZE)"
else
    log_error "部署包创建失败"
    exit 1
fi

# 4. 提供上传命令
log_section "下一步操作"

log_info "选择上传方式："
echo ""
echo "1️⃣  使用 SCP 上传："
echo "   scp $DEPLOY_PACKAGE root@your-server-ip:/root/"
echo ""
echo "2️⃣  使用 rsync 上传："
echo "   rsync -avz $DEPLOY_PACKAGE root@your-server-ip:/root/"
echo ""
echo "3️⃣  使用 1Panel 文件管理器："
echo "   登录 1Panel → 文件 → 上传 $DEPLOY_PACKAGE"
echo ""
echo "4️⃣  直接上传目录（不打包）："
echo "   scp -r . root@your-server-ip:/root/saibosc"
echo ""

# 5. 提供服务器端部署命令
log_section "服务器端部署命令"

log_info "上传后，在服务器上执行："
echo ""
echo "# 1. 解压部署包"
echo "cd /root"
echo "tar -xzf $DEPLOY_PACKAGE"
echo "mv ${DEPLOY_PACKAGE%.tar.gz} saibosc"
echo "cd saibosc"
echo ""
echo "# 2. 配置环境变量"
echo "nano .env"
echo "# 修改 DB_PASSWORD 和 SITE_URL"
echo ""
echo "# 3. 验证配置"
echo "bash scripts/verify-deploy-config.sh"
echo ""
echo "# 4. 一键部署"
echo "bash scripts/fix-database.sh"
echo ""

# 6. 创建快速部署脚本
log_info "创建快速部署脚本..."

cat > "deploy-to-server.sh" << 'EOF'
#!/bin/bash

# 快速部署脚本
# 上传部署包到服务器并自动部署

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

log_info() {
    echo -e "${BLUE}[→]${NC} $1"
}

# 获取服务器信息
echo "请输入服务器信息："
read -p "服务器 IP 或域名: " SERVER
read -p "SSH 端口 (默认 22): " SSH_PORT
read -p "SSH 用户名 (默认 root): " SSH_USER
read -p "部署路径 (默认 /root/saibosc): " DEPLOY_PATH

# 设置默认值
SSH_PORT=${SSH_PORT:-22}
SSH_USER=${SSH_USER:-root}
DEPLOY_PATH=${DEPLOY_PATH:-/root/saibosc}

# 查找部署包
DEPLOY_PACKAGE=$(ls -t saibosc-deploy-*.tar.gz 2>/dev/null | head -1)

if [ -z "$DEPLOY_PACKAGE" ]; then
    log_error "未找到部署包，请先运行准备脚本"
    exit 1
fi

log_info "找到部署包: $DEPLOY_PACKAGE"

# 上传部署包
log_info "上传部署包到服务器..."
scp -P "$SSH_PORT" "$DEPLOY_PACKAGE" "${SSH_USER}@${SERVER}:/tmp/"

if [ $? -eq 0 ]; then
    log_success "部署包上传成功"
else
    log_error "部署包上传失败"
    exit 1
fi

# 在服务器上执行部署
log_info "在服务器上执行部署..."

ssh -p "$SSH_PORT" "${SSH_USER}@${SERVER}" << 'ENDSSH'
set -e

# 解压部署包
cd /tmp
DEPLOY_PACKAGE=$(ls -t saibosc-deploy-*.tar.gz 2>/dev/null | head -1)
DEPLOY_DIR="${DEPLOY_PACKAGE%.tar.gz}"

echo "解压部署包: $DEPLOY_PACKAGE"
tar -xzf "$DEPLOY_PACKAGE"

# 创建部署目录
mkdir -p /root/saibosc

# 移动文件
rm -rf /root/saibosc/*
mv "$DEPLOY_DIR"/* /root/saibosc/
rm -rf "$DEPLOY_DIR"

# 进入部署目录
cd /root/saibosc

echo "部署目录: $(pwd)"

# 检查必要文件
if [ ! -f ".env" ]; then
    echo "创建 .env 文件..."
    cp .env.example .env
fi

echo ""
echo "================================"
echo "  部署完成！"
echo "================================"
echo ""
echo "下一步："
echo "1. SSH 登录服务器: ssh root@YOUR_SERVER"
echo "2. 进入部署目录: cd /root/saibosc"
echo "3. 编辑环境变量: nano .env"
echo "4. 验证配置: bash scripts/verify-deploy-config.sh"
echo "5. 启动服务: bash scripts/fix-database.sh"
echo ""
ENDSSH

if [ $? -eq 0 ]; then
    log_success "部署包已上传并解压"
else
    log_error "服务器端部署失败"
    exit 1
fi

echo ""
log_success "准备完成！"
echo ""
echo "下一步："
log_info "1. SSH 登录服务器: ssh -p $SSH_PORT ${SSH_USER}@${SERVER}"
log_info "2. 编辑环境变量: nano $DEPLOY_PATH/.env"
log_info "3. 验证配置: cd $DEPLOY_PATH && bash scripts/verify-deploy-config.sh"
log_info "4. 启动服务: cd $DEPLOY_PATH && bash scripts/fix-database.sh"
echo ""
EOF

chmod +x deploy-to-server.sh

log_success "已创建快速部署脚本: deploy-to-server.sh"
log_info "运行: bash deploy-to-server.sh 自动上传并部署"

# 7. 完成
log_section "完成"

log_success "部署包准备完成！"
echo ""
echo "📦 部署包: $DEPLOY_PACKAGE"
echo "📝 快速部署脚本: deploy-to-server.sh"
echo ""
log_info "选择部署方式："
echo "  1. 手动上传部署包"
echo "  2. 运行快速部署脚本: bash deploy-to-server.sh"
echo ""
