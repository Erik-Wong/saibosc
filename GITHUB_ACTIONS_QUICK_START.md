# GitHub Actions 自动化部署 - 快速配置指南

本指南帮助您在 10 分钟内完成 GitHub Actions 自动化部署配置。

---

## 📋 前置条件检查

在开始之前，请确保：

- ✅ 您的项目代码已经推送到 GitHub 仓库
- ✅ 您有服务器的 SSH 访问权限
- ✅ 服务器上已经部署好项目（至少能手动运行）
- ✅ 您有 GitHub 仓库的管理员权限

---

## 🔧 配置步骤

### 步骤 1: 生成 SSH 密钥对（如果还没有）

在您的**本地电脑**上运行：

```bash
# 生成 SSH 密钥对
ssh-keygen -t rsa -b 4096 -C "github-actions" -f ~/.ssh/github_actions

# 输出公钥内容（用于服务器）
cat ~/.ssh/github_actions.pub

# 输出私钥内容（用于 GitHub Secrets）
cat ~/.ssh/github_actions
```

**保存这两个内容，后面会用到。**

### 步骤 2: 复制公钥到服务器

在您的**本地电脑**上运行：

```bash
# 方法一：使用 ssh-copy-id（推荐）
ssh-copy-id -i ~/.ssh/github_actions.pub root@your-server-ip

# 方法二：手动复制
cat ~/.ssh/github_actions.pub | ssh root@your-server-ip "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"

# 方法三：手动登录服务器添加
ssh root@your-server-ip
# 然后手动将公钥内容添加到 ~/.ssh/authorized_keys
```

**验证 SSH 连接：**

```bash
# 测试 SSH 连接
ssh -i ~/.ssh/github_actions root@your-server-ip

# 如果能成功登录，说明配置正确
```

### 步骤 3: 配置 GitHub Secrets

1. 打开您的 GitHub 仓库
2. 点击 **Settings** → **Secrets and variables** → **Actions**
3. 点击 **New repository secret** 按钮
4. 添加以下 Secrets：

| Name | Value | 说明 |
|------|-------|------|
| `SERVER_HOST` | `192.168.1.100` | 您的服务器 IP 地址或域名 |
| `SERVER_USER` | `root` | SSH 用户名（通常是 root） |
| `SERVER_PORT` | `22` | SSH 端口（默认 22） |
| `SSH_PRIVATE_KEY` | `-----BEGIN RSA PRIVATE KEY-----...` | 步骤 1 生成的私钥内容 |
| `SERVER_URL` | `https://your-domain.com` | 您的网站地址（用于健康检查） |

**重要提示：**

- `SSH_PRIVATE_KEY` 的值应该包括完整的私钥内容，从 `-----BEGIN RSA PRIVATE KEY-----` 开始，到 `-----END RSA PRIVATE KEY-----` 结束
- 每添加一个 Secret 后，点击 "Add secret" 保存

### 步骤 4: 验证工作流文件

确保您的仓库中存在以下文件：

```
.github/
└── workflows/
    └── deploy.yml
```

如果文件不存在，请检查是否已经提交到仓库。如果还没有，请将项目提交到 GitHub：

```bash
# 在项目根目录
git add .github/workflows/deploy.yml
git commit -m "feat: 添加 GitHub Actions 自动化部署配置"
git push origin main
```

### 步骤 5: 测试部署

#### 方法一：推送代码触发部署

```bash
# 修改一个文件（例如 README）
echo "test" >> README.md

# 提交并推送
git add README.md
git commit -m "test: 测试自动部署"
git push origin main
```

#### 方法二：手动触发部署

1. 打开 GitHub 仓库
2. 点击 **Actions** 标签
3. 选择 "Deploy to Server" 工作流
4. 点击 "Run workflow" 按钮
5. 选择分支（main 或 master）
6. 点击绿色的 "Run workflow" 按钮

### 步骤 6: 查看部署状态

1. 打开 GitHub 仓库
2. 点击 **Actions** 标签
3. 您会看到正在运行的工作流
4. 点击工作流可以查看详细日志

**成功的日志示例：**

```
Run appleboy/ssh-action@v1.0.0
  with:
    host: ***
    username: ***
    key: ***
    port: ***
  ✅ 部署完成！
  Run curl -f
  curl: (6) Could not resolve host: ***
  Error: Process completed with exit code 6.
```

---

## ✅ 验证部署

部署完成后，验证以下内容：

### 1. 检查服务器上的服务状态

SSH 登录服务器，运行：

```bash
# 查看容器状态
docker compose ps

# 应该看到所有服务都是 Up 状态
```

### 2. 访问网站

在浏览器中打开您的网站：

```
https://your-domain.com
```

### 3. 访问管理后台

```
https://your-domain.com/admin
```

登录：
- 用户名: `admin`
- 密码: `admin123`

---

## 🚨 常见问题排查

### 问题 1: 工作流失败，提示 "Permission denied (publickey)"

**原因：** SSH 私钥不正确或公钥未正确添加到服务器

**解决方案：**

1. 检查 GitHub Secrets 中的 `SSH_PRIVATE_KEY` 是否完整
2. 确认公钥已添加到服务器的 `~/.ssh/authorized_keys` 文件
3. 确认 `~/.ssh/authorized_keys` 文件权限是 600

```bash
# 在服务器上检查
ls -la ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

### 问题 2: 工作流失败，提示 "Connection refused"

**原因：** 无法连接到服务器

**解决方案：**

1. 检查服务器 IP 是否正确
2. 检查 SSH 端口是否正确（默认 22）
3. 检查防火墙是否允许 SSH 连接

```bash
# 在服务器上检查防火墙
ufw status
# 如果需要，允许 SSH
ufw allow 22
```

### 问题 3: 部署成功但网站无法访问

**原因：** Docker 容器启动失败

**解决方案：**

1. SSH 登录服务器
2. 查看容器日志

```bash
# 查看所有容器状态
docker compose ps

# 查看应用日志
docker compose logs -f app

# 重启服务
docker compose restart
```

### 问题 4: 健康检查失败

**原因：** `SERVER_URL` 配置错误或网站启动太慢

**解决方案：**

1. 检查 `SERVER_URL` 是否正确
2. 如果网站启动需要较长时间，可以调整等待时间

编辑 `.github/workflows/deploy.yml`，修改健康检查部分：

```yaml
- name: Health check
  run: |
    sleep 20  # 增加等待时间到 20 秒
    curl -f ${{ secrets.SERVER_URL }} || exit 1
```

### 问题 5: 构建失败

**原因：** 依赖安装失败或构建错误

**解决方案：**

1. 查看详细的构建日志
2. 检查 `pnpm-lock.yaml` 是否正确提交
3. 尝试在本地构建，确保没有问题

```bash
# 本地构建测试
pnpm install
pnpm run build
```

---

## 📊 工作流配置说明

### 触发条件

工作流在以下情况下触发：

1. **自动触发**：推送到 `main` 或 `master` 分支
2. **手动触发**：在 GitHub Actions 界面手动运行

### 工作流步骤

1. **Checkout code** - 检出代码
2. **Setup Node.js** - 安装 Node.js 24
3. **Install pnpm** - 安装 pnpm 包管理器
4. **Cache dependencies** - 缓存依赖（加速构建）
5. **Install dependencies** - 安装项目依赖
6. **Build project** - 构建项目
7. **Build Docker image** - 构建 Docker 镜像
8. **Save Docker image** - 保存 Docker 镜像
9. **Deploy to server** - 部署到服务器
10. **Health check** - 健康检查

---

## 🎯 进阶配置

### 1. 只部署特定文件

如果您只想在特定文件变化时才部署，可以修改触发条件：

```yaml
on:
  push:
    branches:
      - main
    paths:
      - 'src/**'
      - 'public/**'
      - 'package.json'
      - 'pnpm-lock.yaml'
```

### 2. 添加部署通知

在工作流中添加通知步骤：

```yaml
- name: Send notification
  if: always()
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    text: '部署${{ job.status }}'
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

### 3. 多环境部署

为不同环境创建不同的工作流：

```
.github/
└── workflows/
    ├── deploy-dev.yml     # 开发环境
    ├── deploy-staging.yml # 测试环境
    └── deploy-prod.yml    # 生产环境
```

### 4. 回滚机制

添加部署失败时的回滚步骤：

```yaml
- name: Rollback on failure
  if: failure()
  uses: appleboy/ssh-action@v1.0.0
  with:
    host: ${{ secrets.SERVER_HOST }}
    username: ${{ secrets.SERVER_USER }}
    key: ${{ secrets.SSH_PRIVATE_KEY }}
    port: ${{ secrets.SERVER_PORT }}
    script: |
      cd /root/saibosc
      docker compose down
      git checkout HEAD~1
      docker compose up -d
```

---

## 🔐 安全建议

1. **使用强密码**：确保 SSH 私钥安全
2. **限制访问**：只允许特定的 GitHub 用户触发部署
3. **定期更新**：定期更新依赖和 Docker 镜像
4. **监控日志**：定期查看 Actions 日志，及时发现异常
5. **备份策略**：定期备份数据库和配置文件

---

## 📝 配置检查清单

部署前，请确认以下内容：

- [ ] GitHub 仓库已创建并配置
- [ ] SSH 密钥对已生成
- [ ] 公钥已添加到服务器
- [ ] SSH 连接测试成功
- [ ] GitHub Secrets 已配置
  - [ ] `SERVER_HOST`
  - [ ] `SERVER_USER`
  - [ ] `SERVER_PORT`
  - [ ] `SSH_PRIVATE_KEY`
  - [ ] `SERVER_URL`
- [ ] 工作流文件已提交到仓库
- [ ] 本地构建测试成功
- [ ] 服务器上项目已手动部署成功
- [ ] 服务器防火墙配置正确
- [ ] Docker 和 Docker Compose 已安装

---

## 🚀 开始部署

现在您可以开始部署了！

1. 提交代码到 GitHub
2. 查看 Actions 标签页，观察部署进度
3. 部署完成后，访问网站验证

如果遇到问题，请参考上面的"常见问题排查"部分。

---

## 📞 获取帮助

如果遇到问题：

1. 查看详细的 Actions 日志
2. 参考 [GitHub Actions 文档](https://docs.github.com/en/actions)
3. 查看 [自动化部署配置指南](./AUTO_DEPLOYMENT_GUIDE.md)
4. 检查服务器日志：`docker compose logs -f`

祝您部署顺利！🎉
