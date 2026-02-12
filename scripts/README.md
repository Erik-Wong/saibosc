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
| `webhook-deploy.sh` | Webhook 部署脚本 | 自动化部署（备用） |
| `webhook-server.js` | Webhook 服务器 | 自动化部署服务器 |
| `setup-webhook.sh` | Webhook 配置向导 | 快速配置 Webhook 服务 |
| `generate-ssh-key.sh` | SSH 密钥生成器 | 生成 GitHub Actions 所需的 SSH 密钥对 |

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

## 自动化部署

项目支持三种自动化部署方案：

### 1. GitHub Actions（推荐）

#### 生成 SSH 密钥对

```bash
# 运行密钥生成脚本
bash scripts/generate-ssh-key.sh

# 脚本会自动：
# 1. 生成 SSH 密钥对
# 2. 显示公钥（用于服务器）
# 3. 显示私钥（用于 GitHub Secrets）
# 4. 可选择将公钥复制到服务器
```

#### 配置 GitHub Secrets

1. 在 GitHub 仓库中配置 Secrets：
   - `SERVER_HOST` - 服务器 IP
   - `SERVER_USER` - SSH 用户名
   - `SERVER_PORT` - SSH 端口
   - `SSH_PRIVATE_KEY` - SSH 私钥（使用上面的私钥内容）
   - `SERVER_URL` - 网站地址

2. 推送代码到 `main` 分支即可自动部署

详细说明：
- [GitHub Actions 快速配置指南](../GITHUB_ACTIONS_QUICK_START.md)
- [GitHub Actions 配置检查清单](../GITHUB_ACTIONS_CHECKLIST.md)

### 2. GitLab CI/CD

配置步骤：

1. 在 GitLab 仓库中配置 CI/CD Variables

2. 推送代码到 `main` 分支即可自动部署

详细说明：[自动化部署配置指南](../AUTO_DEPLOYMENT_GUIDE.md)

### 3. Webhook 自动部署（最简单）

```bash
# 在服务器上运行配置脚本
bash scripts/setup-webhook.sh

# 配置 GitHub/GitLab Webhook
# URL: http://your-server-ip:8080/webhook
# Secret: 脚本输出的 Secret 值
```

配置完成后，每次推送到 `main` 分支都会自动部署。

详细说明：[自动化部署配置指南](../AUTO_DEPLOYMENT_GUIDE.md)

## 注意事项

- 所有脚本都需要在项目根目录执行
- 部署脚本需要 Docker 环境
- 数据库修复脚本不会删除现有数据
