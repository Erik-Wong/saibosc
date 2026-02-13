# Webhook 端点无法访问 - 故障排查指南

## 问题描述

从外部访问 Webhook 端点失败：
```
http://106.54.54.81:8080/webhook
```

## ✅ 服务状态检查

### 1. 检查服务是否运行

```bash
# 检查进程
ps aux | grep simple-webhook

# 检查端口
ss -tuln | grep 8080

# 健康检查（本地）
curl -s http://localhost:8080/health
```

正常返回：
```json
{"status": "ok"}
```

### 2. 查看服务日志

```bash
tail -f /tmp/simple-webhook.log
```

## 🚨 外部无法访问的原因

### 原因 1：防火墙未开放端口

**检查防火墙状态：**

```bash
# 检查 iptables
iptables -L -n | grep 8080

# 检查 firewalld（如果启用）
firewall-cmd --list-ports

# 检查 UFW（Ubuntu）
ufw status
```

**解决方案：**

```bash
# 使用 iptables
iptables -I INPUT -p tcp --dport 8080 -j ACCEPT
service iptables save

# 使用 firewalld
firewall-cmd --permanent --add-port=8080/tcp
firewall-cmd --reload

# 使用 UFW
ufw allow 8080/tcp
```

### 原因 2：云服务器安全组未配置

**腾讯云服务器：**

1. 登录腾讯云控制台
2. 进入 **云服务器 CVM**
3. 找到您的服务器（106.54.54.81）
4. 点击 **安全组** → **配置规则**
5. 添加入站规则：
   - **类型**: 自定义
   - **协议**: TCP
   - **端口**: 8080
   - **来源**: 0.0.0.0/0（允许所有 IP）
   - **策略**: 允许

**阿里云服务器：**

1. 登录阿里云控制台
2. 进入 **云服务器 ECS**
3. 找到您的服务器
4. 点击 **安全组** → **配置规则**
5. 添加入站规则：
   - **端口范围**: 8080/8080
   - **授权对象**: 0.0.0.0/0
   - **优先级**: 1

### 原因 3：服务只监听本地地址

**检查监听地址：**

```bash
ss -tuln | grep 8080
```

应该看到：
```
tcp   LISTEN 0      5            0.0.0.0:8080       0.0.0.0:*
```

如果看到：
```
tcp   LISTEN 0      5            127.0.0.1:8080       0.0.0.0:*
```

说明只监听本地，需要修改服务监听所有地址。

**解决方案：**

确保 `simple-webhook.py` 中使用 `0.0.0.0`：
```python
server = HTTPServer(('0.0.0.0', config['port']), WebhookHandler)
```

### 原因 4：NAT/端口映射问题

如果服务器在 NAT 后面或有代理，需要检查：
- 路由器端口转发
- 反向代理配置（Nginx、Traefik 等）

## 🔧 快速解决方案

### 方案 1：使用一键诊断脚本

```bash
bash scripts/diagnose-webhook.sh
```

脚本会检查：
- ✅ 服务是否运行
- ✅ 端口是否监听
- ✅ 防火墙状态
- ✅ 健康检查
- ✅ 外部访问测试

### 方案 2：手动修复

#### 步骤 1：确认服务运行

```bash
ps aux | grep simple-webhook

# 如果没运行，启动服务
bash scripts/start-webhook.sh
```

#### 步骤 2：确认端口监听

```bash
ss -tuln | grep 8080

# 应该看到：0.0.0.0:8080
```

#### 步骤 3：开放防火墙

```bash
# Ubuntu/Debian
ufw allow 8080/tcp

# CentOS/RHEL
firewall-cmd --permanent --add-port=8080/tcp
firewall-cmd --reload

# 或使用 iptables
iptables -I INPUT -p tcp --dport 8080 -j ACCEPT
```

#### 步骤 4：配置云服务器安全组

**腾讯云（根据您的 IP 106.54.54.81）：**

1. 登录 [腾讯云控制台](https://console.cloud.tencent.com/)
2. 进入 **云服务器** → **安全组**
3. 点击 **入站规则** → **添加规则**
4. 配置：
   - **类型**: 自定义
   - **协议**: TCP
   - **端口**: 8080
   - **来源**: 0.0.0.0/0
   - **描述**: Webhook 自动部署

5. 点击 **保存**

#### 步骤 5：测试访问

```bash
# 从服务器内部测试
curl -I http://localhost:8080/health

# 从外部测试（在本地电脑）
curl -I http://106.54.54.81:8080/health
```

## 📋 Webhook 服务管理

### 启动服务

```bash
bash scripts/start-webhook.sh
```

### 停止服务

```bash
bash scripts/stop-webhook.sh
```

### 重启服务

```bash
bash scripts/stop-webhook.sh
bash scripts/start-webhook.sh
```

### 查看日志

```bash
tail -f /tmp/simple-webhook.log
```

### 查看状态

```bash
ps aux | grep simple-webhook
ss -tuln | grep 8080
```

## 🧪 完整测试流程

### 1. 本地测试

```bash
curl -v http://localhost:8080/health
```

**成功返回：**
```
< HTTP/1.1 200 OK
< Content-Type: application/json
{"status": "ok"}
```

### 2. 服务器 IP 测试

```bash
# 获取服务器 IP
hostname -I

# 使用 IP 测试
curl -v http://9.129.225.10:8080/health
```

### 3. 公网 IP 测试（在外部电脑）

```bash
# 在您的本地电脑上运行
curl -v http://106.54.54.81:8080/health
```

## 🚨 常见错误

### 错误 1：Connection refused

**错误信息：**
```
curl: (7) Failed to connect to 106.54.54.81 port 8080: Connection refused
```

**原因：** 端口未开放或服务未运行

**解决：**
1. 检查服务是否运行
2. 开放防火墙端口
3. 配置安全组

### 错误 2：Connection timed out

**错误信息：**
```
curl: (28) Failed to connect to 106.54.54.81 port 8080: Connection timed out
```

**原因：** 防火墙阻止或安全组未配置

**解决：**
1. 检查防火墙规则
2. 配置云服务器安全组
3. 检查 NAT/路由配置

### 错误 3：Empty reply from server

**错误信息：**
```
curl: (52) Empty reply from server
```

**原因：** 服务异常或崩溃

**解决：**
1. 查看服务日志
2. 重启服务
3. 检查 Python 环境和依赖

## 🔍 诊断脚本

如果需要，我可以创建一个诊断脚本来自动检查所有问题：

```bash
#!/bin/bash
# scripts/diagnose-webhook.sh

echo "========================================"
echo "  Webhook 服务诊断"
echo "========================================"

# 检查服务
echo ""
echo "1. 检查服务运行状态..."
if ps aux | grep -q '[s]imple-webhook.py'; then
    echo "   ✅ 服务正在运行"
else
    echo "   ❌ 服务未运行"
fi

# 检查端口
echo ""
echo "2. 检查端口监听..."
if ss -tuln | grep -q ':8080 '; then
    echo "   ✅ 端口 8080 正在监听"
    ss -tuln | grep ':8080 '
else
    echo "   ❌ 端口 8080 未监听"
fi

# 检查防火墙
echo ""
echo "3. 检查防火墙..."
if command -v ufw &> /dev/null; then
    ufw status | grep 8080
elif command -v firewall-cmd &> /dev/null; then
    firewall-cmd --list-ports | grep 8080
else
    echo "   ℹ️  使用 iptables 或其他防火墙"
fi

# 健康检查
echo ""
echo "4. 健康检查..."
HEALTH=$(curl -s http://localhost:8080/health 2>/dev/null)
if [ "$HEALTH" = '{"status": "ok"}' ]; then
    echo "   ✅ 健康检查通过"
else
    echo "   ❌ 健康检查失败"
fi

echo ""
echo "========================================"
echo "  诊断完成"
echo "========================================"
```

## 📞 下一步

如果以上步骤都无法解决问题，请提供：

1. 服务日志：`tail -50 /tmp/simple-webhook.log`
2. 防火墙状态：`iptables -L -n`
3. 安全组配置截图
4. 完整的错误信息

## ✅ 验证清单

在配置完成后，请确保：

- [ ] Webhook 服务正在运行
- [ ] 端口 8080 正在监听 0.0.0.0:8080
- [ ] 防火墙已开放 8080 端口
- [ ] 云服务器安全组已配置 8080 端口
- [ ] 本地健康检查通过
- [ ] 外部健康检查通过
- [ ] GitHub Webhook 可以正常访问

## 🎯 快速修复命令

```bash
# 1. 启动服务
bash scripts/start-webhook.sh

# 2. 开放防火墙
ufw allow 8080/tcp

# 3. 测试本地访问
curl http://localhost:8080/health

# 4. 在腾讯云控制台配置安全组（访问 8080 端口）

# 5. 从外部测试
curl http://106.54.54.81:8080/health
```
