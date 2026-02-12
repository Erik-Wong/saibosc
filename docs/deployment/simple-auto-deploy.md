# 简化版自动化部署指南

本指南适用于使用 **1Panel** 部署的项目，提供最简单的自动化部署方案。

## 🎯 方案特点

- ✅ **极简配置**：只需 5 分钟完成
- ✅ **无需构建**：利用 1Panel 的构建能力
- ✅ **自动部署**：推送代码后自动拉取并重启
- ✅ **支持多种重启方式**：1Panel、Docker Compose、PM2

## 📋 前置条件

- ✅ 项目已通过 1Panel 部署
- ✅ 有服务器的 SSH 访问权限
- ✅ 项目在 GitHub 上托管
- ✅ Node.js 已安装在服务器上

## 🚀 快速配置（5 分钟）

### 步骤 1: 上传脚本到服务器

在项目根目录，上传以下两个文件到服务器：

```bash
# 在本地执行
scp scripts/simple-webhook.js root@your-server-ip:/www/wwwroot/saibosc/scripts/
scp scripts/simple-webhook-setup.sh root@your-server-ip:/www/wwwroot/saibosc/scripts/
```

或者通过 1Panel 文件管理器上传。

### 步骤 2: 运行配置脚本

SSH 登录服务器，运行：

```bash
# 进入项目目录
cd /www/wwwroot/saibosc

# 运行配置脚本
bash scripts/simple-webhook-setup.sh
```

**如果项目路径不同，先设置环境变量：**

```bash
export PROJECT_PATH=/your/project/path
bash scripts/simple-webhook-setup.sh
```

### 步骤 3: 配置 GitHub Webhook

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

### 步骤 4: 测试部署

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

**使用方法：**

```bash
export PROJECT_PATH=/your/project/path
export WEBHOOK_PORT=9090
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

## 🚨 故障排查

### 问题 1: 服务启动失败

**检查日志：**

```bash
journalctl -u simple-webhook -n 50
```

**常见原因：**
- Node.js 未安装
- 项目路径不正确
- 端口被占用

**解决方案：**

```bash
# 检查 Node.js
node --version

# 检查项目路径
ls -la /www/wwwroot/saibosc

# 检查端口占用
netstat -tuln | grep 8080
```

### 问题 2: Webhook 不触发

**检查：**
1. GitHub Webhook URL 是否正确
2. 服务器防火墙是否开放端口
3. Webhook Secret 是否匹配

**解决方案：**

```bash
# 检查防火墙
ufw status
ufw allow 8080/tcp

# 测试 Webhook
curl -X POST http://localhost:8080/webhook \
  -H "Content-Type: application/json" \
  -H "X-Hub-Signature-256: sha256=..." \
  -d '{"ref":"refs/heads/main"}'
```

### 问题 3: 部署失败

**检查日志：**

```bash
tail -50 /var/log/simple-webhook.log
```

**常见原因：**
- Git 权限问题
- 依赖安装失败
- 服务重启失败

**解决方案：**

```bash
# 手动测试拉取
cd /www/wwwroot/saibosc
git pull origin main

# 手动安装依赖
pnpm install

# 手动重启服务
1panel app restart saibosc
```

## 🔐 安全建议

1. **修改默认 Secret**：使用强密码
2. **限制访问**：只允许 GitHub IP 访问
3. **定期更新**：定期更新依赖
4. **监控日志**：定期查看部署日志

## 📝 配置清单

部署前，请确认：

- [ ] 项目已通过 1Panel 部署
- [ ] 服务器上已安装 Node.js
- [ ] 已上传脚本文件到服务器
- [ ] 已运行配置脚本
- [ ] 服务已启动并运行正常
- [ ] 已配置 GitHub Webhook
- [ ] 已测试部署成功

## 🎉 完成！

现在，每次推送代码到 GitHub 的 `main` 或 `master` 分支，服务器都会自动：

1. 拉取最新代码
2. 安装依赖
3. 重启服务

您只需要在本地推送代码，服务器会自动完成部署！

## 📞 获取帮助

如果遇到问题：

1. 查看日志：`tail -f /var/log/simple-webhook.log`
2. 查看服务状态：`systemctl status simple-webhook`
3. 查看 1Panel 日志

---

**最后更新**: 2025-02-12
