# 🚀 第一次部署指南

欢迎使用赛博生成！本指南帮助你在 5 分钟内完成第一次部署。

---

## 📋 前提条件

确保你已经：

- ✅ 有一台服务器（推荐 2GB+ 内存）
- ✅ 服务器已安装 Docker 和 Docker Compose
- ✅ 有服务器的 SSH 访问权限
- ✅ 有一个域名（可选，用于 HTTPS）

---

## 🎯 部署流程总览

```
1. 准备部署包 (2 分钟)
   ↓
2. 上传到服务器 (1 分钟)
   ↓
3. 解压并配置 (1 分钟)
   ↓
4. 验证配置 (30 秒)
   ↓
5. 启动服务 (2 分钟)
   ↓
6. 验证部署 (30 秒)
```

**总时间：约 7 分钟**

---

## 步骤 1: 准备项目（在本地）

### 1.1 确认项目状态

```bash
cd /path/to/saibosc

# 确认依赖已安装
pnpm install

# 测试本地运行
pnpm run build
```

### 1.2 创建部署包

```bash
# 打包项目（排除 node_modules 和其他不需要的文件）
tar -czf saibosc-deploy.tar.gz \
  --exclude='node_modules' \
  --exclude='.next' \
  --exclude='*.log' \
  --exclude='.git' \
  .
```

---

## 步骤 2: 上传到服务器

### 使用 SCP 上传

```bash
scp saibosc-deploy.tar.gz root@your-server-ip:/root/
```

**示例：**
```bash
scp saibosc-deploy.tar.gz root@192.168.1.100:/root/
```

### 使用 SFTP 上传（图形界面）

1. 打开 SFTP 客户端（如 FileZilla）
2. 连接到服务器
3. 上传 `saibosc-deploy.tar.gz` 到 `/root/`

---

## 步骤 3: 解压并配置（在服务器上）

### 3.1 SSH 登录服务器

```bash
ssh root@your-server-ip
```

### 3.2 解压部署包

```bash
cd /root
tar -xzf saibosc-deploy-*.tar.gz

# 查看解压后的目录
ls -la

# 重命名目录为 saibosc
mv saibosc-deploy-* saibosc

# 进入项目目录
cd saibosc
```

### 3.3 验证文件

```bash
ls -la
```

你应该看到这些文件：

```
Dockerfile
docker-compose.yml
.env.example
database.config.json
docker/
scripts/
docs/
...
```

### 3.4 创建 .env 文件

```bash
cp .env.example .env
```

### 3.5 编辑 .env 文件

```bash
nano .env
```

**必须修改的内容：**

```bash
# 1. 修改数据库密码（必须！）
DB_PASSWORD=your_secure_password_here
# 请改为强密码，至少 16 位，包含大小写字母、数字和特殊字符
# 例如: DB_PASSWORD=MyS3cur3P@ssw0rd2024!

# 2. 修改站点 URL（必须！）
SITE_URL=https://your-domain.com
# 改为你的实际域名，例如: SITE_URL=https://example.com

# 3. 可选：不暴露数据库端口（生产环境推荐）
DB_PORT=
# 留空表示不暴露数据库端口到公网
```

按 `Ctrl+X`，然后按 `Y`，再按 `Enter` 保存。

---

## 步骤 4: 验证配置

```bash
bash scripts/verify.sh
```

如果看到错误或警告，请根据提示修复。

---

## 步骤 5: 启动服务

### 一键启动（推荐）

```bash
# 启动所有服务
docker compose up -d

# 查看日志
docker compose logs -f app
```

### 修复数据库（如需要）

如果遇到数据库问题，运行：

```bash
bash scripts/fix-database.sh
```

这个脚本会：
- 自动检查所有必需的表
- 自动创建缺失的表
- 自动添加示例数据

---

## 步骤 6: 验证部署

### 6.1 检查容器状态

```bash
docker compose ps
```

**预期输出：**

```
NAME                STATUS              PORTS
saibosc-db-1        Up (healthy)        5432/tcp
saibosc-app-1       Up (healthy)        5000:5000/tcp
saibosc-nginx-1     Up (healthy)        80:80/tcp, 443:443/tcp
```

所有服务状态应该显示为 `Up (healthy)` 或 `Up`。

### 6.2 访问网站

在浏览器中打开：

- **网站首页**：`http://your-server-ip` 或 `https://your-domain.com`
- **管理后台**：`http://your-server-ip/admin` 或 `https://your-domain.com/admin`

### 6.3 登录管理后台

使用预置的管理员账号登录：

- **用户名**: `admin`
- **密码**: `admin123`

⚠️ **重要提示**：首次登录后，建议立即修改密码！

### 6.4 测试功能

1. 访问首页，确认网站正常显示
2. 访问 `/admin`，确认能正常登录
3. 在管理后台中，测试添加、编辑内容功能
4. 提交咨询表单，确认数据正常保存

### 6.5 故障排除

如果遇到问题，可以使用以下诊断工具：

| 工具 | 地址 | 功能 |
|------|------|------|
| Cookie 重置工具 | `/reset-cookie` | 解决登录问题 |
| 认证诊断 | `/debug/auth` | 查看登录状态 |
| Cookie 诊断 | `/debug/cookies` | 详细的 Cookie 调试 |

在浏览器中访问：

- **HTTP:** `http://your-server-ip` 或 `http://your-domain.com`
- **管理平台:** `http://your-server-ip/admin` 或 `http://your-domain.com/admin`

### 6.3 检查数据库

```bash
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"
```

**预期输出：**

```
           List of relations
 Schema |       Name        | Type  |  Owner
--------+-------------------+-------+------------
 public | consultations    | table | saibosc_user
 public | theme_settings    | table | saibosc_user
 public | website_sections  | table | saibosc_user
```

---

## 🎉 恭喜！

如果以上步骤都成功，你已经完成了第一次部署！

---

## 📚 常用操作

### 查看日志

```bash
docker compose logs -f
```

### 重启服务

```bash
docker compose restart
```

### 停止服务

```bash
docker compose stop
```

### 启动服务

```bash
docker compose start
```

### 查看服务状态

```bash
docker compose ps
```

---

## 🔧 更新应用

### 方式 1: 重新部署

```bash
# 停止服务
docker compose down

# 删除旧镜像（可选）
docker rmi saibosc-app

# 重新构建
docker compose build

# 启动服务
docker compose up -d
```

### 方式 2: 使用部署脚本

```bash
# 停止服务
docker compose down

# 上传新代码
# （使用 scp 或其他方式）

# 重新启动
docker compose up -d --build
```

---

## ⚠️ 常见问题

### 问题 1: 容器无法启动

**检查日志：**

```bash
docker compose logs -f
```

**常见原因：**

1. 端口被占用
   ```bash
   # 检查端口占用
   netstat -tulpn | grep -E ':(80|443|5432)'

   # 使用备用端口
   docker compose -f docker-compose-alt-ports.yml up -d
   ```

2. 环境变量配置错误
   ```bash
   # 检查 .env 文件
   cat .env

   # 重新配置
   nano .env
   docker compose restart
   ```

### 问题 2: 数据库连接失败

**运行诊断：**

```bash
bash scripts/diagnose-database.sh
```

**常见原因：**

1. 数据库未完全启动
   ```bash
   # 等待数据库启动
   sleep 30

   # 检查数据库状态
   docker compose ps db
   ```

2. 密码不匹配
   ```bash
   # 检查 .env 中的密码
   cat .env | grep DB_PASSWORD

   # 检查 docker-compose.yml 中的密码
   cat docker-compose.yml | grep POSTGRES_PASSWORD

   # 确保密码一致
   ```

### 问题 3: 无法访问网站

**检查步骤：**

```bash
# 1. 检查容器状态
docker compose ps

# 2. 检查 Nginx 日志
docker compose logs nginx

# 3. 检查应用日志
docker compose logs app

# 4. 测试本地访问
curl http://localhost
```

**常见原因：**

1. 防火墙阻止
   ```bash
   # 开放端口
   ufw allow 80
   ufw allow 443
   ```

2. 域名未解析
   ```bash
   # 检查域名解析
   nslookup your-domain.com
   ```

### 问题 4: 登录后提示"Cookie 值不匹配"

**错误信息：** `Cookie 值不匹配，请重新登录`

**快速解决（使用可视化工具）：**

1. 访问 Cookie 重置工具：`https://your-domain.com/reset-cookie`
2. 按页面指引操作：
   - 清除浏览器 Cookie
   - 关闭浏览器
   - 点击"清除服务器端 Cookie"
   - 重新登录

详细说明请参考：[Cookie 重置工具使用指南](./COOKIE_RESET_VISUAL_GUIDE.md)

---

## 🔐 安全建议

### 生产环境必须做

1. **修改默认密码**
   ```bash
   nano .env
   # 修改 DB_PASSWORD 为强密码
   ```

2. **不暴露数据库端口**
   ```bash
   nano .env
   # 设置 DB_PORT="" （留空）
   ```

3. **启用防火墙**
   ```bash
   ufw allow 22    # SSH
   ufw allow 80    # HTTP
   ufw allow 443   # HTTPS
   ufw enable
   ```

4. **配置 SSL 证书**
   - 使用 Let's Encrypt 免费证书
   - 参考 [1Panel 快速部署指南](docs/1panel-quick-start.md)

5. **定期备份数据库**
   ```bash
   # 创建备份
   docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql

   # 恢复备份
   cat backup_20240101.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
   ```

---

## 📚 更多文档

- **[部署文档](./README_DEPLOY.md)** - 部署相关的详细说明
- **[Cookie 重置工具使用指南](./COOKIE_RESET_VISUAL_GUIDE.md)** - 解决 Cookie 问题

---

## 📞 获取帮助

如果遇到问题：

1. **查看日志**
   ```bash
   docker compose logs -f
   ```

2. **修复数据库**
   ```bash
   bash scripts/fix-database.sh
   ```

3. **使用诊断工具**
   - Cookie 重置工具：`/reset-cookie`
   - 认证诊断：`/debug/auth`

4. **查看文档**
   - [主 README](./README.md)
   - [部署文档](./README_DEPLOY.md)
   - [Cookie 重置指南](./COOKIE_RESET_VISUAL_GUIDE.md)

---

## 🎉 部署完成！

恭喜你完成了第一次部署！现在你可以：

1. 访问网站首页
2. 登录管理后台
3. 配置网站内容
4. 开始使用系统

如有任何问题，请参考文档或联系技术支持。
   ```

2. **查看日志**
   ```bash
   docker compose logs -f
   ```

3. **查看故障排查文档**
   - [TROUBLESHOOTING_FILES_NOT_FOUND.md](TROUBLESHOOTING_FILES_NOT_FOUND.md)
   - [docs/database-troubleshooting.md](docs/database-troubleshooting.md)

---

**部署时间：** 7 分钟
**难度：** 简单
**状态：** ✅ 准备就绪

**祝你部署顺利！** 🎉
