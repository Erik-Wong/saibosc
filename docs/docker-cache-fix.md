# Docker 构建文件缺失错误修复

## 错误信息

```
failed to solve: failed to compute cache key: failed to calculate checksum of ref ...: "/app/database.config.json": not found
```

## 原因分析

1. `.dockerignore` 忽略了 `database.config.json`
2. Docker 构建缓存可能包含旧的规则
3. 文件在 `.gitignore` 中，可能没有被正确复制

## 修复内容

### 1. 修改 `.dockerignore`

在文件开头添加：

```dockerignore
# ================================
# Docker 构建时忽略的文件
# ================================

# 重要：database.config.json 必须包含在构建中
!database.config.json

# ... 其他规则
```

### 2. 修改 Dockerfile

支持使用 `database.config.example.json` 作为后备：

```dockerfile
# 复制数据库配置文件（支持 example 作为后备）
COPY --from=builder /app/database.config*.json ./
```

### 3. 清理 Docker 缓存

由于旧的缓存可能包含错误的规则，需要清理缓存：

```bash
# 运行清理脚本
./scripts/rebuild-docker.sh
```

或者手动清理：

```bash
# 1. 停止容器
docker compose down -v

# 2. 清理构建缓存
docker builder prune -f

# 3. 清理悬空镜像
docker image prune -f

# 4. 重新构建
docker compose build --no-cache
```

## 验证修复

### 1. 检查文件是否存在

```bash
ls -la database.config.json
ls -la database.config.example.json
```

### 2. 重新构建

```bash
docker compose build --no-cache
```

### 3. 查看构建日志

```bash
docker compose build --no-cache 2>&1 | tee build.log
```

检查日志中是否还有文件缺失的错误。

### 4. 启动服务

```bash
docker compose up -d
docker compose ps
```

## 如果构建仍然失败

### 临时解决方案：创建默认配置

如果 `database.config.json` 不存在，可以从 `database.config.example.json` 复制：

```bash
# 检查文件是否存在
if [ ! -f database.config.json ]; then
    echo "database.config.json 不存在，从示例创建"
    cp database.config.example.json database.config.json
    echo "请编辑 database.config.json 配置数据库连接"
fi
```

### 永久解决方案：更新配置

编辑 `database.config.json`：

```json
{
  "description": "数据库配置文件",
  "version": "1.0.0",
  "connections": {
    "default": {
      "name": "默认数据库连接",
      "enabled": true,
      "数据库配置": {
        "host": "db",
        "port": 5432,
        "database": "website_sbsc",
        "user": "saibosc_user",
        "password": "your_password"
      }
    }
  }
}
```

注意：在 Docker 环境中，`host` 应该设置为 `db`（服务名称）。

## 完整的构建流程

```bash
# 1. 确保 database.config.json 存在
if [ ! -f database.config.json ]; then
    cp database.config.example.json database.config.json
fi

# 2. 清理 Docker 缓存
./scripts/rebuild-docker.sh

# 3. 或者手动清理并构建
docker compose down -v
docker builder prune -f
docker image prune -f
docker compose build --no-cache

# 4. 启动服务
docker compose up -d

# 5. 初始化数据库
docker compose exec -T app sh -c "pnpm drizzle-kit push:pg"

# 6. 验证服务
docker compose ps
docker compose logs app
curl http://localhost:5000
```

## 重要提示

### 为什么需要 database.config.json？

这个文件包含数据库连接配置，应用需要它来连接数据库。

### 在 Docker 环境中的配置

在 Docker Compose 环境中：

- **主机名**: 使用服务名称 `db`（不是 localhost）
- **端口**: 容器内部端口 `5432`（不是主机映射端口）
- **密码**: 与 docker-compose.yml 中的 `POSTGRES_PASSWORD` 保持一致

### 数据库配置优先级

1. **配置文件**: `database.config.json`
2. **环境变量**: `PG_HOST`, `PG_PORT`, `PG_DATABASE`, etc.

配置文件的优先级高于环境变量。

## 故障排查

### 问题 1: 构建成功但无法连接数据库

**解决方案**：

检查 `database.config.json` 中的配置：

```bash
# 查看配置
cat database.config.json
```

确保：
- `host` 是 `db`
- `port` 是 `5432`
- 密码与 docker-compose.yml 一致

### 问题 2: 文件被 .gitignore 忽略

**解决方案**：

`database.config.json` 在 `.gitignore` 中是正常的，因为它包含敏感信息（密码）。使用 `database.config.example.json` 作为模板：

```bash
# 提交 example 文件
git add database.config.example.json

# 不提交实际配置文件
git status
```

### 问题 3: 多次构建仍然失败

**解决方案**：

完全清理 Docker 系统：

```bash
# 停止所有容器
docker compose down -v

# 清理所有未使用的资源
docker system prune -a --volumes

# 重新构建
docker compose build --no-cache
```

## 相关文档

- [Docker .dockerignore 文档](https://docs.docker.com/engine/reference/builder/#dockerignore-file)
- [Docker 多阶段构建](https://docs.docker.com/build/building/multi-stage/)
- [数据库配置指南](./database-config-guide.md)
