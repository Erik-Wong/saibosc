# 管理员账号创建指南

## 问题原因

您说得对！问题确实是数据库初始化过程中没有配置账号密码。

**根本原因**：

Docker 的数据库初始化脚本（`docker/postgres/init/init.sql`）只在数据库**第一次创建**时执行。如果：

1. 数据库卷（`postgres_data`）已经存在
2. 或者数据库已经被初始化过
3. 那么初始化脚本就不会再次执行

这意味着：
- 虽然初始化脚本中包含了创建管理员账号的 SQL 语句
- 但如果数据库已经存在，这个语句就不会执行
- 导致管理员账号不存在

## 快速解决方案

### 方案1：使用创建管理员脚本（推荐）

**在服务器上执行以下命令**：

```bash
# 1. 进入项目目录
cd /path/to/your/project

# 2. 给脚本添加执行权限
chmod +x scripts/create-admin.sh

# 3. 运行脚本创建管理员账号
bash scripts/create-admin.sh
```

脚本会：
- ✅ 检查数据库容器是否运行
- ✅ 检查管理员账号是否已存在
- ✅ 如果存在，询问是否重置密码
- ✅ 如果不存在，创建新账号
- ✅ 自动生成 bcrypt 密码哈希
- ✅ 验证账号创建成功

**默认账号信息**：
- 用户名：`admin`
- 密码：`admin123`
- 邮箱：`admin@saibosc.com`

**自定义账号**：
```bash
# 使用自定义参数
bash scripts/create-admin.sh \
  --username=admin \
  --password=your_secure_password \
  --email=admin@your-domain.com
```

### 方案2：手动执行 SQL

如果脚本无法运行，可以手动执行 SQL：

```bash
# 1. 进入数据库容器
docker-compose exec db sh

# 2. 连接到数据库
psql -U saibosc_user -d website_sbsc

# 3. 执行以下 SQL（替换 YOUR_PASSWORD_HASH）
INSERT INTO users (id, username, password, email, role, is_active, created_at)
VALUES (
    gen_random_uuid(),
    'admin',
    '$2b$10$MfSuWaaYRvshp1VJUHTfDeWYw3qD/iADEcSUeBHLqF7V7nHzYfOhi',
    'admin@saibosc.com',
    'admin',
    true,
    NOW()
)
ON CONFLICT (username) DO UPDATE SET
    password = EXCLUDED.password,
    email = EXCLUDED.email;

# 4. 退出
exit
exit
```

**注意**：
- `$2b$10$MfSuWaaYRvshp1VJUHTfDeWYw3qD/iADEcSUeBHLqF7V7nHzYfOhi` 是 `admin123` 的 bcrypt 哈希
- 如果要使用其他密码，需要先生成 bcrypt 哈希

### 方案3：使用 Node.js 脚本

```bash
# 1. 进入应用容器
docker-compose exec app sh

# 2. 运行诊断脚本
node scripts/diagnose-login.js
```

这个脚本会自动：
- 检查管理员账号是否存在
- 如果不存在，自动创建
- 如果密码验证失败，自动重置为 `admin123`

### 方案4：强制重新初始化数据库（慎用）

**警告**：这会删除所有数据！

```bash
# 1. 停止并删除所有容器
docker-compose down

# 2. 删除数据库卷
docker volume rm saibosc-postgres-data

# 3. 重新启动服务
docker-compose up -d

# 4. 等待数据库初始化完成（约30秒）
sleep 30

# 5. 验证管理员账号
docker-compose exec db psql -U saibosc_user -d website_sbsc -c "SELECT username FROM users;"
```

## 验证账号创建

创建账号后，验证是否成功：

```bash
# 查询管理员账号
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "SELECT username, email, role, is_active FROM users WHERE username = 'admin';"
```

应该看到类似输出：
```
 username |        email         | role  | is_active
----------+---------------------+-------+-----------
 admin    | admin@saibosc.com   | admin | t
```

## 测试登录

创建账号后，测试登录：

### 方法1：使用 curl

```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -i http://localhost:5000/api/auth/login
```

应该返回：
```json
{
  "success": true,
  "data": {
    "id": "...",
    "username": "admin",
    "email": "admin@saibosc.com",
    "role": "admin",
    "isActive": true
  }
}
```

### 方法2：浏览器登录

1. 访问 `https://your-domain.com/admin/login`
2. 输入用户名：`admin`
3. 输入密码：`admin123`
4. 点击登录

## 常见问题

### Q1: 脚本执行失败，提示 "容器未运行"

**解决方案**：
```bash
# 启动所有服务
docker-compose up -d

# 等待服务就绪
sleep 10

# 重新运行脚本
bash scripts/create-admin.sh
```

### Q2: 脚本执行失败，提示 "密码哈希生成失败"

**原因**：应用容器未运行或 bcrypt 模块未安装

**解决方案**：
```bash
# 确保应用容器正在运行
docker-compose ps app

# 如果未运行，启动它
docker-compose up -d app

# 重新运行脚本
bash scripts/create-admin.sh
```

### Q3: 创建账号后仍然无法登录

**检查清单**：

1. **确认账号已创建**：
   ```bash
   docker-compose exec db psql -U saibosc_user -d website_sbsc \
     -c "SELECT username, email, is_active FROM users WHERE username = 'admin';"
   ```

2. **确认用户已激活**：
   ```bash
   docker-compose exec db psql -U saibosc_user -d website_sbsc \
     -c "UPDATE users SET is_active = true WHERE username = 'admin';"
   ```

3. **检查 Cookie 配置**：
   - 访问 `/debug/cookies` 诊断页面
   - 确认 Cookie 配置正确

4. **清除浏览器缓存**：
   - 清除 Cookie 和缓存
   - 重新登录

### Q4: 如何修改管理员密码？

**方法1：使用创建脚本**：
```bash
bash scripts/create-admin.sh --username=admin --password=new_password
```

**方法2：手动更新**：
```bash
# 在应用容器中生成密码哈希
docker-compose exec app node -e "
const bcrypt = require('bcrypt');
bcrypt.hash('new_password', 10).then(hash => console.log(hash));
"

# 使用生成的哈希更新密码
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "UPDATE users SET password = 'YOUR_HASH_HERE' WHERE username = 'admin';"
```

## 安全建议

1. **修改默认密码**：首次登录后，立即修改默认密码
2. **使用强密码**：密码应包含大小写字母、数字和特殊字符，至少 12 位
3. **定期更换密码**：建议每 3 个月更换一次密码
4. **限制访问**：使用防火墙限制管理后台的访问 IP
5. **启用 HTTPS**：确保使用 HTTPS 访问管理后台

## 部署流程建议

为了避免将来部署时出现同样问题，建议按照以下流程部署：

```bash
# 1. 停止现有服务
docker-compose down

# 2. 删除数据库卷（首次部署）
docker volume rm saibosc-postgres-data

# 3. 启动服务
docker-compose up -d

# 4. 等待初始化完成
sleep 30

# 5. 验证管理员账号
docker-compose exec db psql -U saibosc_user -d website_sbsc \
  -c "SELECT username FROM users WHERE username = 'admin';"

# 6. 如果账号不存在，手动创建
bash scripts/create-admin.sh

# 7. 测试登录
curl -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  http://localhost:5000/api/auth/login
```

## 总结

- ✅ 问题确认：数据库初始化脚本未执行，管理员账号未创建
- ✅ 解决方案：使用 `scripts/create-admin.sh` 脚本创建账号
- ✅ 默认账号：admin / admin123
- ✅ 验证方法：查询数据库或测试登录
- ✅ 安全建议：修改默认密码，使用强密码

现在请在服务器上运行 `bash scripts/create-admin.sh` 脚本，创建管理员账号！
