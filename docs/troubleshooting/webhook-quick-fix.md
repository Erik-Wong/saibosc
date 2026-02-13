# Webhook 服务快速修复指南

## 🎯 当前状态

根据诊断结果：

✅ **服务状态**: 正常运行 (PID: 306)
✅ **端口监听**: 0.0.0.0:8080（允许外部访问）
✅ **本地健康检查**: 通过
❌ **外部访问**: 需要配置云服务器安全组

## 🚨 问题原因

**外部无法访问 Webhook 端点，最可能的原因是：**

### 云服务器安全组未配置 8080 端口

服务器的 IP 是 **115.190.192.22**，但您访问的是 **106.54.54.81**。两者不同，可能的原因：

1. **106.54.54.81 是旧 IP 或代理 IP**
2. **安全组未开放 8080 端口**

## 🔧 解决方案

### 步骤 1：使用正确的公网 IP

根据诊断结果，正确的公网 IP 是：
```
115.190.192.22
```

**Webhook URL 应该是：**
```
http://115.190.192.22:8080/webhook
```

**健康检查 URL：**
```
http://115.190.192.22:8080/health
```

### 步骤 2：配置云服务器安全组（重要！）

**腾讯云服务器：**

1. 登录 [腾讯云控制台](https://console.cloud.tencent.com/)
2. 进入 **云服务器 CVM**
3. 找到您的服务器
4. 点击 **安全组** → **配置规则**
5. 添加入站规则：
   ```
   协议端口: TCP:8080
   来源: 0.0.0.0/0
   策略: 允许
   备注: Webhook 自动部署
   ```
6. 点击 **保存**

**阿里云服务器：**

1. 登录 [阿里云控制台](https://ecs.console.aliyun.com/)
2. 进入 **云服务器 ECS**
3. 找到您的服务器
4. 点击 **安全组** → **配置规则**
5. 添加入站规则：
   ```
   授权策略: 允许
   协议类型: 自定义 TCP
   端口范围: 8080/8080
   授权对象: 0.0.0.0/0
   优先级: 1
   ```
6. 点击 **确定**

### 步骤 3：测试访问

在您的本地电脑上运行：

```bash
# 测试健康检查
curl http://115.190.192.22:8080/health

# 预期返回：
{"status": "ok"}
```

或者直接在浏览器访问：
```
http://115.190.192.22:8080/health
```

### 步骤 4：配置 GitHub Webhook

如果健康检查通过，现在可以配置 GitHub Webhook：

1. 打开 GitHub 仓库：https://github.com/Erik-Wong/saibosc
2. 进入 **Settings** → **Webhooks**
3. 点击 **Add webhook**
4. 配置：
   ```
   Payload URL: http://115.190.192.22:8080/webhook
   Content type: application/json
   Secret: e8501f33f45bb20d2f8a69ef6de863fd
   Events: 勾选 "Push events"
   ```
5. 点击 **Add webhook**

**注意：** Secret 可以自定义，建议使用随机字符串。

## 🧪 测试流程

### 1. 在服务器上测试

```bash
# 健康检查
curl http://localhost:8080/health

# 应该返回：
# {"status": "ok"}
```

### 2. 在服务器上使用公网 IP 测试

```bash
curl http://115.190.192.22:8080/health

# 应该返回：
# {"status": "ok"}
```

### 3. 在外部电脑上测试

```bash
# 在您的本地电脑上运行
curl http://115.190.192.22:8080/health

# 应该返回：
# {"status": "ok"}
```

### 4. 测试 GitHub Webhook

```bash
# 修改代码
echo "test" >> README.md

# 提交并推送
git add .
git commit -m "test: 测试自动部署"
git push origin main

# 查看服务器日志
tail -f /tmp/simple-webhook.log

# 应该看到：
# 📨 收到 GitHub webhook 事件: push
# 🚀 开始部署分支: main
# ...
```

## 📊 诊断结果

根据诊断脚本输出：

| 检查项 | 状态 | 说明 |
|--------|------|------|
| 服务运行 | ✅ | PID: 306, python3 scripts/simple-webhook.py |
| 端口监听 | ✅ | 0.0.0.0:8080 (允许外部访问) |
| 防火墙 | ℹ️ | 未检测到 UFW/firewalld (可能使用 iptables) |
| 本地健康检查 | ✅ | 响应: {"status": "ok"} |
| 服务日志 | ✅ | 日志文件存在且正常 |
| 内网 IP | ℹ️ | 9.129.225.10 |
| 公网 IP | ℹ️ | 115.190.192.22 |

## 🔍 可能的问题

### 问题 1：IP 地址不匹配

**您的访问 IP**: 106.54.54.81
**服务器公网 IP**: 115.190.192.22

**解决方案：**
1. 使用正确的 IP: 115.190.192.22
2. 或者配置 DNS 域名指向正确的 IP

### 问题 2：安全组未配置

**症状**: 外部无法访问，即使使用正确的 IP

**解决方案：**
1. 登录云服务器控制台
2. 配置安全组开放 8080 端口
3. 允许来源: 0.0.0.0/0

### 问题 3：端口被防火墙阻止

**症状**: 内网可以访问，外网无法访问

**解决方案：**
```bash
# 如果使用 iptables
iptables -I INPUT -p tcp --dport 8080 -j ACCEPT
service iptables save
```

## 📞 如果还有问题

如果以上步骤都无法解决问题，请提供：

1. 云服务器类型（腾讯云/阿里云/其他）
2. 安全组配置截图
3. 外部访问时的完整错误信息
4. 服务器日志：
   ```bash
   tail -50 /tmp/simple-webhook.log
   ```

## ✅ 验证清单

配置完成后，请确保：

- [ ] 使用正确的公网 IP: 115.190.192.22
- [ ] 云服务器安全组已开放 8080 端口
- [ ] 外部健康检查通过: `curl http://115.190.192.22:8080/health`
- [ ] GitHub Webhook 可以正常访问
- [ ] 测试推送代码，服务器能收到 webhook

## 🎯 快速命令总结

```bash
# 查看服务状态
bash scripts/diagnose-webhook.sh

# 查看实时日志
tail -f /tmp/simple-webhook.log

# 重启服务
bash scripts/stop-webhook.sh
bash scripts/start-webhook.sh

# 测试健康检查
curl http://localhost:8080/health
curl http://115.190.192.22:8080/health
```

## 📚 相关文档

- [Webhook 访问故障排查完整指南](./webhook-access.md)
- [简化版自动化部署指南](../deployment/simple-auto-deploy.md)
