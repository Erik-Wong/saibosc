# 快速参考卡片

## 一键修复

```bash
# 修复所有数据库问题
bash scripts/fix-database.sh
```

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
# 修复数据库（推荐）
bash scripts/fix-database.sh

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

## 文件位置

```
scripts/
├── deploy.sh                    # 部署脚本
├── fix-database.sh              # 数据库修复
├── create-partners-table.sh     # 创建 partners 表（备用）
├── verify.sh                    # 配置验证
└── clean.sh                     # 清理重建

docker/postgres/init/
├── init.sql                     # 数据库初始化
└── create-partners-table.sql    # partners 表脚本（备用）
```

## 访问地址

```
主站: http://localhost
管理平台: http://localhost/admin
```

## 环境变量

编辑 `.env` 文件：

```bash
DB_PASSWORD=your_secure_password
SITE_URL=https://your-domain.com
```

## 数据库表

```
consultations         # 咨询记录
website_sections      # 网站板块
theme_settings        # 主题设置
partners              # 合作品牌
```

## 常见问题快速修复

| 问题 | 解决方案 |
|------|----------|
| 数据库问题（表不存在、连接失败等） | `bash scripts/fix-database.sh` |
| 应用无法启动 | `docker compose logs app` |
| 端口被占用 | 检查并停止占用进程 |
| 需要重启 | `docker compose restart` |
| 需要查看日志 | `docker compose logs -f` |

## 危险操作

```bash
# 删除所有数据
docker compose down -v

# 清理所有 Docker 资源
docker system prune -a

# 完全重置
bash scripts/clean.sh
```

---

**提示**：遇到任何数据库问题，先运行 `bash scripts/fix-database.sh`
