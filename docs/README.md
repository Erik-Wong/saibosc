# 赛博生成 - 项目文档

欢迎来到赛博生成项目的文档中心。这里包含了项目部署、使用和故障排除的所有文档。

## 快速开始

如果你是第一次使用，请按照以下顺序阅读：

1. **[快速开始指南](./QUICK_START.md)** - 10分钟快速部署项目
2. **[脚本使用指南](./SCRIPTS_GUIDE.md)** - 了解所有部署脚本的使用方法

## 核心文档

### 部署相关

- **[快速开始指南](./QUICK_START.md)** ⭐
  - 首次部署步骤
  - 日常运维命令
  - 常用 Docker 命令
  - 备份与恢复
  - 常见问题

- **[脚本使用指南](./SCRIPTS_GUIDE.md)** ⭐
  - deploy.sh - 一键部署脚本
  - verify.sh - 配置验证脚本
  - fix-database.sh - 数据库修复脚本
  - create-partners-table.sh - 创建 partners 表
  - clean.sh - 清理重建脚本

- **[部署与故障排除](./DEPLOYMENT_TROUBLESHOOTING.md)**
  - 首次部署完整流程
  - 常见问题解决方案
  - 数据库问题
  - 网络问题
  - 性能问题
  - 完全重置指南

### 故障排除

- **[修复 partners 表](./FIX_PARTNERS_TABLE.md)** ⭐
  - 问题原因分析
  - 5种修复方案
  - 验证方法
  - 常见问题解答

- **[快速修复 partners 表](./QUICK_FIX_PARTNERS.md)** ⭐
  - 30秒快速修复
  - 备用方案
  - 验证步骤

### 技术文档

- **[数据库配置说明](./DATABASE_SETUP.md)**
  - 数据库表结构
  - 初始化脚本说明
  - 迁移指南

- **[Docker 部署指南](./DEPLOYMENT.md)**
  - Docker 环境配置
  - 容器管理
  - 网络配置

## 文档导航

### 按使用场景

#### 我是运维人员 🛠️

1. 阅读 [快速开始指南](./QUICK_START.md)
2. 了解 [脚本使用指南](./SCRIPTS_GUIDE.md)
3. 遇到问题时查看 [部署与故障排除](./DEPLOYMENT_TROUBLESHOOTING.md)

#### 我是开发人员 💻

1. 阅读 [数据库配置说明](./DATABASE_SETUP.md)
2. 查看 [Docker 部署指南](./DEPLOYMENT.md)
3. 了解脚本源码

#### 遇到错误了 🐛

1. 先看 [快速修复指南](./QUICK_FIX_PARTNERS.md)
2. 深入阅读 [修复 partners 表](./FIX_PARTNERS_TABLE.md)
3. 查看 [部署与故障排除](./DEPLOYMENT_TROUBLESHOOTING.md)

### 按问题类型

#### 部署问题
- [快速开始指南](./QUICK_START.md)
- [部署与故障排除](./DEPLOYMENT_TROUBLESHOOTING.md)
- [Docker 部署指南](./DEPLOYMENT.md)

#### 数据库问题
- [修复 partners 表](./FIX_PARTNERS_TABLE.md)
- [快速修复 partners 表](./QUICK_FIX_PARTNERS.md)
- [数据库配置说明](./DATABASE_SETUP.md)

#### 脚本问题
- [脚本使用指南](./SCRIPTS_GUIDE.md)
- [快速开始指南](./QUICK_START.md)

## 常用命令速查

### 部署脚本

```bash
# 首次部署
bash scripts/deploy.sh init

# 查看状态
bash scripts/deploy.sh status

# 查看日志
bash scripts/deploy.sh logs

# 重启服务
bash scripts/deploy.sh restart

# 停止服务
bash scripts/deploy.sh down
```

### 修复脚本

```bash
# 修复数据库
bash scripts/fix-database.sh

# 创建 partners 表
bash scripts/create-partners-table.sh

# 验证配置
bash scripts/verify.sh
```

### Docker 命令

```bash
# 查看容器状态
docker compose ps

# 查看日志
docker compose logs -f

# 重启容器
docker compose restart app

# 进入容器
docker compose exec app sh

# 查看数据库
docker compose exec db psql -U saibosc_user -d website_sbsc
```

## 获取帮助

### 文档内搜索

使用以下关键词搜索相关内容：
- "部署" - 部署相关问题
- "数据库" - 数据库相关问题
- "修复" - 修复相关问题
- "错误" - 错误处理
- "脚本" - 脚本使用方法

### 日志分析

遇到问题时，请收集以下信息：

```bash
# 收集所有日志
docker compose logs > all-logs.txt

# 查看容器状态
docker compose ps > container-status.txt

# 检查系统资源
docker system df > system-info.txt
```

## 更新日志

### 最新更新

- ✅ 添加 `create-partners-table.sh` 脚本
- ✅ 更新数据库初始化脚本
- ✅ 添加管理后台修复按钮
- ✅ 完善文档体系

## 贡献文档

如果你发现文档有错误或需要补充，请：

1. 查看相关文档
2. 记录问题和解决方案
3. 更新文档

---

## 文档维护

文档最后更新：2026-02-07

维护者：赛博生成团队

---

**提示**：建议将本文档加入书签，方便快速查找所需的文档。
