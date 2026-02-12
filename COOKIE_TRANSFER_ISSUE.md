# Cookie 传递问题完整解决方案

## 问题描述

✅ 登录 API 正常工作
✅ Cookie 成功设置
❌ 但后续请求时，Cookie 未被发送，导致会话验证失败

## 问题原因

这是一个**Cookie 传递问题**，通常由以下原因导致：

1. **Cookie 配置错误** - Secure、Domain、Path 配置不正确
2. **浏览器隐私设置** - 第三方 Cookie 被阻止
3. **反向代理配置** - Nginx/OpenResty 未正确转发 Cookie
4. **HTTPS/HTTP 不匹配** - Secure 属性与协议不匹配

## 诊断工具

### 方法1：使用 Cookie 追踪脚本（推荐）

在服务器上运行：

```bash
# 添加执行权限
chmod +x scripts/test-cookie-flow.sh

# 运行测试（替换为您的域名）
bash scripts/test-cookie-flow.sh https://your-domain.com

# 或本地测试
bash scripts/test-cookie-flow.sh http://localhost
```

脚本会执行完整的测试流程：
1. 清除所有 Cookie
2. 执行登录
3. 检查 Cookie 是否设置
4. 检查 Cookie 是否在请求中被发送
5. 测试会话验证
6. 提供诊断建议

### 方法2：使用 Cookie 追踪 API

```bash
# 检查 Cookie 状态
curl http://localhost:5000/api/debug/cookie-tracker

# 设置测试 Cookie
curl -X POST http://localhost:5000/api/debug/cookie-tracker \
  -H "Content-Type: application/json" \
  -d '{
    "action": "set-cookie",
    "name": "test_cookie",
    "value": "test_value"
  }'
```

### 方法3：使用诊断页面

访问：
- `/debug/auth` - 认证诊断
- `/debug/cookies` - Cookie 诊断

## 常见问题和解决方案

### 问题1：请求头中没有 Cookie

**症状**：
- 服务器端有 Cookie
- 但请求头中没有 Cookie
- Cookie 传递失败

**解决方案**：

#### 检查 Cookie 配置

```bash
# 查看当前配置
cat .env | grep COOKIE
```

#### 修复配置

**如果使用 HTTPS**：
```bash
# .env 文件
COOKIE_SECURE=true
COOKIE_DOMAIN=.your-domain.com
```

**如果使用 HTTP**：
```bash
# .env 文件
COOKIE_SECURE=false
# COOKIE_DOMAIN 可以留空
```

#### 重启服务

```bash
docker-compose restart web
```

#### 验证配置

```bash
# 运行 Cookie 追踪测试
bash scripts/test-cookie-flow.sh https://your-domain.com
```

### 问题2：反向代理未转发 Cookie

**症状**：
- 直接访问后端端口（5000）可以正常工作
- 通过 Nginx/OpenResty 代理访问时 Cookie 丢失

**解决方案**：

#### 检查 Nginx 配置

确保 Nginx 配置包含以下内容：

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

        # 关键配置：确保 Cookie 正确传递
        proxy_cookie_path / /;
        proxy_set_header Cookie $http_cookie;
    }
}
```

#### 重启 Nginx

```bash
sudo systemctl restart nginx
# 或
sudo systemctl restart openresty
```

### 问题3：浏览器阻止 Cookie

**症状**：
- Cookie 在某些浏览器中正常工作
- 在其他浏览器中无法工作

**解决方案**：

#### Chrome/Edge

1. 打开设置
2. 搜索 "Cookie"
3. 进入 "隐私和安全" → "第三方 Cookie"
4. 设置为 "允许所有 Cookie" 或添加域名到允许列表
5. 清除 Cookie 后重试

#### Firefox

1. 打开设置
2. 搜索 "Cookie"
3. 进入 "隐私与安全" → "Cookie 和网站数据"
4. 设置为 "允许所有 Cookie" 或添加域名到例外
5. 清除 Cookie 后重试

#### Safari

1. 打开设置
2. 进入 "隐私"
3. 取消勾选 "阻止所有 Cookie"
4. 清除 Cookie 后重试

### 问题4：Cookie Domain 配置错误

**症状**：
- Cookie 设置成功
- 但访问某些子域名时 Cookie 未发送

**解决方案**：

#### 检查当前配置

```bash
cat .env | grep COOKIE_DOMAIN
```

#### 修复配置

**如果主域名是 example.com**：
```bash
COOKIE_DOMAIN=.example.com
```

**如果使用子域名访问**：
```bash
# 如果通过 admin.example.com 访问
COOKIE_DOMAIN=.example.com

# 如果通过 localhost 访问，留空
# COOKIE_DOMAIN=
```

#### 重启服务

```bash
docker-compose restart web
```

### 问题5：SameSite 属性导致跨域问题

**症状**：
- 同域请求正常工作
- 跨域请求时 Cookie 未发送

**解决方案**：

#### 修改 SameSite 设置

编辑 `src/app/api/auth/login/route.ts`：

```javascript
cookieStore.set('admin_session', user.id, {
  httpOnly: true,
  secure: cookieSecure,
  sameSite: 'none',  // 修改为 'none'
  maxAge: 60 * 60 * 24,
  path: '/',
  domain: cookieDomain,
});
```

**注意**：`sameSite: 'none'` 必须配合 `secure: true` 使用，只能在 HTTPS 下工作。

#### 重启服务

```bash
docker-compose restart web
```

## 完整修复流程

### 场景1：HTTPS 环境

```bash
# 1. 检查当前配置
cat .env | grep COOKIE

# 2. 确保 HTTPS 配置正确
echo "COOKIE_SECURE=true" >> .env
echo "COOKIE_DOMAIN=.your-domain.com" >> .env

# 3. 重启服务
docker-compose restart web

# 4. 运行 Cookie 追踪测试
bash scripts/test-cookie-flow.sh https://your-domain.com

# 5. 如果测试通过，清除浏览器 Cookie 后重新登录
# Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）

# 6. 访问管理后台测试
# https://your-domain.com/admin
```

### 场景2：HTTP 环境

```bash
# 1. 检查当前配置
cat .env | grep COOKIE

# 2. 确保 HTTP 配置正确
echo "COOKIE_SECURE=false" >> .env
# COOKIE_DOMAIN 可以留空

# 3. 重启服务
docker-compose restart web

# 4. 运行 Cookie 追踪测试
bash scripts/test-cookie-flow.sh http://your-domain.com

# 5. 如果测试通过，清除浏览器 Cookie 后重新登录
# Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）

# 6. 访问管理后台测试
# http://your-domain.com/admin
```

### 场景3：使用反向代理

```bash
# 1. 检查后端是否正常
curl -i http://localhost:5000/api/auth/me

# 2. 检查反向代理是否正常
curl -i https://your-domain.com/api/auth/me

# 3. 如果后端正常但代理失败
# 检查 Nginx/OpenResty 配置

# 4. 确保 Nginx 配置包含：
# proxy_set_header Cookie $http_cookie;
# proxy_cookie_path / /;

# 5. 重启 Nginx
sudo systemctl restart nginx

# 6. 运行 Cookie 追踪测试
bash scripts/test-cookie-flow.sh https://your-domain.com
```

## 手动测试 Cookie 传递

### 测试1：直接访问后端

```bash
# 1. 登录
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -c cookies.txt

# 2. 检查 Cookie
cat cookies.txt

# 3. 测试会话验证
curl http://localhost:5000/api/auth/me -b cookies.txt
```

### 测试2：通过反向代理

```bash
# 1. 登录
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -c cookies.txt

# 2. 检查 Cookie
cat cookies.txt

# 3. 测试会话验证
curl https://your-domain.com/api/auth/me -b cookies.txt
```

### 测试3：浏览器开发者工具

1. 打开浏览器开发者工具（F12）
2. 进入 Network 标签
3. 登录账号
4. 查看 `/api/auth/login` 请求的 Response Headers
5. 确认有 `set-cookie` 字段
6. 查看 `/api/auth/me` 请求的 Request Headers
7. 确认有 `Cookie` 字段

## 环境变量配置参考

### 完整的 .env 配置

```bash
# ================================
# Cookie 配置（关键！）
# ================================
# HTTPS 环境
COOKIE_SECURE=true
COOKIE_DOMAIN=.your-domain.com

# HTTP 环境
# COOKIE_SECURE=false
# COOKIE_DOMAIN=

# ================================
# 其他配置
# ================================
NODE_ENV=production
PORT=5000
NEXT_PUBLIC_SITE_URL=https://your-domain.com

# ================================
# 数据库配置
# ================================
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_secure_password
PG_SSL=false
```

## Nginx/OpenResty 配置示例

### 完整的 Nginx 配置

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL 证书
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;

    # SSL 配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # 反向代理配置
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;

        # 传递客户端信息
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        # Cookie 传递配置（关键！）
        proxy_set_header Cookie $http_cookie;
        proxy_cookie_path / /;

        # 超时配置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 健康检查
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}

# HTTP 重定向到 HTTPS
server {
    listen 80;
    server_name your-domain.com;

    return 301 https://$server_name$request_uri;
}
```

## 预防措施

1. **使用 HTTPS**：生产环境务必使用 HTTPS
2. **正确配置 Cookie**：根据协议设置正确的 Cookie 配置
3. **测试 Cookie 传递**：定期运行 Cookie 追踪脚本测试
4. **检查反向代理**：确保反向代理正确转发 Cookie
5. **浏览器兼容性**：测试不同浏览器的 Cookie 行为

## 需要更多帮助？

如果以上方法都无法解决问题，请提供：

1. **Cookie 追踪测试输出**：
   ```bash
   bash scripts/test-cookie-flow.sh https://your-domain.com
   ```

2. **环境变量配置**：
   ```bash
   cat .env | grep -E "(COOKIE|NODE_ENV)"
   ```

3. **Nginx/OpenResty 配置**：
   ```bash
   cat /etc/nginx/conf.d/your-domain.conf
   ```

4. **浏览器网络请求详情**：
   - F12 → Network
   - 登录和访问 `/api/auth/me` 的完整请求头

5. **Cookie 文件内容**：
   ```bash
   # 登录后检查
   curl -X POST https://your-domain.com/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}' -c cookies.txt
   cat cookies.txt
   ```
