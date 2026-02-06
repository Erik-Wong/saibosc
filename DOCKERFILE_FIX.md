# Dockerfile 缺失文件错误 - 快速修复

## 错误

```
failed to solve: failed to compute cache key: "/app/drizzle.config.ts": not found
```

## 立即修复

**运行清理和重建脚本：**

```bash
./scripts/clean-rebuild.sh
```

## 手动修复

如果脚本无法运行，执行以下步骤：

```bash
# 1. 停止容器
docker compose down -v

# 2. 彻底清理 Docker
docker system prune -a --volumes

# 3. 重新构建
docker compose build --no-cache

# 4. 启动服务
docker compose up -d

# 5. 验证
docker compose ps
docker compose logs app --tail=50
```

## 问题原因

Dockerfile 引用了不存在的文件：
- `src/db` - 实际在 `src/storage/database`
- `drizzle.config.ts` - 这个文件不存在

## 已修复

✅ Dockerfile 已移除这些文件引用
✅ 所有必要的代码已在 `.next/standalone` 中
✅ 数据库配置使用环境变量

## 详细文档

[docs/dockerfile-missing-files-fix.md](docs/dockerfile-missing-files-fix.md)
