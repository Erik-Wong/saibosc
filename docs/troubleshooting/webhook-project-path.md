# Webhook 项目路径配置指南

## 🎯 问题描述

错误信息：
```
not a git repository (or any of the parent directories): .git
❌ 部署失败: Command failed: git fetch origin && git reset --hard origin/main
```

**原因：** Webhook 服务使用了错误的项目路径。

## 🔍 检查当前配置

### 1. 查看当前服务使用的项目路径

```bash
tail -20 /tmp/simple-webhook.log
```

查找这行：
```
📂 项目路径: /your/project/path
```

### 2. 验证项目路径

```bash
# 检查项目路径是否存在
ls -la /your/project/path

# 检查是否是 Git 仓库
ls -la /your/project/path/.git

# 获取当前工作目录
pwd
```

## ✅ 正确配置方法

### 方法 1：使用环境变量文件（推荐）

#### 步骤 1：编辑配置文件

```bash
# 编辑配置文件
vim scripts/simple-webhook.env
```

#### 步骤 2：设置正确的项目路径

```bash
# 修改这一行
PROJECT_PATH=/workspace/projects

# 确保路径是绝对路径，并且指向包含 .git 目录的项目根目录
```

#### 步骤 3：重启服务

```bash
# 停止服务
bash scripts/stop-webhook.sh

# 启动服务（会自动加载配置文件）
bash scripts/start-webhook.sh

# 查看日志确认
tail -20 /tmp/simple-webhook.log
```

### 方法 2：使用环境变量

#### 步骤 1：设置环境变量并启动

```bash
# 设置环境变量
export PROJECT_PATH=/workspace/projects

# 启动服务
bash scripts/start-webhook.sh
```

#### 步骤 2：验证配置

```bash
tail -20 /tmp/simple-webhook.log
```

确认项目路径正确。

### 方法 3：直接修改启动脚本（不推荐）

编辑 `scripts/start-webhook.sh`，修改默认值：

```bash
# 找到这一行
PROJECT_PATH="${PROJECT_PATH:-/workspace/projects}"
```

## 🔍 常见项目路径

### 不同环境的典型路径

| 环境 | 项目路径 | 说明 |
|------|----------|------|
| **开发环境** | `/workspace/projects` | 当前沙箱环境 |
| **1Panel** | `/www/wwwroot/saibosc` | 1Panel 默认路径 |
| **Docker** | `/app` | Docker 容器内路径 |
| **自定义** | `/your/custom/path` | 用户自定义路径 |

### 如何找到正确的项目路径

```bash
# 方法 1：使用 pwd 命令
cd /path/to/your/project
pwd

# 方法 2：查找 .git 目录
find / -name ".git" -type d 2>/dev/null

# 方法 3：查找 package.json
find / -name "package.json" 2>/dev/null
```

## 🧪 验证配置

### 1. 检查服务日志

```bash
tail -20 /tmp/simple-webhook.log
```

应该看到：
```
📂 项目路径: /workspace/projects
```

### 2. 检查 Git 仓库

```bash
# 切换到项目路径
cd /workspace/projects

# 检查 Git 状态
git status

# 检查远程仓库
git remote -v
```

应该显示远程仓库配置：
```
origin	https://github.com/username/repo.git (fetch)
origin	https://github.com/username/repo.git (push)
```

### 3. 测试健康检查

```bash
curl http://localhost:8080/health
```

应该返回：
```json
{"status": "ok"}
```

## 🚨 常见错误

### 错误 1：项目路径不存在

**错误信息：**
```
ERROR: 项目路径不存在: /wrong/path
```

**解决方案：**
1. 检查路径是否正确
2. 使用绝对路径
3. 确保目录存在

### 错误 2：不是 Git 仓库

**错误信息：**
```
ERROR: 项目路径不是 Git 仓库: /some/path
```

**解决方案：**
1. 确认目录包含 `.git` 文件夹
2. 运行 `ls -la /path/to/project/.git`
3. 如果不存在，初始化 Git 仓库：
   ```bash
   cd /path/to/project
   git init
   git remote add origin https://github.com/username/repo.git
   ```

### 错误 3：权限不足

**错误信息：**
```
Permission denied
```

**解决方案：**
```bash
# 修改目录权限
chmod -R 755 /path/to/project

# 或修改所有者
chown -R user:group /path/to/project
```

## 📋 配置文件说明

### simple-webhook.env 配置项

```bash
# 项目路径（重要！必须正确设置）
PROJECT_PATH=/workspace/projects

# Webhook 端口
WEBHOOK_PORT=8080

# Webhook Secret
WEBHOOK_SECRET=e8501f33f45bb20d2f8a69ef6de863fd

# 日志文件
LOG_FILE=/tmp/simple-webhook.log

# 允许的分支
ALLOWED_BRANCHES=main,master

# 1Panel 应用名称
PANEL_APP_NAME=saibosc
```

## 🎯 完整配置流程

### 步骤 1：确定项目路径

```bash
# 进入项目目录
cd /workspace/projects

# 获取绝对路径
pwd

# 输出：/workspace/projects
```

### 步骤 2：编辑配置文件

```bash
# 编辑配置文件
vim scripts/simple-webhook.env

# 设置项目路径
PROJECT_PATH=/workspace/projects
```

### 步骤 3：重启服务

```bash
# 停止服务
bash scripts/stop-webhook.sh

# 启动服务
bash scripts/start-webhook.sh
```

### 步骤 4：验证配置

```bash
# 查看日志
tail -20 /tmp/simple-webhook.log

# 确认项目路径正确
```

### 步骤 5：测试自动部署

```bash
# 修改文件
echo "test" >> README.md

# 提交并推送
git add .
git commit -m "test: 测试自动部署"
git push origin main

# 查看日志
tail -f /tmp/simple-webhook.log

# 应该看到部署日志
```

## 📊 配置检查清单

配置完成后，请确保：

- [ ] 项目路径正确（包含 .git 目录）
- [ ] 项目路径存在
- [ ] 有读取权限
- [ ] Git 远程仓库已配置
- [ ] Webhook 服务正常运行
- [ ] 日志中显示正确的项目路径

## 🔧 诊断工具

如果不确定配置是否正确，运行诊断脚本：

```bash
bash scripts/diagnose-webhook.sh
```

诊断脚本会检查：
- ✅ 服务运行状态
- ✅ 项目路径配置
- ✅ Git 仓库状态
- ✅ 远程仓库配置
- ✅ 端口监听状态

## 📚 相关文档

- [Webhook 快速修复指南](./webhook-quick-fix.md)
- [Webhook 访问故障排查](./webhook-access.md)
- [简化版自动化部署指南](../deployment/simple-auto-deploy.md)

## ✅ 示例配置

### 当前环境（沙箱）

```bash
# scripts/simple-webhook.env
PROJECT_PATH=/workspace/projects
WEBHOOK_PORT=8080
WEBHOOK_SECRET=e8501f33f45bb20d2f8a69ef6de863fd
```

### 1Panel 环境

```bash
# scripts/simple-webhook.env
PROJECT_PATH=/www/wwwroot/saibosc
WEBHOOK_PORT=8080
WEBHOOK_SECRET=your-secret-here
```

### Docker 环境

```bash
# scripts/simple-webhook.env
PROJECT_PATH=/app
WEBHOOK_PORT=8080
WEBHOOK_SECRET=your-secret-here
```

## 🎯 快速命令总结

```bash
# 编辑配置文件
vim scripts/simple-webhook.env

# 重启服务
bash scripts/stop-webhook.sh
bash scripts/start-webhook.sh

# 查看日志
tail -20 /tmp/simple-webhook.log

# 诊断服务
bash scripts/diagnose-webhook.sh

# 测试健康检查
curl http://localhost:8080/health
```
