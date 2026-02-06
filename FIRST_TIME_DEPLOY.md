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

## 步骤 1: 准备部署包（在本地）

### 1.1 进入项目目录

```bash
cd /path/to/saibosc
```

### 1.2 运行准备脚本

```bash
bash scripts/prepare-deploy.sh
```

这会创建一个部署包：`saibosc-deploy-YYYYMMDD-HHMMSS.tar.gz`

### 1.3 确认文件

```bash
ls -lh saibosc-deploy-*.tar.gz
```

---

## 步骤 2: 上传到服务器

### 方式 A: 使用 SCP（推荐）

```bash
scp saibosc-deploy-*.tar.gz root@your-server-ip:/root/
```

**示例：**
```bash
scp saibosc-deploy-20240101-120000.tar.gz root@192.168.1.100:/root/
```

### 方式 B: 使用快速部署脚本

```bash
bash deploy-to-server.sh
```

按提示输入服务器信息，脚本会自动上传。

### 方式 C: 直接上传目录

```bash
scp -r . root@your-server-ip:/root/saibosc
```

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
bash scripts/verify-deploy-config.sh
```

**预期输出：**

```
================================
  部署前配置验证
================================

✓ 找到项目根目录: /root/saibosc
✓ Dockerfile 存在
✓ docker-compose.yml 存在
✓ .env.example 存在
✓ ...
✅ 所有检查通过，可以部署！
```

如果看到错误或警告，请根据提示修复。

---

## 步骤 5: 启动服务

### 5.1 一键部署（推荐）

```bash
bash scripts/fix-database.sh
```

这个脚本会：
- 自动启动数据库
- 自动初始化数据库表
- 自动启动应用
- 自动验证连接

等待约 2-3 分钟，直到看到：

```
✅ 部署完成！
```

### 5.2 手动启动（可选）

如果你想手动控制每个步骤：

```bash
# 启动数据库
docker compose up -d db

# 等待数据库启动（约 30 秒）
sleep 30

# 初始化数据库表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /docker-entrypoint-initdb.d/init.sql

# 启动应用
docker compose up -d

# 检查状态
docker compose ps
```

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

- **[快速部署指南](QUICK_DEPLOY.md)** - 命令行快速部署
- **[1Panel 快速部署](docs/1panel-quick-start.md)** - 使用 1Panel 部署
- **[部署检查清单](docs/deployment-checklist.md)** - 详细部署步骤
- **[数据库故障排查](docs/database-troubleshooting.md)** - 数据库问题排查
- **[文件不存在问题排查](TROUBLESHOOTING_FILES_NOT_FOUND.md)** - 文件缺失问题解决

---

## 📞 获取帮助

如果遇到问题：

1. **运行诊断脚本**
   ```bash
   bash scripts/diagnose-database.sh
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
