#!/bin/bash

# 代码清理脚本
# 用于清理不必要的文件和优化项目结构

set -e

PROJECT_ROOT="${COZE_WORKSPACE_PATH:-$(pwd)}"
cd "$PROJECT_ROOT"

echo "=== 开始清理项目 ==="
echo ""

# 1. 删除临时文件和缓存
echo "1. 清理临时文件和缓存..."
if [ -f "tsconfig.tsbuildinfo" ]; then
  rm -f tsconfig.tsbuildinfo
  echo "   ✓ 删除 tsconfig.tsbuildinfo"
fi

if [ -f "next-env.d.ts" ]; then
  rm -f next-env.d.ts
  echo "   ✓ 删除 next-env.d.ts（可重新生成）"
fi

echo ""

# 2. 删除重复的域名配置文档
echo "2. 清理重复的域名配置文档..."

# 删除中文重复文档（保留 DOMAIN_SETUP.md）
DUPLICATE_DOCS=(
  "域名配置步骤.md"
  "域名配置流程图.md"
  "开始配置域名.md"
  "快速配置指南.md"
  "README_DOMAIN.md"
)

for doc in "${DUPLICATE_DOCS[@]}"; do
  if [ -f "$doc" ]; then
    rm -f "$doc"
    echo "   ✓ 删除 $doc"
  fi
done

echo ""

# 3. 删除重复的 API 端点
echo "3. 清理重复的 API 端点..."
DUPLICATE_APIS=(
  "src/app/api/website-sections/initialize"
  "src/app/api/theme-settings/initialize"
)

for api in "${DUPLICATE_APIS[@]}"; do
  if [ -d "$api" ]; then
    rm -rf "$api"
    echo "   ✓ 删除 $api（已被 /api/database/init 替代）"
  fi
done

echo ""

# 4. 清理临时导出的 JSON 文件
echo "4. 清理临时导出文件..."
if [ -d "/tmp" ]; then
  find /tmp -maxdepth 1 -name "website-sections*.json" -type f -delete 2>/dev/null || true
  find /tmp -maxdepth 1 -name "database*.json" -type f -delete 2>/dev/null || true
  echo "   ✓ 清理 /tmp 目录下的临时 JSON 文件"
fi

echo ""

# 5. 统计信息
echo "=== 清理完成 ==="
echo ""
echo "项目文件统计："
echo "- 源代码文件: $(find src -type f \( -name "*.ts" -o -name "*.tsx" \) | wc -l)"
echo "- UI 组件: $(find src/components/ui -name "*.tsx" | wc -l)"
echo "- API 端点: $(find src/app/api -type f -name "route.ts" | wc -l)"
echo "- 文档文件: $(find . -maxdepth 1 -name "*.md" | wc -l)"
echo ""

echo "✅ 项目清理完成！"
