# Dockerfile 语法错误修复

## 错误信息

```
failed to solve: failed to process "\"database.config.json\": unexpected end of statement while looking for matching double-quote
```

## 原因分析

Dockerfile 中的 COPY 命令使用了不支持的 shell 语法：

```dockerfile
# ❌ 错误写法
COPY --from=builder /app/database.config*.json ./ 2>/dev/null || echo "database.config.json not found"
```

Dockerfile 不支持以下语法：
- Shell 重定向（`2>/dev/null`）
- 逻辑或操作符（`||`）
- 条件执行

## 修复内容

### 简化 Dockerfile

**修改前：**
```dockerfile
# 复制必要的文件
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# 复制数据库配置文件（如果存在）
COPY --from=builder /app/database.config*.json ./ 2>/dev/null || echo "database.config.json not found"

# 复制依赖（只包含 production）
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
```

**修改后：**
```dockerfile
# 复制必要的文件
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# 复制依赖（只包含 production）
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
```

### 为什么可以移除 database.config.json？

1. **数据库配置通过环境变量提供**：在 `docker-compose.yml` 中配置
2. **优先使用环境变量**：应用会优先读取环境变量
3. **配置文件是可选的**：`database.config.json` 只是可选的配置方式

## 验证修复

### 1. 测试 Dockerfile 语法

```bash
./scripts/test-dockerfile.sh
```

预期输出：
```
✓ Dockerfile 存在
✓ Dockerfile 语法检查通过
✓ package.json 存在
✓ pnpm-lock.yaml 存在
✓ public 存在
```

### 2. 清理并重新构建

```bash
./scripts/clean-rebuild.sh
```

或手动执行：

```bash
docker compose down -v
docker system prune -a --volumes
docker compose build --no-cache
```

### 3. 启动服务

```bash
docker compose up -d
docker compose ps
```

## 数据库配置说明

### 环境变量配置（推荐）

在 `docker-compose.yml` 中配置：

```yaml
app:
  environment:
    # 数据库配置
    PG_HOST: db
    PG_PORT: 5432
    PG_DATABASE: website_sbsc
    PG_USER: saibosc_user
    PG_PASSWORD: ${DB_PASSWORD:-saibosc_secure_password}
    PG_SSL: "false"
```

### 使用配置文件（可选）

如果需要使用配置文件，可以创建 `database.config.json`：

```bash
cp database.config.example.json database.config.json
```

但在 Docker 环境中，建议使用环境变量。

## Dockerfile 语法规则

### ✅ 支持的语法

```dockerfile
# 简单的 COPY
COPY file.txt /app/

# 通配符
COPY *.txt /app/

# 多阶段构建
COPY --from=builder /app/dist /app/

# 复制多个文件
COPY file1.txt file2.txt /app/
```

### ❌ 不支持的语法

```dockerfile
# Shell 重定向
COPY file.txt /app/ 2>/dev/null

# 逻辑操作符
COPY file.txt /app/ || echo "failed"

# 条件执行
COPY file.txt /app/ && echo "success"

# 变量替换
COPY $FILE /app/
```

## 快速参考

### 完整的构建流程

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

# 5. 验证服务
docker compose ps
docker compose logs app --tail=50
curl http://localhost:5000
```

### 常用命令

```bash
# 查看构建日志
docker compose build --no-cache 2>&1 | tee build.log

# 查看容器日志
docker compose logs app --follow

# 进入容器
docker compose exec app sh

# 停止服务
docker compose down

# 重启服务
docker compose restart
```

## 故障排查

### 问题 1: 构建仍然失败

**解决方案：**

1. 查看 Dockerfile 语法：
   ```bash
   cat Dockerfile | grep "2>/dev/null\|| echo"
   ```

2. 检查 Docker 版本：
   ```bash
   docker --version
   # 需要 20.10+
   ```

3. 完全清理 Docker：
   ```bash
   docker system prune -a --volumes
   ```

### 问题 2: 应用无法连接数据库

**解决方案：**

检查环境变量：

```bash
docker compose exec app env | grep PG_
```

预期输出：
```
PG_HOST=db
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_password
PG_SSL=false
```

### 问题 3: 配置文件不生效

**解决方案：**

应用优先使用环境变量，配置文件会被忽略。如果需要使用配置文件：

1. 移除 `docker-compose.yml` 中的环境变量
2. 确保 `database.config.json` 存在
3. 重新构建容器

## 相关文档

- [Dockerfile 最佳实践](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Dockerfile COPY 指令](https://docs.docker.com/engine/reference/builder/#copy)
- [Docker Compose 环境变量](https://docs.docker.com/compose/environment-variables/)
- [数据库配置指南](./database-config-guide.md)
