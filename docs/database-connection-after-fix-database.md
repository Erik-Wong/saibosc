# 数据库连接问题排查 - fix-database.sh 后连接失败

## 问题描述

运行 `fix-database.sh` 脚本后，项目无法连接到数据库，接口调用失败。

## 根本原因

### 配置读取优先级问题

在 `src/lib/database-config.ts` 中，原始的配置读取逻辑存在优先级错误：

```typescript
// ❌ 错误的优先级
export function getDatabaseConfig(): DatabaseConfig {
  // 优先从配置文件读取
  const fileConfig = getConfigFromFile();

  if (fileConfig) {
    return {
      ...getConfigFromEnv(),
      ...fileConfig,  // fileConfig 会覆盖环境变量
    };
  }

  return getConfigFromEnv();
}
```

### 问题详情

1. **database.config.json 中硬编码了密码**：
   ```json
   "password": "saibosc_secure_password"
   ```

2. **docker-compose.yml 中使用环境变量**：
   ```yaml
   environment:
     PG_PASSWORD: ${DB_PASSWORD:-saibosc_secure_password}
   ```

3. **配置不一致**：
   - 数据库使用 `.env` 文件中的 `DB_PASSWORD` 启动
   - 应用使用 `database.config.json` 中的硬编码密码连接
   - 如果用户修改了 `.env` 中的密码，但 `database.config.json` 中的密码没有同步修改
   - 导致密码不匹配，连接失败

## 解决方案

### 1. 修改配置读取优先级

已修复 `src/lib/database-config.ts`，调整配置读取优先级：

```typescript
// ✅ 正确的优先级
export function getDatabaseConfig(): DatabaseConfig {
  // 先从环境变量读取（优先）
  const envConfig = getConfigFromEnv();

  // 检查环境变量是否完整配置
  const hasEnvConfig = (
    process.env.PG_HOST ||
    process.env.DATABASE_HOST ||
    process.env.PG_DATABASE ||
    process.env.DATABASE_NAME ||
    process.env.PG_USER ||
    process.env.DATABASE_USER ||
    process.env.PG_PASSWORD ||
    process.env.DATABASE_PASSWORD
  );

  if (hasEnvConfig) {
    console.log('从环境变量读取数据库配置');
    return envConfig;
  }

  // 没有环境变量，从配置文件读取（后备）
  const fileConfig = getConfigFromFile();
  if (fileConfig) {
    console.log('从配置文件读取数据库配置（后备）');
    return fileConfig;
  }

  // 都没有，返回默认配置
  console.warn('未找到数据库配置，使用默认配置');
  return getConfigFromEnv();
}
```

### 2. 优先级说明

- **环境变量（优先）**：Docker Compose 注入的环境变量
  - `PG_HOST`
  - `PG_PORT`
  - `PG_DATABASE`
  - `PG_USER`
  - `PG_PASSWORD`
  - `PG_SSL`

- **配置文件（后备）**：仅当没有环境变量时使用
  - `database.config.json`

### 3. 验证修复

修复后，应用会：
1. 优先使用 Docker Compose 注入的环境变量
2. 这些环境变量与数据库容器的配置一致
3. 确保应用和数据库使用相同的配置

## 如何验证

### 方法 1：查看应用日志

```bash
# 查看应用启动日志
docker compose logs app

# 查找数据库配置相关日志
docker compose logs app | grep -i "database"
docker compose logs app | grep -i "从.*读取数据库配置"
```

应该看到：
```
从环境变量读取数据库配置
```

### 方法 2：使用数据库测试 API

```bash
# 测试数据库连接
curl http://localhost:5000/api/database/test?action=full

# 测试查询
curl http://localhost:5000/api/database/test?action=query
```

应该看到：
```json
{
  "success": true,
  "message": "数据库连接成功",
  "connection": {
    "success": true,
    "message": "数据库连接成功",
    "version": "PostgreSQL 16.x..."
  }
}
```

### 方法 3：运行诊断脚本

```bash
bash scripts/diagnose-database.sh
```

## 其他可能的解决方案

如果问题仍然存在，可以尝试以下方法：

### 方法 A：删除 database.config.json

由于环境变量已完全配置，可以删除 `database.config.json` 文件：

```bash
# 备份文件
cp database.config.json database.config.json.bak

# 删除文件
rm database.config.json

# 重启应用
docker compose restart app
```

### 方法 B：同步 database.config.json 中的密码

```bash
# 读取 .env 文件中的密码
DB_PASSWORD=$(grep DB_PASSWORD .env | cut -d '=' -f2)

# 更新 database.config.json
sed -i "s/\"password\": \".*\"/\"password\": \"$DB_PASSWORD\"/" database.config.json

# 重启应用
docker compose restart app
```

### 方法 C：不挂载 database.config.json

修改 `docker-compose.yml`，注释掉 database.config.json 的挂载：

```yaml
volumes:
  # 日志目录
  - ./logs/app:/app/logs
  # 数据库配置（已注释，使用环境变量）
  # - ./database.config.json:/app/database.config.json:ro
```

然后重启服务：

```bash
docker compose down
docker compose up -d
```

## 推荐方案

**推荐使用修复后的配置读取逻辑（方法 1）**，因为：

1. ✅ 符合 Docker 最佳实践（使用环境变量）
2. ✅ 配置更灵活（可以通过 `.env` 文件修改）
3. ✅ 不需要修改其他文件
4. ✅ 向后兼容（仍然支持配置文件作为后备）
5. ✅ 更安全（密码不会硬编码在配置文件中）

## 预防措施

1. **定期检查配置一致性**：
   ```bash
   # 比较环境变量和配置文件
   diff <(env | grep PG_) <(grep -oP '(?<=")[a-z_]+(?=":)' database.config.json)
   ```

2. **使用测试 API 验证配置**：
   ```bash
   curl http://localhost:5000/api/database/test?action=config
   ```

3. **查看连接日志**：
   ```bash
   docker compose logs app | grep -i "database"
   ```

## 相关文档

- [database-troubleshooting.md](./database-troubleshooting.md) - 数据库故障排查
- [SCRIPTS_GUIDE.md](./SCRIPTS_GUIDE.md) - 脚本使用指南
- [README_DEPLOY.md](../README_DEPLOY.md) - 部署指南
