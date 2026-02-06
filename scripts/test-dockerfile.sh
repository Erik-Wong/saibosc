#!/bin/bash

# 测试 Dockerfile 语法

echo "================================"
echo "  测试 Dockerfile 语法"
echo "================================"
echo ""

# 检查 Dockerfile 是否存在
if [ ! -f Dockerfile ]; then
    echo "错误: Dockerfile 不存在"
    exit 1
fi

echo "✓ Dockerfile 存在"
echo ""

# 检查 Dockerfile 中是否有不支持的语法
echo "检查 Dockerfile 语法..."

# 检查是否有 shell 重定向
if grep -q "2>/dev/null" Dockerfile || grep -q "|| echo" Dockerfile; then
    echo "✗ 错误: Dockerfile 包含不支持的 shell 语法"
    echo "  请移除 COPY 命令中的 2>/dev/null || echo 语句"
    exit 1
fi

echo "✓ Dockerfile 语法检查通过"
echo ""

# 检查引用的文件是否存在
echo "检查引用的文件..."

files=(
    "package.json"
    "pnpm-lock.yaml"
    "public"
    ".next"
)

for file in "${files[@]}"; do
    if [ -e "$file" ]; then
        echo "✓ $file 存在"
    else
        echo "⚠ $file 不存在（可能在构建时生成）"
    fi
done

echo ""
echo "================================"
echo "测试完成"
echo "================================"
echo ""
echo "下一步："
echo "  ./scripts/clean-rebuild.sh"
echo ""
