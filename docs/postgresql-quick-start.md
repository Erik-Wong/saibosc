# PostgreSQL 快速配置指南

本指南帮助您快速配置连接到外部 PostgreSQL 服务器。

## 快速配置（3 步完成）

### 步骤 1: 准备数据库服务器

确保您的 PostgreSQL 服务器满足以下条件：

1. **PostgreSQL 版本**: 13+（推荐 17.5）
2. **允许远程连接**: 配置 `postgresql.conf` 和 `pg_hba.conf`
3. **开放防火墙**: 确保端口 5432 可访问
4. **创建数据库和用户**:

```sql
CREATE DATABASE saibosc;
CREATE USER saibosc_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE saibosc TO saibosc_user;
```

### 步骤 2: 配置环境变量

编辑项目根目录的 `.env.local` 文件：

```bash
# 数据库连接配置
PG_HOST=your-server-ip          # 服务器 IP 或域名
PG_PORT=5432                    # 端口（默认 5432）
PG_DATABASE=saibosc             # 数据库名称
PG_USER=saibosc_user            # 用户名
PG_PASSWORD=your_secure_password # 密码
PG_SSL=true                     # 启用 SSL（推荐）
PG_MAX_CONNECTIONS=10           # 连接池最大连接数
PG_IDLE_TIMEOUT=10000           # 空闲超时（毫秒）
```

### 步骤 3: 测试连接

使用以下任一方式测试连接：

#### 方式 1: 命令行测试

```bash
npm run test-db
```

#### 方式 2: Web 界面测试

启动开发服务器后访问：
```
http://localhost:5000/database-test
```

#### 方式 3: API 测试

```bash
curl http://localhost:5000/api/database/test?action=basic
```

## 常见问题

### 1. 连接超时

**检查清单**:
- [ ] 防火墙是否开放 5432 端口
- [ ] 云服务器安全组是否允许 5432
- [ ] PostgreSQL 服务是否运行
- [ ] IP 地址是否正确

### 2. 认证失败

**解决方案**:
- 确认用户名和密码正确
- 检查 `pg_hba.conf` 配置
- 重置用户密码：

```sql
ALTER USER saibosc_user WITH PASSWORD 'new_password';
```

### 3. SSL 错误

**解决方案**:
- 临时禁用 SSL: `PG_SSL=false`（仅测试环境）
- 或配置正确的 SSL 证书

## 详细文档

如果需要更详细的配置信息，请参考：

👉 [PostgreSQL 完整配置指南](./postgresql-setup-guide.md)

## 连接工具

项目提供了以下数据库连接工具：

1. **配置管理**: `src/lib/database-config.ts`
2. **连接工具**: `src/lib/database-connection.ts`
3. **测试 API**: `/api/database/test`
4. **测试页面**: `/database-test`
5. **测试脚本**: `scripts/test-db-connection.js`

## 安全建议

1. **使用强密码**: 至少 16 位，包含大小写字母、数字和特殊字符
2. **启用 SSL**: 生产环境必须启用
3. **限制访问**: 只允许特定 IP 地址访问
4. **定期备份**: 使用 `pg_dump` 定期备份
5. **监控日志**: 定期检查 PostgreSQL 日志
