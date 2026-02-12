# Cookie 值不匹配问题完整解决方案

## 问题描述

诊断工具显示：**"Cookie 值不匹配"**

这意味着：
- ✅ Cookie 在浏览器中存在
- ✅ Cookie 在服务器端被设置
- ❌ 但服务器端读取的 Cookie 值与浏览器发送的值不同
- ❌ 导致会话验证失败

## 根本原因

这是一个 **Cookie 缓存问题**，通常由以下原因导致：

1. **浏览器缓存了旧的 Cookie** - 之前登录产生的 Cookie 仍在浏览器中
2. **用户 ID 已被重置** - 服务器端用户 ID 发生变化，但浏览器仍使用旧 ID
3. **Cookie 过期时间设置不正确** - Cookie 过期后仍在使用
4. **多标签页/多窗口** - 不同标签页使用了不同的会话

## 快速解决方案

### 方案1：使用强制重置脚本（推荐）

```bash
# 1. 添加执行权限
chmod +x scripts/force-reset-cookie.sh

# 2. 运行重置脚本（替换为您的域名）
bash scripts/force-reset-cookie.sh https://your-domain.com
```

这个脚本会自动执行：
1. ✅ 显示当前 Cookie 状态
2. ✅ 清除服务器端 Cookie
3. ✅ 重新登录，获取新的 Cookie
4. ✅ 验证新 Cookie 是否正常工作
5. ✅ 提供下一步操作指引

### 方案2：手动清除并重新登录

#### 步骤1：清除服务器端 Cookie

```bash
# 使用 API 清除
curl -X POST https://your-domain.com/api/debug/cookie-tracker \
  -H "Content-Type: application/json" \
  -d '{"action":"clear-all"}'
```

#### 步骤2：清除浏览器 Cookie

**Chrome/Edge**:
1. 按 Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）
2. 选择"Cookie 和其他网站数据"
3. 时间范围选择"全部时间"
4. 点击"清除数据"

**Firefox**:
1. 按 Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）
2. 选择"Cookie"
3. 时间范围选择"全部时间"
4. 点击"立即清除"

**Safari**:
1. 打开菜单 → Safari → 偏好设置
2. 进入"隐私"标签
3. 点击"管理网站数据"
4. 搜索您的域名
5. 点击"移除"

#### 步骤3：重新登录

访问 `https://your-domain.com/admin/login`
- 用户名：`admin`
- 密码：`admin123`

#### 步骤4：验证登录

访问 `/debug/auth` 页面，确认：
- 认证状态显示"已登录"
- Cookie 信息正常

### 方案3：重置管理员账号

如果上述方法无效，可能是用户 ID 发生了变化，需要重置管理员账号：

```bash
# 1. 运行创建管理员脚本
bash scripts/create-admin.sh

# 2. 或者使用自定义参数
bash scripts/create-admin.sh \
  --username=admin \
  --password=new_secure_password \
  --email=admin@your-domain.com

# 3. 使用新账号登录
```

## 详细排查流程

### 流程1：检查 Cookie 过期时间

访问以下 API 检查 Cookie 是否过期：

```bash
curl https://your-domain.com/api/debug/cookie-expiry
```

查看返回信息：
- `isExpired: true` - Cookie 已过期，需要重新登录
- `remainingTime` - 剩余有效时间
- `age` - Cookie 已存在的时间

如果 Cookie 已过期：
```bash
# 清除浏览器 Cookie
# Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）

# 重新登录
```

### 流程2：检查服务器时间

```bash
# 检查服务器时间
curl -X POST https://your-domain.com/api/debug/cookie-expiry \
  -H "Content-Type: application/json" \
  -d '{"action":"check-server-time"}'

# 检查本地时间
date
```

如果服务器时间不正确：
```bash
# 同步时间
sudo ntpdate -u pool.ntp.org
# 或
sudo systemctl restart systemd-timesyncd
```

### 流程3：检查数据库中的用户 ID

```bash
# 查询当前用户 ID
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "SELECT id, username, email, created_at FROM users WHERE username = 'admin';"
```

如果用户 ID 与 Cookie 中的值不匹配：
```bash
# 1. 清除浏览器 Cookie
# 2. 重新登录，获取新的 Cookie
# 3. 或者重置管理员账号
bash scripts/create-admin.sh
```

## 预防措施

### 1. 使用正确的 Cookie 过期时间

确保 Cookie 过期时间设置合理：

```javascript
// src/app/api/auth/login/route.ts
cookieStore.set('admin_session', user.id, {
  httpOnly: true,
  secure: cookieSecure,
  sameSite: 'lax',
  maxAge: 60 * 60 * 24, // 24 小时
  path: '/',
  domain: cookieDomain,
});
```

### 2. 实现 Cookie 自动刷新

在用户活动时自动刷新 Cookie：

```javascript
// src/app/api/auth/refresh/route.ts
export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('admin_session')?.value;

  if (!sessionId) {
    return NextResponse.json(
      { success: false, error: '未登录' },
      { status: 401 }
    );
  }

  // 验证用户
  const db = await getDb();
  const userResult = await db
    .select()
    .from(users)
    .where(eq(users.id, sessionId))
    .limit(1);

  if (userResult.length === 0) {
    return NextResponse.json(
      { success: false, error: '用户不存在' },
      { status: 401 }
    );
  }

  // 刷新 Cookie
  cookieStore.set('admin_session', sessionId, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24,
    path: '/',
    domain: cookieDomain,
  });

  return NextResponse.json({
    success: true,
    message: '会话已刷新',
  });
}
```

### 3. 实现单设备登录限制

防止多个设备同时使用同一账号：

```javascript
// 在用户表中添加 session_token 字段
// 登录时生成新的 session_token
// 每次请求时验证 session_token

const sessionToken = generateSessionToken();
await db.update(users)
  .set({ sessionToken })
  .where(eq(users.id, userId));

cookieStore.set('admin_session', sessionToken, { ... });
```

### 4. 定期清理过期会话

```javascript
// 创建定时任务清理过期会话
// src/scripts/cleanup-expired-sessions.js
import { getDb } from 'coze-coding-dev-sdk';
import { users } from '@/storage/database/shared/schema';
import { eq } from 'drizzle-orm';

export async function cleanupExpiredSessions() {
  const db = await getDb();

  // 清理超过 7 天未登录的用户会话
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  await db
    .update(users)
    .set({ sessionToken: null })
    .where(eq(users.lastLoginAt, sevenDaysAgo));

  console.log('已清理过期会话');
}
```

## 完整重置流程

### 场景1：浏览器缓存旧 Cookie

```bash
# 1. 使用强制重置脚本
bash scripts/force-reset-cookie.sh https://your-domain.com

# 2. 清除浏览器 Cookie
# Ctrl+Shift+Delete（Windows）或 Cmd+Shift+Delete（Mac）

# 3. 刷新浏览器页面

# 4. 重新登录
# https://your-domain.com/admin/login

# 5. 验证登录
# 访问 /debug/auth 页面
```

### 场景2：用户 ID 发生变化

```bash
# 1. 重置管理员账号
bash scripts/create-admin.sh

# 2. 清除浏览器 Cookie
# Ctrl+Shift+Delete

# 3. 使用新账号登录

# 4. 验证登录
```

### 场景3：Cookie 过期

```bash
# 1. 检查 Cookie 是否过期
curl https://your-domain.com/api/debug/cookie-expiry

# 2. 如果过期，清除浏览器 Cookie
# Ctrl+Shift+Delete

# 3. 重新登录

# 4. 验证登录
```

### 场景4：多标签页冲突

```bash
# 1. 关闭所有标签页和窗口

# 2. 清除浏览器 Cookie
# Ctrl+Shift+Delete

# 3. 打开一个新的标签页

# 4. 重新登录

# 5. 验证登录
```

## 验证修复

### 方法1：使用 Cookie 追踪脚本

```bash
bash scripts/test-cookie-flow-simple.sh https://your-domain.com
```

应该看到：
- ✅ 登录成功
- ✅ Cookie 文件中包含 admin_session
- ✅ 会话验证成功

### 方法2：使用诊断页面

访问 `/debug/auth` 页面，确认：
- ✅ 认证状态显示"已登录"
- ✅ Cookie 信息正常
- ✅ 用户信息正确

### 方法3：手动测试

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

应该返回用户信息，而不是错误。

## 常见问题

### Q1: 为什么会 Cookie 值不匹配？

A: 通常是因为：
1. 浏览器缓存了旧的 Cookie
2. 服务器端用户 ID 发生变化
3. Cookie 过期后仍在使用
4. 多个标签页使用了不同的会话

### Q2: 清除浏览器 Cookie 后还是无法登录？

A: 可能的原因：
1. 服务器端 Cookie 未清除 → 运行强制重置脚本
2. 管理员账号不存在 → 运行 `bash scripts/create-admin.sh`
3. Cookie 配置错误 → 检查 `.env` 文件

### Q3: 如何避免 Cookie 值不匹配？

A: 预防措施：
1. 不要在多个标签页/设备同时登录
2. 定期清理浏览器缓存
3. 使用合理的 Cookie 过期时间
4. 实现会话自动刷新机制

### Q4: 重置脚本失败了怎么办？

A: 检查：
1. 服务器是否运行正常
2. 数据库连接是否正常
3. 网络连接是否正常
4. 查看服务器日志：`docker-compose logs --tail=50 web`

## 需要更多帮助？

如果以上方法都无法解决问题，请提供：

1. **强制重置脚本的输出**：
   ```bash
   bash scripts/force-reset-cookie.sh https://your-domain.com
   ```

2. **Cookie 过期时间检查**：
   ```bash
   curl https://your-domain.com/api/debug/cookie-expiry
   ```

3. **数据库用户信息**：
   ```bash
   docker-compose exec db psql -U saibosc_user -d website_sbsc \
     -c "SELECT id, username, email, created_at FROM users WHERE username = 'admin';"
   ```

4. **浏览器 Cookie 详情**：
   - F12 → Application → Cookies
   - 截图显示 admin_session Cookie 的所有属性

5. **服务器日志**：
   ```bash
   docker-compose logs --tail=50 web
   ```
