# 服务器登录问题修复指南

## 问题描述

部署到服务器后，后台管理平台登录失败。这是由于 Cookie 配置不匹配导致的。

## 问题原因

在生产环境中，Cookie 的 `secure` 属性被设置为 `true`，这意味着 Cookie 只能通过 HTTPS 传输。如果服务器配置了 HTTPS，但用户通过 HTTP 访问，或者 Cookie 的 domain 配置不正确，会导致登录失败。

## 解决方案

### 1. 检查服务器 HTTPS 配置

首先确认您的服务器是否已经配置了 HTTPS：

```bash
# 检查 SSL 证书是否配置
curl -I https://your-domain.com
```

如果返回 `HTTP/1.1 200 OK` 和 SSL 相关信息，说明 HTTPS 已配置。

### 2. 配置环境变量

在服务器上的 `.env` 或 `.env.production` 文件中添加以下配置：

```bash
# Cookie Domain（可选，用于跨子域名共享会话）
# 如果您的域名是 saibosc.com，设置为 .saibosc.com 可以在所有子域名共享会话
COOKIE_DOMAIN=.saibosc.com

# Cookie Secure（如果使用 HTTPS，设置为 true）
# 如果服务器配置了 HTTPS，必须设置为 true
# 如果只使用 HTTP，设置为 false 或留空
COOKIE_SECURE=true
```

### 3. 重启服务

修改环境变量后，需要重启服务：

```bash
# 如果使用 Docker Compose
docker-compose restart web

# 或者重启整个服务
docker-compose down
docker-compose up -d
```

### 4. 验证登录

重启后，尝试登录管理后台：

1. 打开浏览器访问 `https://your-domain.com/admin/login`
2. 输入用户名和密码
3. 查看浏览器控制台（F12）的网络请求，确认：
   - 登录 API 返回 200 状态码
   - 响应头中包含 `set-cookie` 字段
   - Cookie 的 `Secure` 属性与您的 HTTPS 配置匹配

### 5. 查看日志排查问题

如果仍然无法登录，查看服务器日志：

```bash
# 查看应用日志
docker-compose logs -f web

# 或者查看日志文件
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

## 常见问题

### Q1: 登录 API 返回成功，但仍然无法访问管理后台？

**原因**: Cookie 没有被浏览器保存或发送。

**解决方法**:
1. 检查浏览器是否允许 Cookie
2. 检查 Cookie 的 domain 配置是否正确
3. 检查 `Secure` 属性是否与 HTTPS 配置匹配
4. 清除浏览器 Cookie 后重试

### Q2: 提示"用户名或密码错误"？

**原因**: 数据库中的用户数据不存在或密码不匹配。

**解决方法**:
1. 确认数据库中是否存在管理员用户
2. 检查密码是否使用正确的 bcrypt 算法加密
3. 使用脚本重置管理员密码：

```bash
# 进入容器
docker-compose exec web sh

# 运行重置密码脚本
pnpm run reset-admin
```

### Q3: Cookie 在本地可以，但在服务器上不行？

**原因**: 服务器的 HTTPS/SSL 配置或 Cookie domain 配置问题。

**解决方法**:
1. 确认服务器使用 HTTPS
2. 如果不使用 HTTPS，设置 `COOKIE_SECURE=false`
3. 检查 `COOKIE_DOMAIN` 是否与域名匹配

### Q4: 如何重置管理员密码？

在服务器上运行以下命令：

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

## 安全建议

1. **修改默认密码**: 首次登录后，立即修改默认密码（admin123）
2. **使用 HTTPS**: 生产环境必须使用 HTTPS
3. **启用 Cookie Secure**: 如果使用 HTTPS，确保 `COOKIE_SECURE=true`
4. **设置 Cookie Domain**: 根据域名正确设置 `COOKIE_DOMAIN`
5. **定期备份**: 定期备份数据库和配置文件

## 测试检查清单

部署完成后，请按以下清单检查：

- [ ] 服务正常运行（`docker-compose ps`）
- [ ] 可以访问首页（`https://your-domain.com`）
- [ ] 可以访问登录页面（`https://your-domain.com/admin/login`）
- [ ] 登录 API 返回 200 状态码
- [ ] 浏览器收到 Cookie（检查 Application -> Cookies）
- [ ] 可以成功登录并访问管理后台
- [ ] 登出功能正常
- [ ] 所有 API 接口正常工作

## 技术支持

如果以上方法都无法解决问题，请提供以下信息：

1. 服务器环境（操作系统、Docker 版本）
2. 环境变量配置（去掉敏感信息）
3. 错误日志（app.log 或 docker-compose logs）
4. 浏览器控制台的网络请求详情
