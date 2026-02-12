# Cookie 值不匹配问题 - 可视化解决方案

## 🎯 问题描述

Cookie 值不匹配错误发生在浏览器中的 `admin_session` Cookie 值与数据库中的用户 ID 不一致时。

## 🔍 原因分析

1. **Cookie 值被修改**：某些中间件或代理可能修改了 Cookie 值
2. **使用过期的 Cookie**：数据库中的用户 ID 发生变化（如重建数据库），但浏览器仍使用旧 Cookie
3. **浏览器缓存了旧 Cookie**：即使清除 Cookie，浏览器可能仍从缓存中恢复旧值

## ✨ 新解决方案：可视化重置工具

我们已经创建了一个新的可视化页面来帮助您诊断和解决此问题：

**访问地址**：`https://你的域名/reset-cookie`

### 页面功能

1. **显示数据库中的管理员用户 ID**
   - 显示当前数据库中的管理员账号信息
   - 包括用户 ID、用户名、邮箱、状态和创建时间
   - 一键复制用户 ID

2. **显示浏览器中的 Cookie 值**
   - 显示当前浏览器中保存的 `admin_session` Cookie 值
   - 自动检查是否与用户 ID 匹配
   - 显示匹配状态（✓ 匹配 / ✗ 不匹配）

3. **一键清除服务器端 Cookie**
   - 提供按钮直接清除服务器端的旧 Cookie
   - 避免手动执行 Shell 命令

4. **分步指引**
   - 提供清晰的 4 步解决方案
   - 每一步都有详细说明和操作按钮

## 📋 使用步骤

### 方法一：使用可视化工具（推荐）

1. **访问重置工具页面**
   ```
   https://你的域名/reset-cookie
   ```

2. **查看当前状态**
   - 页面会自动加载用户信息和 Cookie 状态
   - 检查是否显示"Cookie 值不匹配"

3. **按顺序执行 4 个步骤**
   - **步骤 1**：清除浏览器 Cookie
     - 按 F12 打开开发者工具
     - 进入 Application → Cookies
     - 删除所有 Cookie

   - **步骤 2**：关闭所有浏览器窗口
     - 完全关闭，不要只关闭标签页

   - **步骤 3**：清除服务器端 Cookie
     - 点击"清除服务器端 Cookie"按钮
     - 等待显示"已清除"

   - **步骤 4**：重新登录
     - 点击"前往登录页面"按钮
     - 使用 admin / admin123 登录

4. **验证登录状态**
   - 登录成功后，访问 `/admin` 应该能正常进入
   - 如果还有问题，回到重置工具页面刷新查看状态

### 方法二：使用命令行（备用）

如果可视化工具无法访问，可以使用以下命令：

```bash
# 1. 检查当前用户 ID
bash scripts/check-user-id.sh

# 2. 清除服务器端 Cookie
bash scripts/force-reset-cookie.sh

# 3. 手动清除浏览器 Cookie
# 按 F12 → Application → Cookies → 删除所有

# 4. 重新登录
```

## 🔧 技术细节

### Cookie 验证逻辑

```typescript
// 1. 从数据库获取用户信息
const user = await db.query.users.findFirst({
  where: eq(users.username, username)
});

// 2. 从 Cookie 获取会话 ID
const sessionCookie = request.cookies.get('admin_session');
const sessionId = sessionCookie?.value;

// 3. 验证是否匹配
if (!sessionId || sessionId !== user.id) {
  return new Response('Cookie 值不匹配', { status: 401 });
}
```

### Cookie 配置

```typescript
// 登录时设置 Cookie
response.cookies.set('admin_session', user.id, {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 7, // 7 天
  domain: process.env.COOKIE_DOMAIN || undefined,
  path: '/'
});

// 登出时清除 Cookie
response.cookies.set('admin_session', '', {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: 'lax',
  maxAge: 0,
  domain: process.env.COOKIE_DOMAIN || undefined,
  path: '/'
});
```

## 🎨 页面预览

```
┌─────────────────────────────────────────┐
│         Cookie 重置工具                  │
│       解决 Cookie 值不匹配问题            │
└─────────────────────────────────────────┘

  ⚠️ Cookie 值不匹配，需要重新登录

┌─────────────────────────────────────────┐
│  数据库中的管理员用户 ID                  │
│  这是登录后应该设置的 Cookie 值          │
├─────────────────────────────────────────┤
│  用户 ID: abc123def456...                │
│  用户名: admin                          │
│  邮箱: admin@example.com                │
│  状态: 激活                             │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  浏览器中的 Cookie 值                    │
│  当前浏览器中保存的 admin_session Cookie │
├─────────────────────────────────────────┤
│  Cookie 值: xyz789uvw012...              │
│  状态: ✗ 不匹配                         │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  解决方案                                │
│  请按顺序执行以下步骤                     │
├─────────────────────────────────────────┤
│  1. 清除浏览器 Cookie                   │
│     按 F12 → Application → Cookies       │
│     [查看详细说明]                       │
│                                         │
│  2. 关闭所有浏览器窗口                   │
│     完全关闭，不要只关闭标签页           │
│                                         │
│  3. 清除服务器端 Cookie                  │
│     [清除服务器端 Cookie]                │
│                                         │
│  4. 重新打开浏览器并登录                 │
│     [前往登录页面]                       │
└─────────────────────────────────────────┘

              [刷新状态]
```

## 📊 诊断工具对比

| 工具 | 优点 | 缺点 | 使用场景 |
|------|------|------|----------|
| 可视化重置页面 | 直观、易用、无需命令行 | 需要页面能访问 | 推荐：普通用户 |
| `check-user-id.sh` | 快速、轻量 | 需要命令行 | 备用：技术人员 |
| `debug/auth` 页面 | 详细、功能丰富 | 界面复杂 | 深度诊断 |
| `debug/cookies` 页面 | 全面、详细 | 信息过多 | 开发调试 |

## 🚀 快速解决

如果您现在遇到 Cookie 值不匹配问题，请：

1. 直接访问：`https://你的域名/reset-cookie`
2. 按照 4 个步骤操作
3. 重新登录
4. 完成！

## 📞 如需帮助

如果问题仍然存在：

1. 截图 `/reset-cookie` 页面的状态
2. 检查浏览器控制台是否有错误
3. 查看 `/admin/login` 页面的登录响应
4. 联系技术支持

## 🔐 安全提示

- 确保在 HTTPS 环境下使用
- 不要在公共设备上保存密码
- 定期更换管理员密码
- 及时清理不活跃的会话

## 📝 更新日志

- **2025-01-18**：创建可视化 Cookie 重置工具页面
- **2025-01-18**：添加一键清除服务器端 Cookie 功能
- **2025-01-18**：提供分步解决方案指引
