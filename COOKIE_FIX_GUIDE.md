# Cookie 未设置问题修复指南

## 问题描述

登录 API 返回成功，但提示 "Cookie 可能未设置"。

## 快速诊断

访问以下页面进行详细诊断：
```
https://your-domain.com/debug/cookies
```

或使用 API：
```bash
curl -i http://localhost:5000/api/debug/cookies
```

## 修复方案

### 方案1：修复 Cookie Secure 配置（最常见）

**问题**：HTTPS/HTTP 与 Cookie Secure 属性不匹配

#### 检查当前配置

1. 打开浏览器，访问 `https://your-domain.com/debug/cookies`
2. 查看 "环境配置" 部分
3. 检查 `COOKIE_SECURE` 的值

#### 如果使用 HTTPS（推荐）

在 `.env` 文件中设置：
```bash
COOKIE_SECURE=true
COOKIE_DOMAIN=.your-domain.com
```

#### 如果使用 HTTP（不推荐）

在 `.env` 文件中设置：
```bash
COOKIE_SECURE=false
# COOKIE_DOMAIN 可以留空
```

#### 重启服务

```bash
docker-compose restart web
```

#### 验证

1. 清除浏览器 Cookie
2. 重新登录
3. 访问 `/debug/cookies` 页面检查

---

### 方案2：移除 Cookie Domain 限制

**问题**：Cookie Domain 与实际域名不匹配

#### 临时禁用 Cookie Domain

在 `.env` 文件中：
```bash
# 注释掉或删除这一行
# COOKIE_DOMAIN=.your-domain.com
```

#### 重启服务

```bash
docker-compose restart web
```

#### 验证

清除 Cookie 后重新登录

---

### 方案3：修改 SameSite 设置

**问题**：跨子域名访问时 SameSite 限制导致 Cookie 不生效

#### 修改登录 API

编辑 `src/app/api/auth/login/route.ts`：

```javascript
// 修改 sameSite 为 'none'（仅在 HTTPS 下有效）
cookieStore.set('admin_session', user.id, {
  httpOnly: true,
  secure: true,  // sameSite: 'none' 必须配合 secure: true
  sameSite: 'none',
  maxAge: 60 * 60 * 24,
  path: '/',
});
```

**注意**：`sameSite: 'none'` 必须配合 `secure: true` 使用，只能在 HTTPS 下工作。

#### 重启服务

```bash
docker-compose restart web
```

---

### 方案4：使用简化 Cookie 设置（推荐用于快速修复）

**问题**：Cookie 配置过于复杂，导致兼容性问题

#### 修改登录 API

编辑 `src/app/api/auth/login/route.ts`：

```javascript
// 使用最简单的 Cookie 设置
cookieStore.set('admin_session', user.id, {
  httpOnly: true,
  secure: false,  // 暂时禁用 secure
  sameSite: 'lax',
  maxAge: 60 * 60 * 24,
  path: '/',
});
```

#### 重启服务

```bash
docker-compose restart web
```

#### 测试登录

清除 Cookie 后重新登录。如果成功，说明是 secure 或 domain 配置问题。

---

### 方案5：检查 Nginx/OpenResty 配置

**问题**：反向代理未正确转发 Cookie

#### 检查 Nginx 配置

确保 Nginx 配置中包含以下内容：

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

        # 关键：确保 Cookie 可以正确传递
        proxy_cookie_path / /;
    }
}
```

#### 重启 Nginx

```bash
sudo systemctl restart nginx
# 或
sudo systemctl restart openresty
```

---

### 方案6：检查浏览器设置

**问题**：浏览器阻止了 Cookie

#### Chrome

1. 打开设置
2. 搜索 "Cookie"
3. 进入 "隐私和安全" → "第三方 Cookie"
4. 确保未设置为 "阻止所有第三方 Cookie"
5. 将您的域名添加到 "允许" 列表

#### Firefox

1. 打开设置
2. 搜索 "Cookie"
3. 进入 "隐私与安全" → "Cookie 和网站数据"
4. 确保未设置为 "阻止所有 Cookie"
5. 将您的域名添加到 "例外"

#### Safari

1. 打开设置
2. 进入 "隐私"
3. 取消勾选 "阻止所有 Cookie"

---

### 方案7：清除浏览器缓存和 Cookie

#### 手动清除

1. 按 Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）
2. 选择 "Cookie 和其他网站数据"
3. 时间范围选择 "全部时间"
4. 点击 "清除数据"

#### 使用诊断工具

访问 `/debug/cookies` 页面，点击 "清除所有 Cookie" 按钮。

---

### 方案8：检查服务器时间

**问题**：服务器时间不正确，导致 Cookie 过期时间计算错误

#### 检查服务器时间

```bash
date
```

#### 如果时间不正确

```bash
# 设置时区
timedatectl set-timezone Asia/Shanghai

# 同步时间
ntpdate -u pool.ntp.org
# 或
systemctl restart systemd-timesyncd
```

---

## 分步排查流程

### 第1步：访问诊断页面

访问 `https://your-domain.com/debug/cookies`，查看诊断信息。

### 第2步：检查配置

重点关注：
- `COOKIE_SECURE` 是否与 HTTPS/HTTP 匹配
- `COOKIE_DOMAIN` 是否与域名匹配
- `admin_session` Cookie 是否存在

### 第3步：应用修复方案

根据诊断建议，选择相应的修复方案：
- 如果是 HTTPS/HTTP 不匹配 → 方案1
- 如果是 Domain 不匹配 → 方案2
- 如果是跨子域名问题 → 方案3
- 如果配置复杂 → 方案4

### 第4步：清除 Cookie

使用诊断工具或手动清除浏览器 Cookie。

### 第5步：重新测试

1. 访问登录页面
2. 输入用户名和密码
3. 登录后访问 `/debug/cookies` 检查
4. 确认 `admin_session` Cookie 存在

### 第6步：测试实际登录

访问 `/admin`，确认可以正常登录。

---

## 常见错误信息及解决方案

### 错误1："使用 HTTPS 但 COOKIE_SECURE 未设置为 true"

**解决方案**：
```bash
# 在 .env 中设置
COOKIE_SECURE=true
```

### 错误2："使用 HTTP 但 COOKIE_SECURE 设置为 true"

**解决方案**：
```bash
# 在 .env 中设置
COOKIE_SECURE=false
```

### 错误3："COOKIE_DOMAIN 与当前域名不匹配"

**解决方案**：
```bash
# 方法1：修改 COOKIE_DOMAIN
COOKIE_DOMAIN=.your-domain.com

# 方法2：移除 COOKIE_DOMAIN
# COOKIE_DOMAIN=
```

### 错误4："admin_session Cookie 不存在"

**解决方案**：
1. 清除浏览器缓存和 Cookie
2. 检查浏览器是否允许 Cookie
3. 重新登录
4. 如果仍然失败，尝试方案4（简化 Cookie 设置）

---

## 快速修复脚本

创建以下脚本 `fix-cookie.sh`：

```bash
#!/bin/bash

echo "Cookie 修复脚本"
echo "================"

# 检查是否使用 HTTPS
read -p "您的网站使用 HTTPS 吗？ (y/n): " use_https

if [ "$use_https" = "y" ]; then
    # HTTPS 配置
    echo "配置 HTTPS Cookie 设置..."

    # 检查 .env 文件
    if [ -f ".env" ]; then
        # 更新或添加 COOKIE_SECURE
        if grep -q "^COOKIE_SECURE=" .env; then
            sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE=true/' .env
        else
            echo "COOKIE_SECURE=true" >> .env
        fi

        # 更新或添加 COOKIE_DOMAIN
        read -p "请输入您的域名（例如 saibosc.com）: " domain
        if grep -q "^COOKIE_DOMAIN=" .env; then
            sed -i "s/^COOKIE_DOMAIN=.*/COOKIE_DOMAIN=.$domain/" .env
        else
            echo "COOKIE_DOMAIN=.$domain" >> .env
        fi

        echo "✅ 已更新 .env 文件"
    else
        echo "❌ 未找到 .env 文件"
        exit 1
    fi
else
    # HTTP 配置
    echo "配置 HTTP Cookie 设置..."

    if [ -f ".env" ]; then
        # 更新或添加 COOKIE_SECURE
        if grep -q "^COOKIE_SECURE=" .env; then
            sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE=false/' .env
        else
            echo "COOKIE_SECURE=false" >> .env
        fi

        # 移除 COOKIE_DOMAIN
        sed -i '/^COOKIE_DOMAIN=/d' .env

        echo "✅ 已更新 .env 文件"
    else
        echo "❌ 未找到 .env 文件"
        exit 1
    fi
fi

# 重启服务
echo ""
read -p "是否重启服务？ (y/n): " restart_service
if [ "$restart_service" = "y" ]; then
    echo "正在重启服务..."
    docker-compose restart web
    echo "✅ 服务已重启"
fi

echo ""
echo "修复完成！请执行以下步骤："
echo "1. 清除浏览器 Cookie 和缓存"
echo "2. 访问登录页面"
echo "3. 重新登录"
echo "4. 如果还有问题，访问 /debug/cookies 诊断"
```

使用方法：
```bash
chmod +x fix-cookie.sh
./fix-cookie.sh
```

---

## 预防措施

1. **使用 HTTPS**：生产环境务必使用 HTTPS
2. **正确配置 Cookie**：根据 HTTPS/HTTP 设置正确的 Cookie 配置
3. **定期检查**：定期访问 `/debug/cookies` 检查配置
4. **监控日志**：关注登录相关日志
5. **备份配置**：定期备份 `.env` 文件

---

## 需要更多帮助？

如果以上方案都无法解决问题，请提供：

1. 访问 `/debug/cookies` 页面的截图
2. `.env` 文件内容（去掉敏感信息）
3. 浏览器开发者工具中 Cookie 的详细信息（Application → Cookies）
4. 服务器日志：`docker-compose logs --tail=50 web`
