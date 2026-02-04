#!/bin/bash
# 域名配置检查脚本

echo "========================================="
echo "自定义域名配置检查"
echo "========================================="
echo ""

# 检查 .coze 文件
echo "1. 检查 .coze 配置文件..."
if [ -f ".coze" ]; then
    echo "   ✓ .coze 文件存在"
    if grep -q "\[domain\]" .coze; then
        echo "   ✓ 域名配置块存在"
        DOMAIN=$(grep -A 1 "\[domain\]" .coze | grep "name" | cut -d'=' -f2 | tr -d ' "')
        echo "   配置的域名: $DOMAIN"
    else
        echo "   ✗ 缺少域名配置块"
    fi
else
    echo "   ✗ .coze 文件不存在"
fi
echo ""

# 检查 next.config.ts
echo "2. 检查 next.config.ts 配置..."
if [ -f "next.config.ts" ]; then
    echo "   ✓ next.config.ts 文件存在"
    if grep -q "saibosc.com" next.config.ts; then
        echo "   ✓ 域名配置存在于 next.config.ts"
    else
        echo "   ✗ next.config.ts 中未找到域名配置"
    fi
else
    echo "   ✗ next.config.ts 文件不存在"
fi
echo ""

# 检查 src/app/page.tsx
echo "3. 检查主页文件..."
if [ -f "src/app/page.tsx" ]; then
    echo "   ✓ src/app/page.tsx 文件存在"
    if grep -q "export default function Home" src/app/page.tsx; then
        echo "   ✓ 主页组件存在"
    else
        echo "   ✗ 主页组件未找到"
    fi
else
    echo "   ✗ src/app/page.tsx 文件不存在"
fi
echo ""

# 检查端口状态
echo "4. 检查本地服务状态..."
if command -v curl &> /dev/null; then
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000)
    if [ "$HTTP_CODE" = "200" ]; then
        echo "   ✓ 本地服务正常 (HTTP $HTTP_CODE)"
    else
        echo "   ✗ 本地服务异常 (HTTP $HTTP_CODE)"
    fi
else
    echo "   ! curl 命令不可用，无法检查服务状态"
fi
echo ""

# 检查构建状态
echo "5. 检查构建状态..."
if [ -d ".next" ]; then
    echo "   ✓ .next 构建目录存在"
    if [ -f ".next/BUILD_ID" ]; then
        BUILD_ID=$(cat .next/BUILD_ID)
        echo "   ✓ 构建成功 (BUILD_ID: $BUILD_ID)"
    else
        echo "   ! BUILD_ID 文件不存在，可能构建未完成"
    fi
else
    echo "   ! .next 目录不存在，需要先构建项目"
fi
echo ""

echo "========================================="
echo "检查完成"
echo "========================================="
echo ""
echo "下一步操作："
echo "1. 确保 Coze 平台已配置自定义域名"
echo "2. 确保 DNS 记录已正确配置并生效"
echo "3. 运行 'pnpm run build' 构建项目"
echo "4. 重新部署项目"
echo "5. 等待 DNS 生效后访问域名"
