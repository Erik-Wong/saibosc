# 赛博生成 - 快速部署指南

## ⚡ 5 分钟快速部署

### 步骤 1: 上传文件（1 分钟）

```bash
# 在本地执行
tar -czf saibosc.tar.gz \
  Dockerfile \
  docker-compose*.yml \
  .dockerignore \
  .env.example \
  next.config.ts \
  package.json \
  pnpm-lock.yaml \
  tsconfig.json \
  tailwind.config.ts \
  postcss.config.mjs \
  src/ \
  public/ \
  docker/ \
  database.config.json \
  scripts/ \
  docs/

# 上传到服务器
scp saibosc.tar.gz root@your-server-ip:/root/
```

### 步骤 2: 解压并配置（2 分钟）

```bash
# SSH 登录服务器
ssh root@your-server-ip

# 解压文件
cd /root
tar -xzf saibosc.tar.gz
cd saibosc

# 配置环境变量
cp .env.example .env
nano .env
```

**修改以下配置：**
```bash
# 1. 修改数据库密码（必须）
DB_PASSWORD=your_secure_password_here

# 2. 修改站点 URL（必须）
SITE_URL=https://your-domain.com

# 3. 生产环境建议不暴露数据库端口（可选）
DB_PORT=""
```

### 步骤 3: 一键部署（2 分钟）

```bash
# 运行一键修复脚本
bash scripts/fix-database.sh
```

### 步骤 4: 验证部署（30 秒）

```bash
# 检查容器状态
docker compose ps

# 应该看到所有服务都显示 "Up" 状态
```

**访问网站：**
- 主站：`http://your-server-ip` 或 `http://your-domain.com`
- 管理平台：`http://your-server-ip/admin`

---

## 🎯 部署检查清单

部署完成后，确认以下项目：

- [ ] 所有容器状态为 "Up"
- [ ] 数据库健康检查通过
- [ ] 可以访问网站首页
- [ ] 可以访问管理平台
- [ ] 数据库表已创建
- [ ] 日志中无严重错误

---

## 🔧 常用命令

```bash
# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f

# 重启服务
docker compose restart

# 停止服务
docker compose stop

# 启动服务
docker compose start
```

---

## ⚠️ 重要提示

1. **必须修改默认密码**
   - 修改 `.env` 中的 `DB_PASSWORD`

2. **修改站点 URL**
   - 修改 `.env` 中的 `SITE_URL`

3. **端口冲突处理**
   - 如果端口冲突，使用备用端口配置：
   ```bash
   docker compose -f docker-compose-alt-ports.yml up -d
   ```

---

## 🔍 故障排查

### 数据库连接问题

```bash
# 运行诊断脚本
bash scripts/diagnose-database.sh

# 或运行一键修复
bash scripts/fix-database.sh
```

### 容器无法启动

```bash
# 查看日志
docker compose logs -f

# 清理重建
bash scripts/clean-rebuild.sh
```

---

## 📖 详细文档

- **部署检查清单：** `docs/deployment-checklist.md`
- **数据库故障排查：** `docs/database-troubleshooting.md`
- **部署就绪报告：** `DEPLOYMENT_READY_REPORT.md`

---

**部署时间：** 5 分钟
**难度：** 简单
**状态：** ✅ 已就绪
