# Dockerfile 语法错误 - 快速修复

## 错误

```
failed to solve: failed to process "\"database.config.json\": unexpected end of statement while looking for matching double-quote
```

## 原因

Dockerfile 中使用了不支持的 shell 语法（`2>/dev/null || echo "..."`）

## 立即修复

**运行清理和重建脚本：**

```bash
./scripts/clean-rebuild.sh
```

## 手动修复

```bash
# 1. 测试 Dockerfile 语法
./scripts/test-dockerfile.sh

# 2. 清理 Docker 缓存
docker compose down -v
docker system prune -a --volumes

# 3. 重新构建
docker compose build --no-cache

# 4. 启动服务
docker compose up -d

# 5. 验证
docker compose ps
docker compose logs app
```

## 已修复

✅ 移除了不支持的 shell 语法
✅ Dockerfile 现在使用标准 COPY 命令
✅ 数据库配置通过环境变量提供

## 详细文档

[docs/dockerfile-syntax-fix.md](docs/dockerfile-syntax-fix.md)
