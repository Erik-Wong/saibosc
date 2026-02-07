# Scripts 部署脚本

本目录包含 5 个精简的部署和运维脚本。

## 脚本列表

| 脚本 | 功能 | 使用方法 |
|------|------|----------|
| `deploy.sh` | 一键部署脚本 | `bash scripts/deploy.sh [命令]` |
| `verify.sh` | 部署前配置验证 | `bash scripts/verify.sh` |
| `fix-database.sh` | 数据库一键修复 | `bash scripts/fix-database.sh` |
| `create-partners-table.sh` | 创建 partners 表 | `bash scripts/create-partners-table.sh` |
| `clean.sh` | 清理重建 | `bash scripts/clean.sh` |

## 快速开始

### 首次部署

```bash
# 1. 验证配置
bash scripts/verify.sh

# 2. 配置环境变量（编辑 .env 文件）
nano .env

# 3. 首次部署
bash scripts/deploy.sh init
```

### 日常运维

```bash
# 查看状态
bash scripts/deploy.sh status

# 查看日志
bash scripts/deploy.sh logs

# 重启服务
bash scripts/deploy.sh restart

# 停止服务
bash scripts/deploy.sh down
```

### 故障处理

```bash
# 数据库问题
bash scripts/fix-database.sh

# 创建 partners 表（如果表不存在）
bash scripts/create-partners-table.sh

# 完全重置（会删除所有数据）
bash scripts/clean.sh
```

## 详细文档

查看完整使用指南：[../docs/SCRIPTS_GUIDE.md](../docs/SCRIPTS_GUIDE.md)

查看快速开始指南：[../docs/QUICK_START.md](../docs/QUICK_START.md)

查看快速参考卡片：[../docs/CHEATSHEET.md](../docs/CHEATSHEET.md)

查看部署与故障排除：[../docs/DEPLOYMENT_TROUBLESHOOTING.md](../docs/DEPLOYMENT_TROUBLESHOOTING.md)
