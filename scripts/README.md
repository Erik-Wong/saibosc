# Scripts 工具集

项目提供以下实用脚本，用于开发和部署。

## 可用脚本

| 脚本 | 用途 | 使用场景 |
|------|------|----------|
| `dev.sh` | 启动开发服务器 | 本地开发 |
| `prepare.sh` | 准备开发环境 | 安装依赖 |
| `clean.sh` | 清理项目 | 删除临时文件、缓存 |
| `deploy.sh` | 部署项目 | 生产部署 |
| `fix-database.sh` | 修复数据库 | 创建缺失的表、添加示例数据 |
| `verify.sh` | 验证配置 | 检查环境配置 |
| `setup-git-remote.sh` | 配置 Git 远程仓库 | Git 推送失败 |
| `start-webhook.sh` | 启动 Webhook 服务 | 手动启动 Webhook |
| `stop-webhook.sh` | 停止 Webhook 服务 | 停止 Webhook 服务 |
| `diagnose-webhook.sh` | Webhook 服务诊断 | 排查 Webhook 问题 |
| `simple-webhook.py` | 简化版 Webhook 服务器（Python 版本） | 自动化部署（推荐） |
| `simple-webhook.js` | 简化版 Webhook 服务器（Node.js 版本） | 自动化部署 |
| `simple-webhook-setup.sh` | 简化版 Webhook 配置向导 | 快速配置 Webhook 服务 |

## 使用方法

### 启动开发服务器

```bash
# 方法一：使用 coze cli（推荐）
coze dev

# 方法二：直接运行脚本
bash scripts/dev.sh
```

### 修复数据库

```bash
bash scripts/fix-database.sh
```

该脚本会：
- 自动检查所有必需的表
- 自动创建缺失的表
- 自动添加示例数据
- 重启应用服务

### 清理项目

```bash
bash scripts/clean.sh
```

清理内容包括：
- TypeScript 编译缓存
- Next.js 构建缓存
- 临时文件

### 部署项目

```bash
# 初始化部署
bash scripts/deploy.sh init

# 更新部署
bash scripts/deploy.sh update
```

### 验证配置

```bash
bash scripts/verify.sh
```

检查项目配置是否正确。

---

## 简化版自动化部署（推荐用于 1Panel）

如果您使用 **1Panel** 部署项目，推荐使用简化版自动化部署方案。

### 快速配置

```bash
# 1. 上传脚本到服务器
# Python 版本（推荐，轻量级）
scp scripts/simple-webhook.py root@your-server-ip:/www/wwwroot/saibosc/scripts/

# 或 Node.js 版本
scp scripts/simple-webhook.js root@your-server-ip:/www/wwwroot/saibosc/scripts/

# 配置脚本（必须）
scp scripts/simple-webhook-setup.sh root@your-server-ip:/www/wwwroot/saibosc/scripts/

# 2. SSH 登录服务器并运行配置脚本
ssh root@your-server-ip
cd /www/wwwroot/saibosc
bash scripts/simple-webhook-setup.sh

# 3. 配置 GitHub Webhook
# 按照脚本输出的说明配置
```

### 版本选择

脚本会自动检测可用的运行时：
- ✅ 如果只有 Python3 → 自动使用 Python 版本
- ✅ 如果只有 Node.js → 自动使用 Node.js 版本
- ✅ 如果两者都有 → 提示你选择

**手动指定版本：**

```bash
# 强制使用 Python 版本
export USE_PYTHON=true
bash scripts/simple-webhook-setup.sh

# 强制使用 Node.js 版本
export USE_PYTHON=false
bash scripts/simple-webhook-setup.sh
```

### 特点

- ✅ 极简配置：只需 5 分钟
- ✅ 无需构建：利用 1Panel 的构建能力
- ✅ 自动部署：推送代码后自动拉取并重启
- ✅ 支持多种重启方式：1Panel、Docker Compose、PM2
- ✅ 双版本支持：Python 和 Node.js 两种版本可选
- ✅ 自动检测：自动选择可用的运行时

详细说明：[简化版自动化部署指南](../docs/deployment/simple-auto-deploy.md)

---

## Git 远程仓库配置

如果遇到 Git 推送失败错误（如 `'origin' does not appear to be a git repository`），使用此脚本配置远程仓库。

### 快速配置

```bash
bash scripts/setup-git-remote.sh
```

脚本会引导您：
1. ✅ 检查是否是 Git 仓库
2. ✅ 检查是否已配置远程仓库
3. ✅ 输入 GitHub 仓库地址
4. ✅ 自动添加远程仓库
5. ✅ 测试连接
6. ✅ 显示下一步操作

### 特点

- ✅ 交互式向导，简单易用
- ✅ 自动检测现有配置
- ✅ 支持 HTTPS 和 SSH 两种格式
- ✅ 自动测试连接
- ✅ 显示清晰的配置结果

详细说明：[Git 远程仓库配置指南](../docs/guides/git-remote-setup.md)

---

## Webhook 服务管理

### 诊断服务

```bash
bash scripts/diagnose-webhook.sh
```

自动检查：
- ✅ 服务运行状态
- ✅ 端口监听状态
- ✅ 防火墙配置
- ✅ 健康检查
- ✅ 公网 IP 检测
- ✅ 显示 GitHub Webhook 配置信息

### 启动服务

```bash
bash scripts/start-webhook.sh
```

手动启动 Webhook 服务（适用于非 systemd 环境）。

### 停止服务

```bash
bash scripts/stop-webhook.sh
```

停止 Webhook 服务。

### 特点

- ✅ 自动检查服务状态
- ✅ 防止重复启动
- ✅ 完整的诊断信息
- ✅ 支持环境变量配置

详细说明：
- [Webhook 快速修复指南](../docs/troubleshooting/webhook-quick-fix.md)
- [Webhook 访问故障排查](../docs/troubleshooting/webhook-access.md)

## 注意事项

- 所有脚本都需要在项目根目录执行
- 部署脚本需要 Docker 环境
- 数据库修复脚本不会删除现有数据
