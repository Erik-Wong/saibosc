# 端口冲突错误 - 快速修复

## 错误

```
Bind for 0.0.0.0:5432 failed: port is already allocated
```

## 原因

端口 5432 已被宿主机上的 PostgreSQL 服务占用。

## 已修复

✅ 已自动禁用数据库端口映射  
✅ 数据库仅在 Docker 内部网络中可访问  
✅ 更安全，符合最佳实践

## 立即解决

```bash
# 1. 检查端口占用（可选）
./scripts/check-ports.sh

# 2. 启动服务
docker compose up -d

# 3. 查看状态
docker compose ps
```

## 验证

```bash
# 查看容器状态
docker compose ps

# 预期：saibosc-db 的 PORTS 列为空
# 这表示端口没有映射到宿主机

# 测试数据库连接
docker compose exec db psql -U saibosc_user -d website_sbsc -c "SELECT version();"
```

## 访问数据库

### 从应用容器内

```bash
docker compose exec app sh -c "echo '应用可以访问数据库'"
```

### 手动访问

```bash
docker compose exec db psql -U saibosc_user -d website_sbsc
```

## 详细文档

[docs/port-conflict-fix.md](docs/port-conflict-fix.md)
