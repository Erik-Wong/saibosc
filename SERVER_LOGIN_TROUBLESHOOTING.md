# 服务器登录问题排查指南

## 问题描述

部署到服务器后，后台管理平台登录失败。

## 快速诊断

在服务器上运行诊断脚本：

```bash
# 进入项目目录
cd /path/to/your/project

# 给脚本添加执行权限
chmod +x scripts/server-diagnose.sh

# 运行诊断
./scripts/server-diagnose.sh
```

## 问题分类与解决方案

### 问题1: 登录 API 返回成功，但浏览器无法登录

**症状**：
- 登录 API 返回 `{"success":true}`
- 但浏览器仍然停留在登录页面，或提示"请先登录"

**原因**：
Cookie 配置不正确，导致浏览器没有保存或发送 Cookie。

**解决方案**：

#### 步骤1: 检查 HTTPS 配置

```bash
# 检查域名是否配置了 HTTPS
curl -I https://your-domain.com
```

如果返回 `HTTP/1.1 200 OK` 和 SSL 相关信息，说明 HTTPS 已配置。

#### 步骤2: 配置环境变量

在 `.env` 或 `.env.production` 文件中：

**如果使用 HTTPS（推荐）**：

```bash
# Cookie Secure（必须设置为 true）
COOKIE_SECURE=true

# Cookie Domain（可选，用于跨子域名）
COOKIE_DOMAIN=.your-domain.com
```

**如果使用 HTTP（不推荐）**：

```bash
# Cookie Secure（必须设置为 false）
COOKIE_SECURE=false

# Cookie Domain 可以不设置
# COOKIE_DOMAIN=
```

#### 步骤3: 重启服务

```bash
# 使用 Docker Compose
docker-compose restart web

# 或者重启整个服务
docker-compose down
docker-compose up -d
```

#### 步骤4: 验证修复

1. 打开浏览器，访问登录页面
2. 按 F12 打开开发者工具
3. 进入 Network 标签
4. 输入用户名和密码登录
5. 点击 `/api/auth/login` 请求
6. 查看 Response Headers，确认包含 `set-cookie` 字段
7. 检查 Cookie 的 `Secure` 属性：
   - 如果使用 HTTPS，应该有 `Secure` 属性
   - 如果使用 HTTP，不应该有 `Secure` 属性
8. 进入 Application → Cookies 标签
9. 确认 `admin_session` Cookie 存在

#### 常见错误

| 错误 | 原因 | 解决方案 |
|------|------|----------|
| 使用 HTTPS 但 `COOKIE_SECURE=false` | Cookie 被浏览器拒绝 | 设置 `COOKIE_SECURE=true` |
| 使用 HTTP 但 `COOKIE_SECURE=true` | Cookie 无法通过 HTTP 传输 | 设置 `COOKIE_SECURE=false` |
| `COOKIE_DOMAIN` 设置不正确 | Cookie 无法匹配域名 | 设置为 `.` + 域名（如 `.saibosc.com`） |

---

### 问题2: 提示"用户名或密码错误"

**症状**：
- 登录 API 返回 `{"success":false,"error":"用户名或密码错误"}`
- 确认用户名和密码输入正确

**原因**：
1. 数据库中不存在管理员用户
2. 管理员密码哈希不正确
3. 管理员账号被禁用

**解决方案**：

#### 步骤1: 运行数据库诊断

```bash
# 进入容器
docker-compose exec web sh

# 运行诊断脚本
node scripts/diagnose-login.js
```

诊断脚本会自动：
- 检查数据库连接
- 检查用户数据
- 如果没有管理员用户，自动创建
- 如果密码验证失败，自动重置为 `admin123`
- 如果用户被禁用，自动启用

#### 步骤2: 手动重置密码（如果自动修复失败）

```bash
# 进入容器
docker-compose exec web sh

# 使用 Node.js 重置密码
node -e "
const bcrypt = require('bcrypt');
const { getDb } = require('coze-coding-dev-sdk');
const { users } = require('./src/storage/database/shared/schema');
const { eq } = require('drizzle-orm');

(async () => {
  const db = await getDb();
  const password = await bcrypt.hash('admin123', 10);
  await db.update(users).set({ password }).where(eq(users.username, 'admin'));
  console.log('管理员密码已重置为: admin123');
})();
"
```

#### 步骤3: 重启服务

```bash
docker-compose restart web
```

---

### 问题3: Cookie 未被浏览器保存

**症状**：
- 登录 API 返回成功
- 但浏览器没有保存 Cookie
- 刷新页面后又需要重新登录

**原因**：
1. 浏览器隐私设置阻止 Cookie
2. 使用了隐私模式（无痕模式）
3. Cookie 配置不正确（Secure 或 Domain）
4. 浏览器缓存问题

**解决方案**：

#### 步骤1: 检查浏览器设置

1. 打开浏览器设置
2. 搜索 "Cookie"
3. 确保允许网站使用 Cookie
4. 如果阻止了第三方 Cookie，将您的域名添加到例外列表

#### 步骤2: 清除浏览器缓存和 Cookie

1. 按 Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）
2. 选择"清除 Cookie 和其他网站数据"
3. 选择"全部时间"
4. 点击清除

#### 步骤3: 使用普通模式

不要使用隐私模式（无痕模式），因为某些浏览器在隐私模式下会阻止 Cookie。

#### 步骤4: 检查 Cookie 配置

参考问题1的解决方案，确保 Cookie 配置正确。

---

### 问题4: 服务无法启动或崩溃

**症状**：
- 服务无法启动
- 访问网站显示 502 或 504 错误
- 服务启动后立即崩溃

**解决方案**：

#### 步骤1: 检查服务状态

```bash
# 查看 Docker 容器状态
docker-compose ps

# 查看容器日志
docker-compose logs web
```

#### 步骤2: 查看应用日志

```bash
# 查看应用日志
tail -f /opt/logs/app/app.log

# 或查看 Docker 日志
docker-compose logs -f web
```

#### 步骤3: 常见错误

**错误: Connection refused**

原因：数据库连接失败

解决：
```bash
# 检查数据库是否运行
docker-compose ps db

# 检查数据库配置
cat .env | grep PG_

# 确保数据库容器正在运行
docker-compose restart db
```

**错误: Module not found**

原因：依赖未安装

解决：
```bash
# 进入容器
docker-compose exec web sh

# 安装依赖
pnpm install

# 退出容器
exit

# 重启服务
docker-compose restart web
```

**错误: Permission denied**

原因：文件权限问题

解决：
```bash
# 修复文件权限
chmod -R 755 /opt/your-project

# 重启服务
docker-compose restart web
```

---

### 问题5: HTTPS/SSL 配置问题

**症状**：
- 使用 HTTPS 访问时证书错误
- Cookie 无法设置
- 登录失败

**解决方案**：

#### 步骤1: 检查 SSL 证书

```bash
# 检查 SSL 证书
echo | openssl s_client -servername your-domain.com -connect your-domain.com:443 | openssl x509 -noout -dates

# 检查证书是否有效
curl -I https://your-domain.com
```

#### 步骤2: 配置 Nginx/OpenResty

确保 Nginx/OpenResty 配置正确：

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;

    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### 步骤3: 重启 Nginx/OpenResty

```bash
# 重启 Nginx
sudo systemctl restart nginx

# 或重启 OpenResty
sudo systemctl restart openresty
```

---

## 环境变量配置参考

### 完整的 .env 配置示例

```bash
# ================================
# 数据库配置
# ================================
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_secure_password_here
PG_SSL=false

# ================================
# 应用配置
# ================================
NODE_ENV=production
PORT=5000
NEXT_PUBLIC_SITE_URL=https://your-domain.com

# ================================
# Cookie 配置（重要！）
# ================================
# 如果使用 HTTPS（推荐）
COOKIE_SECURE=true
COOKIE_DOMAIN=.your-domain.com

# 如果使用 HTTP（不推荐）
# COOKIE_SECURE=false
# COOKIE_DOMAIN=

# ================================
# 日志配置
# ================================
LOG_LEVEL=info
LOG_DIR=/opt/logs/app

# ================================
# 安全配置
# ================================
CORS_ORIGINS=https://your-domain.com,https://www.your-domain.com
```

---

## 调试技巧

### 1. 查看登录请求详情

在浏览器开发者工具中：

1. 按 F12 打开开发者工具
2. 进入 Network 标签
3. 登录账号
4. 点击 `/api/auth/login` 请求
5. 查看：
   - Request Headers: 确认 Content-Type 是 `application/json`
   - Request Payload: 确认用户名和密码正确
   - Response Headers: 确认包含 `set-cookie`
   - Response: 确认返回 `{"success":true}`

### 2. 查看 Cookie

在浏览器开发者工具中：

1. 按 F12 打开开发者工具
2. 进入 Application → Cookies 标签
3. 查找 `admin_session` Cookie
4. 检查属性：
   - Name: `admin_session`
   - Value: UUID 格式的字符串
   - Domain: 应该与您的域名匹配
   - Path: `/`
   - Expires/Max-Age: 应该在 24 小时后过期
   - HttpOnly: ✓（应该勾选）
   - Secure: 根据配置（HTTPS 时应该勾选）

### 3. 查看服务端日志

```bash
# 查看 Docker 日志
docker-compose logs -f web

# 或查看日志文件
tail -f /opt/logs/app/app.log
```

登录 API 会输出详细的调试信息：

```
[LOGIN] 尝试登录: admin
[LOGIN] 正在连接数据库...
[LOGIN] 查询用户: admin
[LOGIN] 用户已找到: admin, ID: xxx, Active: true
[LOGIN] 正在验证密码...
[LOGIN] 密码验证成功
[LOGIN] 设置 Cookie - secure: true, domain: .saibosc.com
[LOGIN] 登录成功: admin
```

### 4. 测试 API

在服务器上使用 curl 测试：

```bash
# 测试登录 API（错误密码）
curl -s -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"wrongpassword"}' \
  http://localhost:5000/api/auth/login

# 测试登录 API（正确密码）
curl -s -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -i http://localhost:5000/api/auth/login
```

---

## 预防措施

### 1. 定期备份数据库

```bash
# 创建备份脚本
cat > /opt/backup/backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backup"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T db pg_dump -U saibosc_user website_sbsc > $BACKUP_DIR/backup_$DATE.sql
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
EOF

chmod +x /opt/backup/backup-db.sh

# 添加到 crontab（每天凌晨 2 点备份）
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/backup/backup-db.sh") | crontab -
```

### 2. 监控服务状态

```bash
# 创建监控脚本
cat > /opt/monitor/check-service.sh << 'EOF'
#!/bin/bash
if ! curl -s -f http://localhost:5000 > /dev/null; then
  echo "服务异常，正在重启..."
  docker-compose restart web
fi
EOF

chmod +x /opt/monitor/check-service.sh

# 添加到 crontab（每 5 分钟检查一次）
(crontab -l 2>/dev/null; echo "*/5 * * * * /opt/monitor/check-service.sh") | crontab -
```

### 3. 使用强密码

首次登录后，立即修改默认密码：

1. 登录管理后台
2. 进入用户管理
3. 修改管理员密码
4. 密码要求：
   - 至少 12 位
   - 包含大小写字母
   - 包含数字
   - 包含特殊字符

### 4. 启用 HTTPS

生产环境必须使用 HTTPS：

1. 获取 SSL 证书（推荐使用 Let's Encrypt）
2. 配置 Nginx/OpenResty
3. 重启服务
4. 强制 HTTPS 重定向

---

## 获取帮助

如果以上方法都无法解决问题，请提供以下信息：

1. **服务器环境**：
   - 操作系统版本
   - Docker 版本
   - Nginx/OpenResty 版本

2. **环境变量配置**（去掉敏感信息）：
   ```bash
   cat .env | sed 's/PG_PASSWORD=.*/PG_PASSWORD=***REMOVED***/'
   ```

3. **错误日志**：
   ```bash
   # Docker 日志
   docker-compose logs --tail=50 web

   # 或应用日志
   tail -n 50 /opt/logs/app/app.log
   ```

4. **浏览器网络请求详情**：
   - 按 F12 打开开发者工具
   - 进入 Network 标签
   - 登录账号
   - 右键点击 `/api/auth/login` 请求
   - 选择 "Save all as HAR with content"
   - 提供 HAR 文件

5. **Cookie 详情**：
   - 按 F12 打开开发者工具
   - 进入 Application → Cookies
   - 截图显示所有 Cookie 及其属性

---

## 总结

登录问题的排查流程：

1. ✅ 运行诊断脚本
2. ✅ 检查服务状态
3. ✅ 测试登录 API
4. ✅ 检查 Cookie 配置
5. ✅ 检查 HTTPS 配置
6. ✅ 查看日志
7. ✅ 根据具体问题采取相应解决方案

记住：**Cookie 配置是登录问题的最常见原因**，请务必仔细检查！
