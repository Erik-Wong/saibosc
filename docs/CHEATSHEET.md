# 快速参考卡片

## 部署命令

```bash
# 首次部署
bash scripts/deploy.sh init

# 启动服务
bash scripts/deploy.sh up

# 查看状态
bash scripts/deploy.sh status

# 查看日志
bash scripts/deploy.sh logs

# 重启服务
bash scripts/deploy.sh restart

# 停止服务
bash scripts/deploy.sh down
```

## 修复命令

```bash
# 修复数据库
bash scripts/fix-database.sh

# 修复 partners 表（最常用）
bash scripts/create-partners-table.sh

# 验证配置
bash scripts/verify.sh

# 完全重置（危险）
bash scripts/clean.sh
```

## Docker 命令

```bash
# 查看容器状态
docker compose ps

# 查看日志
docker compose logs -f

# 重启应用
docker compose restart app

# 重启数据库
docker compose restart db

# 进入数据库
docker compose exec db psql -U saibosc_user -d website_sbsc

# 备份数据库
docker compose exec db pg_dump -U saibosc_user website_sbsc > backup.sql

# 恢复数据库
cat backup.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

## 常见问题快速修复

### partners 表不存在

```bash
bash scripts/create-partners-table.sh
```

### 应用无法启动

```bash
# 查看日志
docker compose logs app --tail=50

# 重启应用
docker compose restart app
```

### 数据库连接失败

```bash
# 检查数据库状态
docker compose ps db

# 重启数据库
docker compose restart db

# 运行修复
bash scripts/fix-database.sh
```

### 端口被占用

```bash
# 检查端口占用
sudo ss -tuln | grep -E ':(80|443|5432) '

# 停止 Nginx（如果是它占用的）
sudo systemctl stop nginx
```

## 文件位置

```
项目根目录/
├── scripts/              # 部署脚本
│   ├── deploy.sh
│   ├── create-partners-table.sh
│   ├── fix-database.sh
│   ├── verify.sh
│   └── clean.sh
├── docker/
│   └── postgres/
│       └── init/
│           ├── init.sql
│           └── create-partners-table.sql
└── docs/                 # 文档
    ├── QUICK_START.md
    ├── SCRIPTS_GUIDE.md
    ├── FIX_PARTNERS_TABLE.md
    └── DEPLOYMENT_TROUBLESHOOTING.md
```

## 访问地址

```
主站: http://localhost
管理平台: http://localhost/admin
API 健康检查: http://localhost/api/health
```

## 环境变量

编辑 `.env` 文件：

```bash
nano .env
```

关键配置：
- `DB_PASSWORD`: 数据库密码（必须修改）
- `SITE_URL`: 站点域名（必须修改）
- `PG_HOST`: 数据库主机（默认：db）
- `PG_PORT`: 数据库端口（默认：5432）

## 数据库表

```
consultations         # 咨询记录
website_sections      # 网站板块
theme_settings        # 主题设置
partners              # 合作品牌
```

## 日志位置

```bash
# 应用日志
docker compose logs app

# 数据库日志
docker compose logs db

# Nginx 日志
docker compose logs nginx

# 所有日志
docker compose logs
```

## 快速验证

```bash
# 检查所有容器是否运行
docker compose ps

# 测试数据库连接
docker compose exec db pg_isready -U saibosc_user -d website_sbsc

# 查看数据库表
docker compose exec db psql -U saibosc_user -d website_sbsc -c "\dt"

# 测试 API
curl http://localhost/api/health
```

## 危险操作（慎用）

```bash
# 删除所有数据
docker compose down -v

# 删除所有容器和网络
docker compose down

# 清理所有 Docker 资源
docker system prune -a

# 完全重置
bash scripts/clean.sh
```

## 获取帮助

```bash
# 查看脚本帮助
bash scripts/deploy.sh help

# 验证配置
bash scripts/verify.sh

# 查看文档
cat docs/QUICK_START.md
```

## 速查表索引

| 问题 | 解决方案 |
|------|----------|
| partners 表不存在 | `bash scripts/create-partners-table.sh` |
| 数据库连接失败 | `bash scripts/fix-database.sh` |
| 应用启动失败 | `docker compose logs app` |
| 端口被占用 | 检查并停止占用进程 |
| 需要重启 | `docker compose restart` |
| 需要查看日志 | `docker compose logs -f` |
| 需要备份数据 | `docker compose exec db pg_dump ...` |
| 需要完全重置 | `bash scripts/clean.sh` |

---

**提示**：将此文档保存为书签，遇到问题时快速查阅！
