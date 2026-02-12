# GitHub Actions 自动化部署 - 配置检查清单

使用此清单确保所有配置正确后再进行部署。

---

## 📋 部署前检查清单

### 1. GitHub 仓库配置

- [ ] **仓库已创建**
  - [ ] 仓库已创建在 GitHub 上
  - [ ] 仓库设置为 Public 或 Private（都可以）

- [ ] **代码已推送**
  - [ ] 所有代码已推送到 GitHub
  - [ ] `.github/workflows/deploy.yml` 文件已提交

- [ ] **工作流文件存在**
  - [ ] `.github/workflows/deploy.yml` 文件存在
  - [ ] 文件内容正确（没有语法错误）

**验证方法：**
```bash
# 检查文件是否存在
ls -la .github/workflows/deploy.yml

# 查看文件内容
cat .github/workflows/deploy.yml
```

### 2. SSH 密钥配置

- [ ] **SSH 密钥对已生成**
  - [ ] 私钥文件存在（例如：`~/.ssh/github_actions`）
  - [ ] 公钥文件存在（例如：`~/.ssh/github_actions.pub`）
  - [ ] 密钥类型是 RSA 或 ED25519
  - [ ] 密钥长度足够（建议 4096 位）

**验证方法：**
```bash
# 检查密钥文件
ls -la ~/.ssh/github_actions*

# 查看公钥指纹
ssh-keygen -lf ~/.ssh/github_actions.pub
```

- [ ] **公钥已添加到服务器**
  - [ ] 公钥已添加到服务器的 `~/.ssh/authorized_keys` 文件
  - [ ] `~/.ssh/authorized_keys` 文件权限是 600
  - [ ] `~/.ssh` 目录权限是 700

**验证方法（在服务器上）：**
```bash
# 检查 authorized_keys 文件
ls -la ~/.ssh/authorized_keys

# 检查公钥是否存在
grep "github-actions" ~/.ssh/authorized_keys

# 检查权限
ls -ld ~/.ssh
```

- [ ] **SSH 连接测试成功**
  - [ ] 使用生成的私钥能成功登录服务器
  - [ ] 连接不需要输入密码

**验证方法：**
```bash
# 测试 SSH 连接
ssh -i ~/.ssh/github_actions root@your-server-ip

# 应该直接登录，不需要输入密码
```

### 3. GitHub Secrets 配置

- [ ] **所有必需的 Secrets 已配置**
  - [ ] `SERVER_HOST` - 服务器 IP 地址或域名
  - [ ] `SERVER_USER` - SSH 用户名
  - [ ] `SERVER_PORT` - SSH 端口
  - [ ] `SSH_PRIVATE_KEY` - SSH 私钥内容
  - [ ] `SERVER_URL` - 网站地址

**验证方法：**
1. 打开 GitHub 仓库 → Settings → Secrets and variables → Actions
2. 检查以下 Secrets 是否都存在：
   - SERVER_HOST
   - SERVER_USER
   - SERVER_PORT
   - SSH_PRIVATE_KEY
   - SERVER_URL

- [ ] **Secrets 值正确**
  - [ ] `SERVER_HOST` 格式正确（IP 或域名）
  - [ ] `SERVER_PORT` 是数字（默认 22）
  - [ ] `SSH_PRIVATE_KEY` 包含完整的私钥（包括 BEGIN 和 END 行）
  - [ ] `SERVER_URL` 格式正确（https://...）

**验证方法：**
```bash
# 测试服务器连接
ping $SERVER_HOST
ssh $SERVER_USER@$SERVER_HOST -p $SERVER_PORT

# 测试网站访问
curl -I $SERVER_URL
```

### 4. 服务器配置

- [ ] **Docker 已安装**
  - [ ] Docker 已安装
  - [ ] Docker 已启动
  - [ ] Docker 版本 >= 20.10

**验证方法（在服务器上）：**
```bash
docker --version
docker ps
```

- [ ] **Docker Compose 已安装**
  - [ ] Docker Compose 已安装
  - [ ] Docker Compose 版本 >= 2.0

**验证方法（在服务器上）：**
```bash
docker compose version
```

- [ ] **项目已部署**
  - [ ] 项目目录存在（例如：`/root/saibosc`）
  - [ ] `docker-compose.yml` 文件存在
  - [ ] 项目能手动启动

**验证方法（在服务器上）：**
```bash
# 检查项目目录
ls -la /root/saibosc

# 检查 docker-compose.yml
cat /root/saibosc/docker-compose.yml

# 测试手动启动
cd /root/saibosc
docker compose up -d
```

- [ ] **防火墙配置正确**
  - [ ] SSH 端口（22）已开放
  - [ ] HTTP 端口（80）已开放
  - [ ] HTTPS 端口（443）已开放

**验证方法（在服务器上）：**
```bash
# 检查 UFW
ufw status

# 检查 iptables
iptables -L -n
```

### 5. 项目配置

- [ ] **依赖已安装**
  - [ ] `node_modules` 目录存在
  - [ ] `pnpm-lock.yaml` 文件存在

**验证方法：**
```bash
ls -la node_modules
cat pnpm-lock.yaml | head -20
```

- [ ] **本地构建测试成功**
  - [ ] 本地能成功安装依赖
  - [ ] 本地能成功构建项目

**验证方法：**
```bash
# 清理并重新安装
rm -rf node_modules .next
pnpm install

# 测试构建
pnpm run build
```

- [ ] **环境变量配置正确**
  - [ ] `.env` 文件存在（如果需要）
  - [ ] 环境变量值正确

**验证方法：**
```bash
cat .env
```

---

## 🧪 部署测试清单

### 1. 本地测试

- [ ] **本地构建成功**
  ```bash
  pnpm install
  pnpm run build
  ```

- [ ] **本地运行成功**
  ```bash
  coze dev
  ```

- [ ] **SSH 连接测试成功**
  ```bash
  ssh -i ~/.ssh/github_actions root@your-server-ip
  ```

### 2. 服务器测试

- [ ] **手动部署成功**
  ```bash
  # 在服务器上
  cd /root/saibosc
  docker compose down
  docker compose up -d
  ```

- [ ] **服务状态正常**
  ```bash
  docker compose ps
  ```

- [ ] **网站可以访问**
  - 在浏览器中打开：`https://your-domain.com`
  - 访问管理后台：`https://your-domain.com/admin`

### 3. GitHub Actions 测试

- [ ] **工作流文件正确**
  - [ ] 文件位置正确：`.github/workflows/deploy.yml`
  - [ ] 文件语法正确（没有 YAML 错误）
  - [ ] 文件已提交到 GitHub

**验证方法：**
```bash
# 检查 YAML 语法
cat .github/workflows/deploy.yml | grep -n "^[[:space:]]*#" # 检查注释
```

- [ ] **手动触发工作流**
  1. 打开 GitHub 仓库 → Actions
  2. 选择 "Deploy to Server"
  3. 点击 "Run workflow"
  4. 选择分支
  5. 点击运行

- [ ] **工作流执行成功**
  - [ ] 所有步骤都显示为绿色（成功）
  - [ ] 没有错误或警告
  - [ ] 健康检查通过

**验证方法：**
1. 查看 Actions 页面，检查工作流状态
2. 点击工作流查看详细日志

---

## ✅ 部署后验证清单

### 1. 服务状态验证

- [ ] **容器运行正常**
  ```bash
  # 在服务器上
  docker compose ps
  # 所有服务应该显示为 Up
  ```

- [ ] **日志无错误**
  ```bash
  # 查看应用日志
  docker compose logs app | tail -50
  ```

### 2. 功能验证

- [ ] **网站首页可以访问**
  - 打开：`https://your-domain.com`
  - 页面正常显示，无错误

- [ ] **管理后台可以访问**
  - 打开：`https://your-domain.com/admin`
  - 能正常登录

- [ ] **API 接口正常**
  ```bash
  # 测试 API
  curl https://your-domain.com/api/health
  ```

- [ ] **数据库连接正常**
  ```bash
  # 查看数据库日志
  docker compose logs db | tail -20
  ```

### 3. 自动化验证

- [ ] **推送代码触发部署成功**
  ```bash
  # 修改一个文件
  echo "test" >> README.md
  git add .
  git commit -m "test: 测试自动部署"
  git push origin main
  ```

- [ ] **部署过程无错误**
  - 查看 GitHub Actions 日志
  - 确认所有步骤成功

---

## 🚨 常见问题排查清单

如果部署失败，请检查以下内容：

### 1. 连接问题

- [ ] 服务器 IP 地址是否正确？
- [ ] SSH 端口是否正确？
- [ ] 防火墙是否允许 SSH 连接？
- [ ] SSH 密钥是否正确配置？

### 2. 权限问题

- [ ] SSH 私钥是否完整？
- [ ] SSH 公钥是否已添加到服务器？
- [ ] `~/.ssh/authorized_keys` 权限是否为 600？

### 3. 构建问题

- [ ] `pnpm-lock.yaml` 是否正确提交？
- [ ] 所有依赖是否都能正常安装？
- [ ] 构建命令是否正确？

### 4. 部署问题

- [ ] Docker 是否已安装？
- [ ] Docker Compose 是否已安装？
- [ ] `docker-compose.yml` 文件是否存在？
- [ ] 网络连接是否正常？

### 5. 运行问题

- [ ] 容器是否成功启动？
- [ ] 端口是否正确映射？
- [ ] 环境变量是否正确配置？
- [ ] 日志中是否有错误信息？

---

## 📝 部署记录

记录每次部署的详细信息：

| 部署时间 | 分支 | 提交信息 | 状态 | 备注 |
|---------|------|---------|------|------|
| YYYY-MM-DD | main | xxx | ✅ 成功 | - |
| YYYY-MM-DD | main | xxx | ❌ 失败 | 错误：xxx |

---

## 🔗 相关文档

- [GitHub Actions 快速配置指南](./GITHUB_ACTIONS_QUICK_START.md)
- [自动化部署配置指南](./AUTO_DEPLOYMENT_GUIDE.md)
- [首次部署指南](./FIRST_TIME_DEPLOY.md)

---

## ✨ 快速开始

如果您已完成所有检查，可以开始部署了：

1. **生成 SSH 密钥**（如果还没有）
   ```bash
   bash scripts/generate-ssh-key.sh
   ```

2. **配置 GitHub Secrets**
   - 打开仓库 → Settings → Secrets and variables → Actions
   - 添加所有必需的 Secrets

3. **测试部署**
   ```bash
   git add .
   git commit -m "test: 测试自动部署"
   git push origin main
   ```

4. **查看部署状态**
   - 打开 GitHub 仓库 → Actions
   - 查看工作流执行状态

祝您部署顺利！🎉
