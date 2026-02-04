#!/bin/bash
# 域名配置向导脚本

echo "========================================="
echo "   saibosc.com 域名配置向导"
echo "========================================="
echo ""
echo "本向导将指导您完成自定义域名配置"
echo ""

# 显示配置状态
echo "📊 当前项目配置状态："
echo ""

if [ -f ".coze" ]; then
    if grep -q "\[domain\]" .coze; then
        DOMAIN=$(grep -A 1 "\[domain\]" .coze | grep "name" | cut -d'=' -f2 | tr -d ' "')
        echo "✅ 域名已配置: $DOMAIN"
    else
        echo "❌ 域名未在 .coze 文件中配置"
    fi
else
    echo "❌ .coze 文件不存在"
fi

if [ -f "next.config.ts" ]; then
    if grep -q "saibosc.com" next.config.ts; then
        echo "✅ Next.js 配置已包含域名"
    else
        echo "❌ Next.js 配置未包含域名"
    fi
else
    echo "❌ next.config.ts 文件不存在"
fi

if [ -f "src/app/page.tsx" ]; then
    echo "✅ 主页文件存在"
else
    echo "❌ 主页文件不存在"
fi

echo ""
echo "========================================="
echo ""

# 询问用户
echo "📋 配置选项："
echo ""
echo "1. 查看快速配置指南"
echo "2. 查看详细配置步骤"
echo "3. 检查配置状态"
echo "4. 退出"
echo ""
read -p "请选择 (1-4): " choice

case $choice in
    1)
        echo ""
        echo "📘 打开快速配置指南..."
        cat 快速配置指南.md
        ;;
    2)
        echo ""
        echo "📗 打开详细配置步骤..."
        head -100 域名配置步骤.md
        echo ""
        echo "..."
        echo "完整文档请查看: 域名配置步骤.md"
        ;;
    3)
        echo ""
        echo "🔍 运行配置检查..."
        bash scripts/check-domain-config.sh
        ;;
    4)
        echo ""
        echo "👋 退出配置向导"
        exit 0
        ;;
    *)
        echo ""
        echo "❌ 无效选择"
        exit 1
        ;;
esac

echo ""
echo "========================================="
echo "📚 相关文档："
echo ""
echo "- 快速配置指南: 快速配置指南.md"
echo "- 详细配置步骤: 域名配置步骤.md"
echo "- 技术配置说明: DOMAIN_SETUP.md"
echo "- 配置检查脚本: scripts/check-domain-config.sh"
echo ""
echo "========================================="
