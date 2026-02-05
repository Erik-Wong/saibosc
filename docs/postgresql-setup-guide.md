# 服务器 PostgreSQL 配置指南

本指南将帮助您在服务器上配置 PostgreSQL 数据库，并使其能够被 Next.js 应用访问。

## 目录
1. [安装 PostgreSQL](#安装-postgresql)
2. [配置 PostgreSQL](#配置-postgresql)
3. [创建数据库和用户](#创建数据库和用户)
4. [配置网络访问](#配置网络访问)
5. [配置 SSL 连接](#配置-ssl-连接)
6. [环境变量配置](#环境变量配置)
7. [测试连接](#测试连接)
8. [常见问题](#常见问题)

---

## 安装 PostgreSQL

### Ubuntu/Debian

```bash
# 更新包索引
sudo apt update

# 安装 PostgreSQL
sudo apt install postgresql postgresql-contrib

# 检查服务状态
sudo systemctl status postgresql

# 启动服务（如果未启动）
sudo systemctl start postgresql
```

### CentOS/RHEL

```bash
# 安装 PostgreSQL
sudo yum install postgresql-server postgresql-contrib

# 初始化数据库
sudo postgresql-setup initdb

# 启动服务
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### macOS

```bash
# 使用 Homebrew 安装
brew install postgresql@16

# 启动服务
brew services start postgresql@16
```

---

## 配置 PostgreSQL

### 1. 修改 postgresql.conf

编辑 PostgreSQL 配置文件：

```bash
# Ubuntu/Debian
sudo nano /etc/postgresql/16/main/postgresql.conf

# CentOS/RHEL
sudo nano /var/lib/pgsql/data/postgresql.conf
```

修改以下配置：

```ini
# 监听所有地址
listen_addresses = '*'

# 监听端口（默认 5432）
port = 5432

# 最大连接数
max_connections = 100

# 日志配置
logging_collector = on
log_directory = 'pg_log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
```

### 2. 修改 pg_hba.conf（允许远程连接）

编辑访问控制文件：

```bash
# Ubuntu/Debian
sudo nano /etc/postgresql/16/main/pg_hba.conf

# CentOS/RHEL
sudo nano /var/lib/pgsql/data/pg_hba.conf
```

在文件末尾添加：

```ini
# 允许所有 IP 地址的 MD5 密码认证
host    all             all             0.0.0.0/0               md5

# 或只允许特定 IP（更安全）
# host    all             all             192.168.1.0/24         md5
```

### 3. 重启 PostgreSQL 服务

```bash
# Ubuntu/Debian
sudo systemctl restart postgresql

# CentOS/RHEL
sudo systemctl restart postgresql
```

---

## 创建数据库和用户

### 1. 切换到 postgres 用户

```bash
sudo -i -u postgres
```

### 2. 进入 PostgreSQL 命令行

```bash
psql
```

### 3. 创建数据库

```sql
-- 创建数据库
CREATE DATABASE saibosc;

-- 验证数据库创建
\l
```

### 4. 创建用户

```sql
-- 创建用户
CREATE USER saibosc_user WITH PASSWORD 'your_secure_password';

-- 授予所有权限
GRANT ALL PRIVILEGES ON DATABASE saibosc TO saibosc_user;

-- 退出
\q
```

### 5. 连接到数据库并创建扩展

```bash
psql -d saibosc
```

```sql
-- 创建 UUID 扩展（如果需要）
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 创建 gen_random_uuid 函数（PostgreSQL 13+ 自动可用）
-- 如果是旧版本，使用 uuid_generate_v4()

-- 退出
\q
```

---

## 配置网络访问

### 1. 开放防火墙端口

#### Ubuntu (UFW)

```bash
sudo ufw allow 5432/tcp
sudo ufw reload
```

#### CentOS (firewalld)

```bash
sudo firewall-cmd --permanent --add-port=5432/tcp
sudo firewall-cmd --reload
```

#### 云服务器（阿里云/腾讯云/华为云）

在云服务商控制台的安全组中添加入站规则：
- 协议：TCP
- 端口：5432
- 来源：应用服务器的 IP 地址（或 0.0.0.0/0）

### 2. 配置 SELinux（CentOS/RHEL）

```bash
# 允许 PostgreSQL 网络连接
sudo setsebool -P postgresql_can_network_connect_db 1

# 或临时禁用 SELinux（不推荐）
sudo setenforce 0
```

---

## 配置 SSL 连接（推荐）

### 1. 生成 SSL 证书

```bash
# 切换到 postgres 用户
sudo -i -u postgres

# 创建证书目录
mkdir -p /var/lib/postgresql/16/main/ssl
cd /var/lib/postgresql/16/main/ssl

# 生成私钥
openssl genrsa -out server.key 2048
chmod 600 server.key

# 生成证书签名请求
openssl req -new -key server.key -out server.csr -subj "/C=CN/ST=State/L=City/O=Organization/CN=server.domain.com"

# 生成自签名证书
openssl x509 -req -days 365 -in server.csr -signkey server.key -out server.crt
chmod 644 server.crt

# 退出 postgres 用户
exit
```

### 2. 修改 postgresql.conf

```ini
ssl = on
ssl_cert_file = 'ssl/server.crt'
ssl_key_file = 'ssl/server.key'
ssl_protocols = 'TLSv1.2,TLSv1.3'
```

### 3. 修改 pg_hba.conf

```ini
# 强制使用 SSL
hostssl  all             all             0.0.0.0/0               md5
```

### 4. 重启服务

```bash
sudo systemctl restart postgresql
```

---

## 环境变量配置

### 1. 在 Next.js 项目中配置

编辑 `.env.local` 文件：

```bash
# 数据库主机地址（服务器公网 IP 或域名）
PG_HOST=your-server-ip

# 数据库端口（默认 5432）
PG_PORT=5432

# 数据库名称
PG_DATABASE=saibosc

# 数据库用户名
PG_USER=saibosc_user

# 数据库密码
PG_PASSWORD=your_secure_password

# 启用 SSL（如果配置了 SSL）
PG_SSL=true

# 连接池最大连接数
PG_MAX_CONNECTIONS=10

# 连接空闲超时时间（毫秒）
PG_IDLE_TIMEOUT=10000
```

### 2. 或使用 DATABASE_ 前缀

```bash
DATABASE_HOST=your-server-ip
DATABASE_PORT=5432
DATABASE_NAME=saibosc
DATABASE_USER=saibosc_user
DATABASE_PASSWORD=your_secure_password
DATABASE_SSL=true
```

---

## 测试连接

### 1. 使用 PostgreSQL 命令行测试

```bash
psql -h your-server-ip -U saibosc_user -d saibosc
```

### 2. 使用 Node.js 测试

```bash
# 在项目根目录运行
npm run test-db-connection
```

### 3. 使用 API 测试

启动应用后，访问：
```
http://localhost:5000/api/database/test
```

---

## 常见问题

### 1. 连接超时

**问题**: `Connection timeout`

**解决方案**:
- 检查防火墙规则
- 确认 PostgreSQL 服务正在运行
- 检查云服务商安全组配置
- 验证服务器 IP 地址和端口

### 2. 认证失败

**问题**: `password authentication failed`

**解决方案**:
- 确认用户名和密码正确
- 检查 `pg_hba.conf` 配置
- 重置用户密码

```sql
ALTER USER saibosc_user WITH PASSWORD 'new_password';
```

### 3. SSL 错误

**问题**: `SSL error: certificate verify failed`

**解决方案**:
- 禁用 SSL（仅测试环境）: `PG_SSL=false`
- 或配置正确的 SSL 证书
- 使用自签名证书时，添加 `sslmode=no-verify`

### 4. 权限不足

**问题**: `permission denied for table`

**解决方案**:
- 授予用户所有权限

```sql
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO saibosc_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO saibosc_user;
```

### 5. 连接池耗尽

**问题**: `sorry, too many clients already`

**解决方案**:
- 增加 `max_connections` 配置
- 优化应用连接池大小
- 使用连接池工具（如 PgBouncer）

---

## 安全建议

1. **使用强密码**: 至少 16 位，包含大小写字母、数字和特殊字符
2. **启用 SSL**: 生产环境必须启用 SSL 加密
3. **限制访问**: 只允许特定 IP 地址访问
4. **定期备份**: 使用 `pg_dump` 定期备份数据库
5. **更新软件**: 保持 PostgreSQL 和系统补丁最新
6. **监控日志**: 定期检查 PostgreSQL 日志

---

## 备份和恢复

### 备份数据库

```bash
pg_dump -h your-server-ip -U saibosc_user saibosc > backup.sql
```

### 恢复数据库

```bash
psql -h your-server-ip -U saibosc_user saibosc < backup.sql
```

---

## 性能优化

### 1. 调整 PostgreSQL 配置

```ini
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 2621kB
min_wal_size = 1GB
max_wal_size = 4GB
```

### 2. 创建索引

```sql
-- 为常用查询字段创建索引
CREATE INDEX idx_website_sections_section_name ON website_sections(section_name);
CREATE INDEX idx_website_sections_updated_at ON website_sections(updated_at);
```

---

## 参考资源

- [PostgreSQL 官方文档](https://www.postgresql.org/docs/)
- [PostgreSQL 16 版本说明](https://www.postgresql.org/docs/16/release-16.html)
- [Drizzle ORM 文档](https://orm.drizzle.team/)
