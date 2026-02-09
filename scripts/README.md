# Scripts 部署脚本

本目录包含 4 个核心的部署和运维脚本，用于简化 Docker 环境下的项目管理和维护。

## 📋 脚本列表

| 脚本 | 功能 | 优先级 |
|------|------|--------|
| `deploy.sh` | 一键部署脚本 | ⭐⭐⭐ |
| `fix-database.sh` | 数据库一键修复 | ⭐⭐⭐ |
| `verify.sh` | 部署前配置验证 | ⭐⭐ |
| `clean.sh` | 完全清理重建 | ⭐ |
| `generate-password.js` | 生成强密码 | 辅助工具 |

## 🚀 快速开始

### 首次部署

```bash
# 1. 验证配置
bash scripts/verify.sh

# 2. 配置环境变量（编辑 .env 文件）
nano .env

# 3. 首次部署
bash scripts/deploy.sh init

# 4. 访问系统
# 主站: http://localhost
# 管理平台: http://localhost/admin (admin/admin123)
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
# 数据库问题（表不存在、连接失败、数据缺失等）
bash scripts/fix-database.sh

# 强制重新初始化数据库（删除所有数据）
bash scripts/fix-database.sh --force

# 完全重置（删除所有容器和数据）
bash scripts/clean.sh
```

## 📖 详细说明

### 1. deploy.sh - 一键部署脚本 ⭐⭐⭐

**功能：** 统一的服务管理脚本

**用法：**

```bash
bash scripts/deploy.sh [命令]
```

**可用命令：**

| 命令 | 说明 |
|------|------|
| `init` | 首次部署，初始化环境（默认） |
| `up` | 启动所有服务 |
| `down` | 停止所有服务 |
| `restart` | 重启所有服务 |
| `logs` | 查看日志（实时） |
| `status` | 查看服务状态 |
| `help` | 显示帮助信息 |

**使用示例：**

```bash
# 首次部署
bash scripts/deploy.sh init

# 启动服务
bash scripts/deploy.sh up

# 查看日志
bash scripts/deploy.sh logs

# 查看状态
bash scripts/deploy.sh status
```

---

### 2. fix-database.sh - 数据库一键修复 ⭐⭐⭐

**功能：** 自动检测并修复数据库问题

**用法：**

```bash
# 智能模式：检查并补充缺失的数据（不会删除现有数据）
bash scripts/fix-database.sh

# 强制模式：删除所有数据并重新初始化（会删除所有数据，谨慎使用）
bash scripts/fix-database.sh --force

# 显示帮助信息
bash scripts/fix-database.sh --help
```

**修复内容：**
- 自动创建缺失的数据库表
- 检查并补充缺失的初始数据
- 修复数据库连接问题
- 重置为默认数据（强制模式）

**修复的表：**
- `consultations` - 咨询记录
- `website_sections` - 网站板块
- `theme_settings` - 主题设置
- `partners` - 合作品牌
- `users` - 用户管理
- `notifications` - 通知系统

---

### 3. verify.sh - 配置验证 ⭐⭐

**功能：** 部署前检查配置是否正确

**用法：**

```bash
bash scripts/verify.sh
```

**检查项目：**
- Docker 环境是否安装
- 核心文件完整性
- 环境变量配置
- 端口占用情况
- 配置文件一致性

---

### 4. clean.sh - 完全清理重建 ⭐

**功能：** 删除所有容器和数据，重新开始

**用法：**

```bash
bash scripts/clean.sh
```

**警告：** 此操作会删除所有数据，请谨慎使用！

---

### 5. generate-password.js - 生成强密码

**功能：** 生成安全的随机密码

**用法：**

```bash
node scripts/generate-password.js
```

## 🔧 常见问题

### Q: 如何查看容器日志？

```bash
# 使用部署脚本
bash scripts/deploy.sh logs

# 或直接使用 Docker
docker compose logs -f
```

### Q: 如何进入数据库？

```bash
docker compose exec db psql -U saibosc_user -d website_sbsc
```

### Q: 如何备份数据库？

```bash
docker compose exec db pg_dump -U saibosc_user website_sbsc > backup.sql
```

### Q: 如何恢复数据库？

```bash
cat backup.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

## 📚 相关文档

- [快速开始指南](../docs/QUICK_START.md)
- [快速参考卡片](../docs/CHEATSHEET.md)
- [项目文档首页](../docs/README.md)

## 💡 提示

- 所有脚本都支持彩色输出和错误处理
- 脚本会自动查找项目根目录，无需在特定目录运行
- 建议定期备份数据库数据
- 使用 `--help` 参数查看详细帮助信息
