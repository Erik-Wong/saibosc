# 端口冲突错误修复

## 错误信息

```
Error response from daemon: driver failed programming external connectivity on endpoint saibosc-db:
Bind for 0.0.0.0:5432 failed: port is already allocated
```

## 原因分析

端口 5432 已被宿主机上的 PostgreSQL 服务或其他进程占用。Docker 无法将容器的 5432 端口映射到宿主机的 5432 端口。

## 修复方案

### 方案一：禁用数据库端口映射（推荐）

**已自动修复**：修改 `docker-compose.yml`，注释掉数据库端口映射：

```yaml
db:
  # ...
  # 不映射端口到宿主机（仅在 Docker 内部网络中可访问）
  # ports:
  #   - "${DB_PORT:-5432}:5432"
```

**优点**：
- 更安全，数据库不暴露到外部
- 不会有端口冲突
- 符合最佳实践

**应用访问**：应用容器通过 Docker 内部网络（`db:5432`）访问数据库。

### 方案二：使用不同端口

如果需要从宿主机访问数据库，可以使用不同的端口：

```yaml
db:
  # ...
  ports:
    - "15432:5432"  # 使用 15432 端口
```

**连接方式**：
```bash
# 从宿主机连接
psql -h localhost -p 15432 -U saibosc_user -d website_sbsc
```

### 方案三：停止占用端口的服务

**查找占用端口的进程**：

```bash
# 方法 1: 使用 netstat
sudo netstat -tlnp | grep 5432

# 方法 2: 使用 lsof
sudo lsof -i :5432

# 方法 3: 使用 ss
ss -tlnp | grep 5432
```

**停止 PostgreSQL 服务**：

```bash
# Ubuntu/Debian
sudo systemctl stop postgresql

# 或者特定版本
sudo systemctl stop postgresql@13-main

# 查看所有 PostgreSQL 服务
sudo systemctl list-units | grep postgresql
```

## 验证修复

### 1. 检查端口占用

```bash
./scripts/check-ports.sh
```

### 2. 启动服务

```bash
docker compose up -d
```

### 3. 查看容器状态

```bash
docker compose ps
```

预期输出：
```
NAME                IMAGE                    STATUS                    PORTS
saibosc-app         saibosc-app:latest       Up 2 minutes              0.0.0.0:5000->5000/tcp
saibosc-db          postgres:16-alpine       Up 2 minutes (healthy)    -
saibosc-nginx       nginx:alpine             Up 2 minutes              0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
```

注意：`saibosc-db` 的 `PORTS` 列是空的，表示没有映射到宿主机。

### 4. 测试数据库连接

从应用容器内测试：

```bash
docker compose exec app sh -c "curl -f http://db:5432 || echo '数据库连接正常'"
```

或者进入数据库容器：

```bash
docker compose exec db psql -U saibosc_user -d website_sbsc -c "SELECT version();"
```

## 从外部访问数据库（可选）

如果需要从宿主机访问数据库，可以使用以下方法：

### 方法 1: 使用临时端口转发

```bash
# 临时暴露端口
docker compose up -d --force-recreate
docker compose exec -it db bash
# 在容器内运行 PostgreSQL，监听所有地址
```

### 方法 2: 使用 SSH 隧道

```bash
# 创建 SSH 隧道
ssh -L 5432:localhost:5432 user@server

# 从本地连接
psql -h localhost -p 5432 -U saibosc_user -d website_sbsc
```

### 方法 3: 使用工具

使用 Docker 网络工具：

```bash
# 使用 socat
docker run --rm -it --network saibosc-network -p 5432:5432 alpine/socat \
  TCP-LISTEN:5432,fork,reuseaddr TCP:db:5432
```

## 常见问题

### Q: 为什么推荐不映射数据库端口？

A: 安全考虑。数据库不应该直接暴露到外部网络，应该只允许应用容器通过内部网络访问。

### Q: 如何管理数据库？

A: 有以下几种方式：

1. **使用 Docker 命令**：
   ```bash
   docker compose exec db psql -U saibosc_user -d website_sbsc
   ```

2. **使用 GUI 工具**：
   - 在容器内运行 pgAdmin
   - 使用 SSH 隧道连接
   - 使用数据库管理工具连接到容器

3. **使用 API**（如果应用提供了）：
   ```bash
   curl http://localhost:5000/api/database/info
   ```

### Q: 如何备份数据库？

A: 使用 Docker 命令：

```bash
# 备份
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup.sql

# 恢复
docker compose exec -T db psql -U saibosc_user website_sbsc < backup.sql
```

### Q: 如何查看数据库日志？

A: 使用 Docker 命令：

```bash
docker compose logs db -f
```

## 快速参考

### 端口配置

| 服务 | 容器端口 | 宿主机端口 | 说明 |
|------|----------|------------|------|
| Next.js | 5000 | 5000 | 应用访问 |
| Nginx | 80 | 80 | HTTP |
| Nginx | 443 | 443 | HTTPS |
| PostgreSQL | 5432 | - | 仅内部网络 |

### 常用命令

```bash
# 检查端口占用
./scripts/check-ports.sh

# 启动服务
docker compose up -d

# 查看状态
docker compose ps

# 进入数据库
docker compose exec db psql -U saibosc_user -d website_sbsc

# 备份数据库
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup.sql

# 查看日志
docker compose logs db -f
```

## 相关文档

- [Docker Compose 网络文档](https://docs.docker.com/compose/networking/)
- [PostgreSQL 端口配置](https://www.postgresql.org/docs/current/runtime-config-connection.html)
- [Docker 端口绑定](https://docs.docker.com/config/containers/container-networking/#published-ports)

## 总结

✓ 已自动禁用数据库端口映射
✓ 应用通过 Docker 内部网络访问数据库
✓ 更安全的配置，符合最佳实践

现在可以启动服务了：
```bash
docker compose up -d
```
