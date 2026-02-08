# 快速开始指南

## 首次部署（5分钟）

### 1. 验证配置

```bash
bash scripts/verify.sh
```

确保所有检查项都通过。

### 2. 配置环境变量

```bash
nano .env
```

修改以下配置：
- `DB_PASSWORD` - 修改为强密码
- `SITE_URL` - 修改为实际域名

### 3. 部署

```bash
bash scripts/deploy.sh init
```

### 4. 访问

- 主站: http://localhost
- 管理平台: http://localhost/admin

### 5. 检查初始数据

部署完成后，系统会自动创建以下初始数据，可在管理平台中查看和编辑：

**网站板块数据：**
- 主横幅（Hero）
- 核心优势（4项）
- 核心功能（4项）
- 使用流程（4步）
- 订阅方案（3个套餐）

**主题设置数据：**
- 主题模式、配色方案
- 站点名称和描述
- 联系邮箱和电话

**合作品牌数据：**
- 6个示例品牌（可上传Logo替换）

**如需重新初始化数据：**

```bash
bash scripts/fix-database.sh
```

## 日常运维

### 快速诊断

```bash
# 运行快速诊断，检查项目状态
bash scripts/diagnose.sh
```

### 查看状态

```bash
bash scripts/deploy.sh status
```

### 查看日志

```bash
bash scripts/deploy.sh logs
```

### 重启服务

```bash
bash scripts/deploy.sh restart
```

### 停止服务

```bash
bash scripts/deploy.sh down
```

## 故障修复

### 502 错误（Nginx 无法连接到应用）

**问题：** 访问网站时出现 502 Bad Gateway 错误

**原因：** Nginx 配置中启用了 HTTPS，但没有 SSL 证书文件

**解决方案：**

```bash
# 方法 1：使用快捷脚本切换到 HTTP 模式（推荐）
bash scripts/switch-nginx-mode.sh http

# 方法 2：重启 Nginx 服务
docker compose restart nginx
```

**说明：** 默认配置已切换为 HTTP 模式，可以直接通过 http://localhost 访问。如果需要 HTTPS，请先配置 SSL 证书，然后运行：

```bash
bash scripts/switch-nginx-mode.sh https
```

### 数据库问题（最常见）

**遇到以下错误时：**
- `error: relation "partners" does not exist`
- `Error: connect ECONNREFUSED`
- 表不存在、数据缺失
- 后台管理模块显示空数据

**只需运行一个命令：**

```bash
bash scripts/fix-database.sh
```

这个脚本会：
- ✅ 自动检查所有必需的表
- ✅ 自动检查每个表的数据是否完整
- ✅ 自动创建缺失的表
- ✅ 自动补充缺失的数据（不会重复插入已存在的数据）
- ✅ 重启应用服务

**强制重新初始化所有数据（会删除所有现有数据）：**

```bash
bash scripts/fix-database.sh --force
```

### 其他问题

**查看日志：**

```bash
docker compose logs app
docker compose logs db
```

**重启服务：**

```bash
docker compose restart app
```

**完全重置（会删除所有数据）：**

```bash
bash scripts/clean.sh
```

## 常用命令

### 数据库操作

```bash
# 进入数据库
docker compose exec db psql -U saibosc_user -d website_sbsc

# 查看表列表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"

# 备份数据库
docker compose exec db pg_dump -U saibosc_user website_sbsc > backup.sql

# 恢复数据库
cat backup.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

### Docker 操作

```bash
# 查看容器状态
docker compose ps

# 查看所有日志
docker compose logs -f

# 重启单个服务
docker compose restart app
docker compose restart db

# 停止所有服务
docker compose down

# 启动所有服务
docker compose up -d
```

## 端口说明

| 端口 | 服务 | 说明 |
|------|------|------|
| 80 | Nginx | HTTP 端口 |
| 443 | Nginx | HTTPS 端口 |
| 5000 | App | Next.js 应用端口（内部） |
| 5432 | PostgreSQL | 数据库端口 |

## 常见问题

### Q: 端口被占用怎么办？

检查端口占用：

```bash
sudo ss -tuln | grep -E ':(80|443|5432) '
```

停止占用端口的服务或修改 docker-compose.yml 中的端口映射。

### Q: 容器无法启动怎么办？

查看容器日志：

```bash
docker compose logs app
docker compose logs db
```

### Q: 修改配置后不生效？

重启服务：

```bash
docker compose restart
```

## 下一步

- 查看 [脚本使用指南](./SCRIPTS_GUIDE.md) 了解所有脚本功能
- 查看 [快速参考卡片](./CHEATSHEET.md) 快速查找命令
