# 自动化部署配置指南

本指南提供了多种自动化部署方案，您可以根据实际需求选择最适合的方案。

## 📋 方案对比

| 方案 | 难度 | 成本 | 适用场景 | 特点 |
|------|------|------|----------|------|
| **GitHub Actions** | ⭐⭐ | 免费（公开项目）<br>$0.008/分钟（私有） | GitHub 托管项目 | 最流行，配置简单，功能强大 |
| **GitLab CI/CD** | ⭐⭐ | 免费（自托管）<br>$4/月（SaaS） | GitLab 托管项目 | 内置在 GitLab，无需额外配置 |
| **Webhook** | ⭐ | 免费 | 任何 Git 仓库 | 最简单，需要自己运行服务器 |

## 🚀 方案一：GitHub Actions（推荐）

### 优势
- ✅ 完全免费（公开项目）
- ✅ 配置简单，GitHub 原生支持
- ✅ 支持手动触发
- ✅ 丰富的缓存和优化选项
- ✅ 内置 secrets 管理

### 配置步骤

#### 1. 准备 GitHub 仓库

确保您的代码已经推送到 GitHub。

#### 2. 配置 Secrets

在 GitHub 仓库中配置以下 Secrets：

1. 进入仓库 → Settings → Secrets and variables → Actions
2. 点击 "New repository secret" 添加以下 secrets：

| Secret 名称 | 说明 | 示例 |
|-------------|------|------|
| `SERVER_HOST` | 服务器 IP 地址 | `192.168.1.100` |
| `SERVER_USER` | SSH 用户名 | `root` |
| `SERVER_PORT` | SSH 端口 | `22` |
| `SSH_PRIVATE_KEY` | SSH 私钥 | `-----BEGIN RSA PRIVATE KEY-----...` |
| `SERVER_URL` | 网站地址（用于健康检查） | `https://your-domain.com` |

#### 3. 生成 SSH 密钥（如果没有）

```bash
# 在本地生成 SSH 密钥对
ssh-keygen -t rsa -b 4096 -C "github-actions" -f ~/.ssh/github_actions

# 复制公钥到服务器
ssh-copy-id -i ~/.ssh/github_actions.pub root@your-server-ip

# 复制私钥内容（用于 GitHub Secrets）
cat ~/.ssh/github_actions
```

#### 4. 工作流配置

工作流配置文件位于 `.github/workflows/deploy.yml`，已经为您创建好了。

配置说明：
- **触发条件**：推送到 `main` 或 `master` 分支，或手动触发
- **构建步骤**：
  1. 检出代码
  2. 安装 Node.js 和 pnpm
  3. 安装依赖
  4. 构建项目
  5. 构建 Docker 镜像
  6. 上传到服务器
  7. 重启服务
  8. 健康检查

#### 5. 测试部署

```bash
# 推送代码触发部署
git add .
git commit -m "test: 触发自动部署"
git push origin main
```

在 GitHub 仓库中查看 Actions 标签页，可以看到部署进度。

#### 6. 手动触发部署

1. 进入仓库 → Actions 标签
2. 选择 "Deploy to Server" 工作流
3. 点击 "Run workflow" 按钮
4. 选择分支，点击运行

## 🔧 方案二：GitLab CI/CD

### 优势
- ✅ GitLab 内置，无需额外配置
- ✅ 支持自托管 runner
- ✅ 免费版功能也很强大
- ✅ 支持多种部署策略

### 配置步骤

#### 1. 准备 GitLab 仓库

确保您的代码已经推送到 GitLab。

#### 2. 配置 CI/CD Variables

在 GitLab 仓库中配置以下 Variables：

1. 进入仓库 → Settings → CI/CD → Variables
2. 点击 "Add variable" 添加以下变量：

| Variable | Key | Type | Protected | Masked |
|----------|-----|------|-----------|--------|
| 服务器地址 | `SERVER_HOST` | Variable | 是 | 否 |
| SSH 用户 | `SERVER_USER` | Variable | 是 | 否 |
| SSH 端口 | `SERVER_PORT` | Variable | 是 | 否 |
| SSH 私钥 | `SSH_PRIVATE_KEY` | File | 是 | 是 |
| 网站地址 | `SERVER_URL` | Variable | 是 | 否 |

#### 3. CI/CD 配置

CI/CD 配置文件位于 `.gitlab-ci.yml`，已经为您创建好了。

配置说明：
- **构建阶段**：安装依赖、构建项目、构建 Docker 镜像
- **部署阶段**：上传镜像、重启服务、清理旧镜像
- **手动触发**：部署需要手动批准

#### 4. 测试部署

```bash
# 推送代码触发部署
git add .
git commit -m "test: 触发自动部署"
git push origin main
```

在 GitLab 仓库中查看 CI/CD → Pipelines，可以看到部署进度。

## 🎯 方案三：Webhook 自动部署（最简单）

### 优势
- ✅ 配置最简单
- ✅ 不依赖第三方服务
- ✅ 完全自主控制
- ✅ 适合小型项目

### 配置步骤

#### 1. 上传部署脚本到服务器

```bash
# 上传脚本文件
scp scripts/webhook-server.js root@your-server-ip:/root/saibosc/scripts/
scp scripts/webhook-deploy.service root@your-server-ip:/root/saibosc/scripts/

# 或者使用 git pull
```

#### 2. 安装 systemd 服务

```bash
# SSH 登录服务器
ssh root@your-server-ip

# 复制服务文件
cp /root/saibosc/scripts/webhook-deploy.service /etc/systemd/system/

# 创建日志目录
mkdir -p /var/log
touch /var/log/webhook-deploy.log
chmod 644 /var/log/webhook-deploy.log

# 修改服务文件中的配置
nano /etc/systemd/system/webhook-deploy.service

# 修改以下配置：
# - WEBHOOK_SECRET: 修改为强密码
# - PROJECT_DIR: 确保是项目目录
# - 其他配置根据需要调整

# 重载 systemd
systemctl daemon-reload

# 启动服务
systemctl start webhook-deploy

# 设置开机自启
systemctl enable webhook-deploy

# 检查服务状态
systemctl status webhook-deploy

# 查看日志
tail -f /var/log/webhook-deploy.log
```

#### 3. 配置防火墙

```bash
# 开放 webhook 端口
ufw allow 8080/tcp

# 或者使用 iptables
iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
```

#### 4. 配置 GitHub Webhook

1. 进入 GitHub 仓库 → Settings → Webhooks
2. 点击 "Add webhook"
3. 配置：
   - **Payload URL**: `http://your-server-ip:8080/webhook`
   - **Content type**: `application/json`
   - **Secret**: 与服务配置中的 `WEBHOOK_SECRET` 相同
   - **Events**: 选择 "Push events"
4. 点击 "Add webhook"

#### 5. 配置 GitLab Webhook

1. 进入 GitLab 仓库 → Settings → Webhooks
2. 点击 "Add webhook"
3. 配置：
   - **URL**: `http://your-server-ip:8080/webhook`
   - **Secret token**: 与服务配置中的 `WEBHOOK_SECRET` 相同
   - **Trigger**: 勾选 "Push events"
4. 点击 "Add webhook"

#### 6. 测试部署

```bash
# 推送代码
git add .
git commit -m "test: 触发自动部署"
git push origin main
```

查看日志：
```bash
tail -f /var/log/webhook-deploy.log
```

## 🔍 监控和调试

### GitHub Actions

1. 查看部署日志：仓库 → Actions → 选择运行
2. 查看部署历史：仓库 → Actions
3. 重新运行失败的工作流：Actions → 选择失败运行 → Re-run jobs

### GitLab CI/CD

1. 查看部署日志：仓库 → CI/CD → Pipelines → 选择运行
2. 查看部署历史：仓库 → CI/CD → Pipelines
3. 重新运行失败的作业：Pipelines → 选择失败运行 → Retry

### Webhook

1. 查看日志：
   ```bash
   tail -f /var/log/webhook-deploy.log
   ```

2. 查看服务状态：
   ```bash
   systemctl status webhook-deploy
   ```

3. 重启服务：
   ```bash
   systemctl restart webhook-deploy
   ```

4. 测试 webhook 端点：
   ```bash
   curl -X POST http://your-server-ip:8080/webhook \
     -H "Content-Type: application/json" \
     -d '{"branch":"main"}'
   ```

## ⚙️ 高级配置

### 环境变量

在项目中创建 `.env.production` 文件：

```bash
# 环境变量
NODE_ENV=production

# 数据库配置
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=saibosc
PG_USER=saibosc_user
PG_PASSWORD=your_password

# 应用配置
SITE_URL=https://your-domain.com
```

### 多环境部署

可以为不同的环境（开发、测试、生产）配置不同的工作流：

```
.github/
└── workflows/
    ├── deploy-dev.yml      # 开发环境
    ├── deploy-staging.yml  # 测试环境
    └── deploy-prod.yml     # 生产环境
```

### 回滚机制

部署失败时自动回滚到上一个版本：

```yaml
# 在 GitHub Actions 中添加回滚步骤
- name: Rollback on failure
  if: failure()
  run: |
    # 回滚到上一个版本
    git checkout HEAD~1
    docker compose up -d
```

## 📊 性能优化

### 构建缓存

在 GitHub Actions 中使用缓存加速构建：

```yaml
- name: Cache dependencies
  uses: actions/cache@v3
  with:
    path: |
      ~/.pnpm-store
      .next/cache
    key: ${{ runner.os }}-deps-${{ hashFiles('**/pnpm-lock.yaml') }}
```

### 并行构建

使用 Docker 多阶段构建优化镜像大小：

```dockerfile
# Dockerfile
FROM node:24 AS builder
WORKDIR /app
COPY package*.json ./
RUN pnpm install
COPY . .
RUN pnpm run build

FROM node:24-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
CMD ["npm", "run", "start"]
```

## 🔐 安全建议

1. **使用强密码**：所有密钥和 token 都应该是强密码
2. **限制访问**：只允许特定的 IP 访问 webhook 端点
3. **定期更新**：定期更新依赖和 Docker 镜像
4. **备份策略**：定期备份数据库和配置文件
5. **监控日志**：定期检查部署日志，及时发现异常

## 📞 故障排查

### 常见问题

**问题 1：部署失败，连接超时**
- 检查服务器网络连接
- 检查防火墙设置
- 检查 SSH 密钥是否正确

**问题 2：构建失败**
- 检查依赖是否正确安装
- 检查构建命令是否正确
- 查看详细错误日志

**问题 3：Webhook 不触发**
- 检查 webhook URL 是否正确
- 检查 secret 是否匹配
- 查看服务器日志

## 📚 参考资料

- [GitHub Actions 文档](https://docs.github.com/en/actions)
- [GitLab CI/CD 文档](https://docs.gitlab.com/ee/ci/)
- [Docker Compose 文档](https://docs.docker.com/compose/)

## ✅ 选择建议

| 场景 | 推荐方案 |
|------|----------|
| GitHub 托管，公开项目 | GitHub Actions |
| GitHub 托管，私有项目 | GitHub Actions 或 Webhook |
| GitLab 托管 | GitLab CI/CD |
| 自建 Git 服务器 | Webhook |
| 需要最简单的方案 | Webhook |
| 需要最强大的功能 | GitHub Actions |

选择最适合您的方案，开始自动化部署吧！
