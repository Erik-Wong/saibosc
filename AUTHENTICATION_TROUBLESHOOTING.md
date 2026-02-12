# "未登录"错误完整排查指南

## 问题描述

登录后访问 API 时返回 `{"success":false,"error":"未登录"}`。

## 问题分析

这个错误说明：
1. ✅ 登录 API 返回成功
2. ❌ 但后续请求时，服务器没有收到 `admin_session` Cookie
3. ❌ 或者收到了 Cookie，但无法匹配到用户

## 快速诊断

访问以下页面进行详细诊断：
```
https://your-domain.com/debug/auth
```

## 诊断步骤

### 步骤1：检查管理员账号

访问 `/debug/auth` 页面，查看"用户信息"部分：

**如果没有管理员用户**：
```bash
# 创建管理员账号
bash scripts/create-admin.sh
```

**如果有管理员用户但状态为"禁用"**：
```bash
# 启用用户
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "UPDATE users SET is_active = true WHERE username = 'admin';"
```

### 步骤2：检查 Cookie

查看"Cookie 信息"部分：

**如果没有 admin_session Cookie**：
- 可能原因：Cookie 未被保存
- 解决方案：参考 [Cookie 修复指南](./COOKIE_FIX_GUIDE.md)

**如果有 Cookie 但请求头中无 Cookie**：
- 可能原因：Cookie 配置错误（Secure、Domain）
- 解决方案：检查 `.env` 配置

### 步骤3：检查认证状态

查看"认证状态"部分：

**如果显示"未登录"但存在 Cookie**：
- 可能原因：Cookie 值不匹配用户 ID
- 解决方案：清除 Cookie 后重新登录

## 常见问题和解决方案

### 问题1：管理员账号不存在

**症状**：`/debug/auth` 页面显示"未找到管理员用户"

**解决方案**：
```bash
# 1. 进入项目目录
cd /path/to/your/project

# 2. 创建管理员账号
bash scripts/create-admin.sh

# 3. 验证账号
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "SELECT username, email, is_active FROM users WHERE username = 'admin';"
```

### 问题2：Cookie 未被保存

**症状**：登录成功后，浏览器没有保存 Cookie

**解决方案**：

#### 方法1：检查 HTTPS/HTTP 配置

访问 `/debug/cookies` 页面，查看诊断建议。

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

重启服务：
```bash
docker-compose restart web
```

#### 方法2：检查浏览器设置

1. 打开浏览器设置
2. 允许使用 Cookie
3. 清除浏览器缓存后重试

#### 方法3：禁用 Cookie Domain（临时测试）

```bash
# .env 文件
# COOKIE_DOMAIN=
```

重启服务后测试。

### 问题3：Cookie 存在但未发送

**症状**：`/debug/auth` 页面显示有 Cookie，但"请求头 Cookie"为空

**原因**：Cookie 配置不正确，导致浏览器不发送 Cookie

**解决方案**：

#### 检查 Cookie 配置

```bash
# 查看 Cookie 配置
cat .env | grep COOKIE
```

#### 可能的问题

1. **Secure 属性不匹配**
   - 如果使用 HTTP，但 `COOKIE_SECURE=true`，Cookie 无法通过 HTTP 传输
   - 解决：设置 `COOKIE_SECURE=false`

2. **Domain 不匹配**
   - 如果 `COOKIE_DOMAIN=.example.com`，但实际域名是 `test.com`
   - 解决：修改 `COOKIE_DOMAIN` 或留空

3. **SameSite 限制**
   - 如果跨子域名访问，`sameSite: 'lax'` 可能导致问题
   - 解决：暂时使用 `sameSite: 'none'`（需要 HTTPS）

### 问题4：Cookie 值不匹配用户

**症状**：
- 存在 `admin_session` Cookie
- 但无法匹配到用户
- 显示"会话 ID 不匹配任何用户"

**原因**：
- 用户 ID 已被删除或更改
- Cookie 值被篡改
- Cookie 过期后重用了旧值

**解决方案**：

#### 方法1：清除 Cookie 并重新登录

1. 访问 `/debug/auth` 页面
2. 点击"清除会话"按钮
3. 或手动清除浏览器 Cookie
4. 重新登录

#### 方法2：重置用户数据

```bash
# 删除所有用户（谨慎！）
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "DELETE FROM users;"

# 重新创建管理员账号
bash scripts/create-admin.sh
```

### 问题5：用户被禁用

**症状**：管理员账号存在但状态为"禁用"

**解决方案**：
```bash
# 启用用户
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "UPDATE users SET is_active = true WHERE username = 'admin';"
```

## 完整修复流程

### 场景1：首次部署，没有管理员账号

```bash
# 1. 确认服务正在运行
docker-compose ps

# 2. 创建管理员账号
bash scripts/create-admin.sh

# 3. 访问诊断页面
# https://your-domain.com/debug/auth

# 4. 测试登录
# https://your-domain.com/admin/login

# 5. 如果登录后仍提示"未登录"
# 访问 /debug/cookies 诊断 Cookie 配置
```

### 场景2：管理员账号存在但无法登录

```bash
# 1. 访问诊断页面
# https://your-domain.com/debug/auth

# 2. 检查用户状态
# - 用户是否存在？
# - 用户是否被禁用？

# 3. 如果用户被禁用，启用用户
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "UPDATE users SET is_active = true WHERE username = 'admin';"

# 4. 重置密码（如果忘记密码）
bash scripts/create-admin.sh --username=admin --password=new_password

# 5. 清除浏览器 Cookie
# Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）

# 6. 重新登录
```

### 场景3：登录成功但提示"未登录"

```bash
# 1. 访问诊断页面
# https://your-domain.com/debug/auth

# 2. 检查 Cookie
# - 是否存在 admin_session Cookie？
# - 请求头中是否有 Cookie？

# 3. 如果没有 Cookie
# 访问 /debug/cookies 诊断 Cookie 配置

# 4. 如果有 Cookie 但请求头中无 Cookie
# 检查 .env 文件中的 COOKIE_SECURE 和 COOKIE_DOMAIN 配置

# 5. 修复配置后重启服务
docker-compose restart web

# 6. 清除浏览器 Cookie 后重新登录
```

## 使用诊断工具

### /debug/auth 功能

**访问地址**：`https://your-domain.com/debug/auth`

**功能**：
- 📊 查看认证状态
- 🍪 查看 Cookie 信息
- 👥 查看用户信息
- ⚙️ 查看环境配置
- 🌐 查看请求信息
- 🧪 测试登录功能
- 🗑️ 清除会话

### /debug/cookies 功能

**访问地址**：`https://your-domain.com/debug/cookies`

**功能**：
- 📊 诊断 Cookie 配置
- 🧪 测试 Cookie 设置
- 🗑️ 清除 Cookie
- 💡 提供修复建议

## 环境变量配置示例

### HTTPS 配置（推荐）

```bash
# .env 文件
NODE_ENV=production

# Cookie 配置
COOKIE_SECURE=true
COOKIE_DOMAIN=.your-domain.com

# 数据库配置
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_secure_password
PG_SSL=false

# 应用配置
PORT=5000
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

### HTTP 配置（不推荐）

```bash
# .env 文件
NODE_ENV=production

# Cookie 配置
COOKIE_SECURE=false
# COOKIE_DOMAIN 可以留空

# 其他配置同上
```

## 验证修复

### 1. 验证管理员账号

```bash
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "SELECT username, email, role, is_active FROM users WHERE username = 'admin';"
```

### 2. 测试登录 API

```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -i http://localhost:5000/api/auth/login
```

应该返回 200 和 `{"success":true,...}`

### 3. 测试会话验证

```bash
# 使用登录时返回的 Cookie
curl -H "Cookie: admin_session=YOUR_SESSION_ID" \
  http://localhost:5000/api/auth/me
```

应该返回 200 和用户信息

### 4. 浏览器测试

1. 访问 `/debug/auth` 页面
2. 使用"测试登录"功能
3. 刷新页面，查看认证状态

## 预防措施

1. **定期检查管理员账号**：确保账号存在且激活
2. **修改默认密码**：首次登录后立即修改
3. **使用强密码**：至少 12 位，包含大小写字母、数字和特殊字符
4. **启用 HTTPS**：生产环境必须使用 HTTPS
5. **正确配置 Cookie**：根据 HTTPS/HTTP 设置正确的 Cookie 配置
6. **定期清理会话**：定期清除过期的会话

## 需要更多帮助？

如果以上方法都无法解决问题，请提供：

1. **诊断页面截图**：访问 `/debug/auth` 和 `/debug/cookies` 的完整页面
2. **环境变量配置**：
   ```bash
   cat .env | grep -E "(COOKIE|NODE_ENV)"
   ```
3. **用户信息**：
   ```bash
   docker-compose exec db psql -U saibosc_user -d website_sbsc \
     -c "SELECT username, email, role, is_active FROM users;"
   ```
4. **浏览器 Cookie 详情**：
   - F12 → Application → Cookies
   - 截图显示 admin_session Cookie 的所有属性
5. **服务器日志**：
   ```bash
   docker-compose logs --tail=50 web
   ```
