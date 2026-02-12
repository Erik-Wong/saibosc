# 简化版自动化部署指南

本指南适用于使用 **1Panel** 部署的项目，提供最简单的自动化部署方案。

## 🎯 方案特点

- ✅ **极简配置**：只需 5 分钟完成
- ✅ **无需构建**：利用 1Panel 的构建能力
- ✅ **自动部署**：推送代码后自动拉取并重启
- ✅ **支持多种重启方式**：1Panel、Docker Compose、PM2
- ✅ **双版本支持**：Python 和 Node.js 两种版本可选

## 📋 前置条件

- ✅ 项目已通过 1Panel 部署
- ✅ 有服务器的 SSH 访问权限
- ✅ 项目在 GitHub 上托管
- ✅ 服务器已安装 **Python3** 或 **Node.js**（二选一）

## 🚀 快速配置（5 分钟）

### 步骤 1: 检查运行时环境

SSH 登录服务器，检查系统是否安装了 Python3 或 Node.js：

```bash
# 检查 Python3
python3 --version

# 检查 Node.js
node --version
```

**如果没有安装，请先安装：**

**安装 Python3：**
```bash
# CentOS/RHEL
yum install -y python3

# Ubuntu/Debian
apt-get update
apt-get install -y python3
```

**安装 Node.js：**
```bash
# CentOS/RHEL (使用 NodeSource)
curl -fsSL https://rpm.nodesource.com/setup_lts.x | bash -
yum install -y nodejs

# Ubuntu/Debian (使用 NodeSource)
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt-get install -y nodejs
```

### 步骤 2: 上传脚本到服务器

在项目根目录，上传以下文件到服务器：

```bash
# 在本地执行
# Python 版本（推荐）
scp scripts/simple-webhook.py root@your-server-ip:/www/wwwroot/saibosc/scripts/

# Node.js 版本
scp scripts/simple-webhook.js root@your-server-ip:/www/wwwroot/saibosc/scripts/

# 配置脚本（必须）
scp scripts/simple-webhook-setup.sh root@your-server-ip:/www/wwwroot/saibosc/scripts/
```

或者通过 1Panel 文件管理器上传。

### 步骤 3: 运行配置脚本

SSH 登录服务器，运行：

```bash
# 进入项目目录
cd /www/wwwroot/saibosc

# 运行配置脚本
bash scripts/simple-webhook-setup.sh
```

**脚本会自动检测可用的运行时：**
- 如果只有 Python3 → 自动使用 Python 版本
- 如果只有 Node.js → 自动使用 Node.js 版本
- 如果两者都有 → 提示你选择

**手动指定版本（可选）：**

```bash
# 强制使用 Python 版本
export USE_PYTHON=true
bash scripts/simple-webhook-setup.sh

# 强制使用 Node.js 版本
export USE_PYTHON=false
bash scripts/simple-webhook-setup.sh
```

**如果项目路径不同，先设置环境变量：**

```bash
export PROJECT_PATH=/your/project/path
bash scripts/simple-webhook-setup.sh
```

### 步骤 4: 配置 GitHub Webhook

脚本运行完成后，会显示配置信息。按照提示配置 GitHub Webhook：

1. 打开你的 GitHub 仓库
2. 进入 **Settings** → **Webhooks**
3. 点击 **Add webhook**
4. 配置：
   - **Payload URL**: `http://your-server-ip:8080/webhook`
   - **Content type**: `application/json`
   - **Secret**: 脚本输出的 Secret 值
   - **Events**: 勾选 **Push events**
5. 点击 **Add webhook**

### 步骤 5: 测试部署

```bash
# 在本地修改一个文件
echo "test" >> README.md

# 提交并推送
git add .
git commit -m "test: 测试自动部署"
git push origin main
```

查看服务器日志：

```bash
tail -f /var/log/simple-webhook.log
```

应该看到类似输出：

```
[2025-02-12 10:00:00] 📨 收到 GitHub webhook 事件: push
[2025-02-12 10:00:00] 🚀 开始部署分支: main
[2025-02-12 10:00:01] 📥 拉取最新代码...
[2025-02-12 10:00:02] ✅ 代码拉取成功
[2025-02-12 10:00:02] 📦 检查依赖...
[2025-02-12 10:00:03] ✅ 依赖安装成功
[2025-02-12 10:00:03] 🔄 重启服务...
[2025-02-12 10:00:05] ✅ 服务重启成功
[2025-02-12 10:00:05] 🎉 部署完成！耗时: 5秒
```

## 🔧 配置说明

### 环境变量

可以通过环境变量自定义配置：

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PROJECT_PATH` | 项目路径 | `/www/wwwroot/saibosc` |
| `WEBHOOK_PORT` | Webhook 端口 | `8080` |
| `WEBHOOK_SECRET` | Webhook Secret | 随机生成 |
| `USE_PYTHON` | 强制使用 Python 版本 | 自动检测 |

**使用方法：**

```bash
export PROJECT_PATH=/your/project/path
export WEBHOOK_PORT=9090
export USE_PYTHON=true  # 强制使用 Python
bash scripts/simple-webhook-setup.sh
```

### 重启方式

脚本会自动尝试以下重启方式，按顺序执行：

1. **1Panel API**（推荐）
   ```bash
   1panel app restart saibosc
   ```

2. **Docker Compose**
   ```bash
   docker compose restart
   ```

3. **PM2**
   ```bash
   pm2 restart all
   ```

如果都失败，需要手动重启服务。

### 版本对比

| 特性 | Python 版本 | Node.js 版本 |
|------|-------------|--------------|
| 运行时依赖 | Python3 | Node.js |
| 脚本文件 | `simple-webhook.py` | `simple-webhook.js` |
| 资源占用 | 更低 | 略高 |
| 性能 | 良好 | 优秀 |
| 推荐场景 | 生产环境、低资源服务器 | 开发环境、已有 Node.js |

## 📊 监控和管理

### 查看服务状态

```bash
systemctl status simple-webhook
```

### 查看日志

```bash
# 实时查看
tail -f /var/log/simple-webhook.log

# 查看最近 50 行
tail -50 /var/log/simple-webhook.log
```

### 重启服务

```bash
systemctl restart simple-webhook
```

### 停止服务

```bash
systemctl stop simple-webhook
```

### 健康检查

```bash
curl http://localhost:8080/health
```

正常返回：
```json
{"status": "ok", "uptime": 123.45}
```

## 🚨 故障排查

### 问题 1: 服务启动失败

**检查日志：**

```bash
journalctl -u simple-webhook -n 50
```

**常见原因：**
- Python3 或 Node.js 未安装
- 项目路径不正确
- 端口被占用
- 脚本文件不存在

**解决方案：**

```bash
# 1. 检查运行时
python3 --version  # 或 node --version

# 2. 检查项目路径
ls -la /www/wwwroot/saibosc

# 3. 检查端口占用
ss -tuln | grep 8080

# 4. 检查脚本文件
ls -la /www/wwwroot/saibosc/scripts/simple-webhook.*

# 5. 重新运行配置脚本
cd /www/wwwroot/saibosc
bash scripts/simple-webhook-setup.sh
```

### 问题 2: Webhook 不触发

**检查服务是否运行：**

```bash
systemctl status simple-webhook
```

**检查 GitHub Webhook 配置：**

1. 打开 GitHub 仓库 → Settings → Webhooks
2. 查看最近的 Webhook 请求
3. 检查是否有错误（红色标记）

**检查防火墙：**

```bash
# 检查端口是否开放
ss -tuln | grep 8080

# 检查防火墙规则
# UFW (Ubuntu)
ufw status

# firewalld (CentOS)
firewall-cmd --list-ports
```

**手动开放端口：**

```bash
# UFW
ufw allow 8080/tcp

# firewalld
firewall-cmd --permanent --add-port=8080/tcp
firewall-cmd --reload
```

### 问题 3: 部署失败

**查看详细日志：**

```bash
tail -100 /var/log/simple-webhook.log
```

**常见原因：**
- Git 拉取失败（网络问题或冲突）
- 依赖安装失败
- 服务重启失败
- 分支不在允许列表中

**解决方案：**

```bash
# 1. 手动拉取代码测试
cd /www/wwwroot/saibosc
git fetch origin
git reset --hard origin/main

# 2. 手动安装依赖
pnpm install --frozen-lockfile

# 3. 手动重启服务
# 根据你的部署方式选择
1panel app restart saibosc  # 1Panel
docker compose restart      # Docker Compose
pm2 restart all             # PM2
```

### 问题 4: 未检测到 Python3 或 Node.js

**错误信息：**
```
未检测到 Python3 或 Node.js
请先安装其中一个
```

**解决方案：**

**安装 Python3（推荐）：**

```bash
# CentOS/RHEL 7/8/9
yum install -y python3

# Ubuntu/Debian
apt-get update
apt-get install -y python3
```

**安装 Node.js：**

```bash
# CentOS/RHEL 7/8/9
curl -fsSL https://rpm.nodesource.com/setup_lts.x | bash -
yum install -y nodejs

# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt-get install -y nodejs
```

**验证安装：**

```bash
# 验证 Python3
python3 --version

# 验证 Node.js
node --version
```

**重新运行配置脚本：**

```bash
cd /www/wwwroot/saibosc
bash scripts/simple-webhook-setup.sh
```

## 🔐 安全建议

1. **使用 HTTPS**：生产环境建议使用 HTTPS Webhook URL
2. **保护 Secret**：不要在公开场合分享 Webhook Secret
3. **限制分支**：只允许 main/master 分支触发部署
4. **监控日志**：定期检查日志，发现异常及时处理
5. **防火墙配置**：限制 Webhook 端口的访问来源

## 📚 高级配置

### 修改允许的分支

编辑 systemd 服务文件：

```bash
vim /etc/systemd/system/simple-webhook.service
```

修改 `ALLOWED_BRANCHES` 环境变量：

```ini
Environment="ALLOWED_BRANCHES=main,master,develop"
```

重载并重启：

```bash
systemctl daemon-reload
systemctl restart simple-webhook
```

### 使用不同的端口

```bash
export WEBHOOK_PORT=9090
bash scripts/simple-webhook-setup.sh
```

### 修改应用名称（1Panel）

如果你的 1Panel 应用名称不是 `saibosc`，需要修改 Webhook 脚本。

**Python 版本：**
```bash
vim /www/wwwroot/saibosc/scripts/simple-webhook.py
```

修改第 86 行：
```python
subprocess.run(
    ['1panel', 'app', 'restart', 'your-app-name'],  # 修改这里
    check=True,
    capture_output=True
)
```

**Node.js 版本：**
```bash
vim /www/wwwroot/saibosc/scripts/simple-webhook.js
```

修改第 59 行：
```javascript
execSync('1panel app restart your-app-name', { encoding: 'utf-8' });  // 修改这里
```

然后重启服务：
```bash
systemctl restart simple-webhook
```

## 🎉 完成！

现在你可以：

1. ✅ 在本地修改代码
2. ✅ 推送到 GitHub
3. ✅ 服务器自动拉取并部署
4. ✅ 享受极简的自动化部署！

如有问题，请查看上面的故障排查部分。
