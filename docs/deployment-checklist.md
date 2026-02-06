# 部署检查清单

## 准备工作

✅ **在本地开发环境中已完成的准备工作**

- ✅ Dockerfile（多阶段构建）
- ✅ docker-compose.yml（服务编排）
- ✅ docker-compose-alt-ports.yml（备用端口配置）
- ✅ .dockerignore（构建优化）
- ✅ .env.example（环境变量模板）
- ✅ Nginx 配置文件
- ✅ 数据库初始化脚本（docker/postgres/init/init.sql）
- ✅ 部署脚本（scripts/）
- ✅ 诊断脚本（scripts/diagnose-database.sh）
- ✅ 故障排查文档（docs/）

---

## 部署步骤

### 步骤 1: 上传文件到服务器

**方式 A: 使用 SCP 上传**

```bash
# 创建部署包
tar -czf saibosc-deploy.tar.gz \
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
  scripts/ \
  docs/

# 上传到服务器
scp saibosc-deploy.tar.gz root@your-server-ip:/root/
```

**方式 B: 使用 Git 克隆**

```bash
# 在服务器上执行
git clone https://your-repo-url.git saibosc
cd saibosc
```

**方式 C: 使用 1Panel 文件管理器**

1. 打开 1Panel 面板
2. 进入"文件"菜单
3. 上传项目文件
4. 确保目录结构正确

### 步骤 2: 配置环境变量

```bash
# 进入项目目录
cd saibosc

# 创建 .env 文件
cp .env.example .env

# 编辑环境变量
nano .env
```

**关键配置项：**

```bash
# 数据库配置
POSTGRES_DB=website_sbsc
POSTGRES_USER=saibosc_user
POSTGRES_PASSWORD=your_secure_password_here

# 应用配置
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

⚠️ **重要提示：**
- 修改 `POSTGRES_PASSWORD` 为强密码
- 修改 `NEXT_PUBLIC_APP_URL` 为实际域名

### 步骤 3: 启动服务

**选项 A: 一键启动（推荐）**

```bash
bash scripts/fix-database.sh
```

**选项 B: 手动启动**

```bash
# 创建必要的目录
mkdir -p docker/postgres/data
mkdir -p docker/postgres/logs

# 启动数据库
docker compose up -d db

# 等待数据库启动（约 20-30 秒）
sleep 30

# 初始化数据库表
docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql

# 启动应用
docker compose up -d app
```

**选项 C: 如果端口冲突，使用备用端口**

```bash
docker compose -f docker-compose-alt-ports.yml up -d
```

### 步骤 4: 验证部署

**检查容器状态：**

```bash
docker compose ps
```

**期望输出：**
```
NAME                STATUS              PORTS
saibosc-db-1        Up (healthy)        5432/tcp
saibosc-app-1       Up (healthy)        3000/tcp
saibosc-nginx-1     Up (healthy)        80:80/tcp, 443:443/tcp
```

**检查数据库：**

```bash
# 查看数据库表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"
```

**访问网站：**

- 主站：`http://your-server-ip` 或 `http://your-domain.com`
- 管理平台：`http://your-server-ip/admin` 或 `http://your-domain.com/admin`

---

## 故障排查

### 数据库连接问题

```bash
# 运行诊断脚本
bash scripts/diagnose-database.sh

# 或运行一键修复
bash scripts/fix-database.sh
```

### 端口冲突

```bash
# 使用备用端口配置
docker compose -f docker-compose-alt-ports.yml up -d

# 或运行端口冲突修复脚本
bash scripts/fix-port-conflict.sh
```

### 容器无法启动

```bash
# 查看日志
docker compose logs -f

# 清理重建
bash scripts/clean-rebuild.sh
```

---

## 维护命令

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

# 完全删除
docker compose down
```

### 数据库备份

```bash
# 创建备份
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql

# 恢复备份
cat backup_20240101.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

---

## 安全建议

1. **修改默认密码**
   - 修改 `POSTGRES_PASSWORD`
   - 修改管理员账户密码

2. **配置防火墙**
   ```bash
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw allow 22/tcp
   ufw enable
   ```

3. **启用 SSL**
   - 使用 Let's Encrypt 免费证书
   - 配置 Nginx SSL

4. **定期备份**
   - 设置自动备份计划
   - 备份到远程存储

5. **监控日志**
   - 定期查看应用日志
   - 设置告警通知

---

## 部署验证清单

部署完成后，请确认：

- [ ] 所有容器状态为 "Up"
- [ ] 数据库健康检查通过
- [ ] 可以访问网站首页
- [ ] 可以访问管理平台
- [ ] 数据库表已创建（consultations、website_sections、theme_settings）
- [ ] 日志中无严重错误
- [ ] 端口正确映射
- [ ] 环境变量已配置
- [ ] SSL 证书已配置（如需要）
- [ ] 备份计划已设置

---

## 文件清单

部署时需要的核心文件：

```
saibosc/
├── Dockerfile                          # Docker 镜像构建文件
├── docker-compose.yml                  # 服务编排配置
├── docker-compose-alt-ports.yml        # 备用端口配置
├── .dockerignore                       # Docker 构建忽略文件
├── .env.example                        # 环境变量示例
├── next.config.ts                      # Next.js 配置
├── package.json                        # 项目依赖
├── pnpm-lock.yaml                      # 依赖锁定文件
├── tsconfig.json                       # TypeScript 配置
├── tailwind.config.ts                  # Tailwind 配置
├── postcss.config.mjs                  # PostCSS 配置
├── src/                                # 源代码目录
├── public/                             # 静态资源
├── docker/                             # Docker 相关文件
│   ├── nginx/
│   │   ├── nginx.conf
│   │   └── conf.d/saibosc.conf
│   └── postgres/
│       └── init/
│           └── init.sql
├── scripts/                            # 部署脚本
│   ├── fix-database.sh                 # 一键修复脚本
│   ├── diagnose-database.sh            # 诊断脚本
│   ├── docker-deploy.sh                # 部署脚本
│   ├── clean-rebuild.sh                # 清理重建脚本
│   ├── fix-port-conflict.sh            # 端口冲突修复脚本
│   └── init-database.sh                # 数据库初始化脚本
└── docs/                               # 文档
    ├── database-troubleshooting.md     # 数据库故障排查
    ├── docker-deployment-guide.md      # Docker 部署指南
    ├── 1panel-deployment-guide.md      # 1Panel 部署指南
    ├── 1panel-quick-start.md           # 1Panel 快速开始
    └── port-conflict-fix.md            # 端口冲突修复
```

---

**部署日期：** 2024-01-01
**版本：** 1.0.0
**状态：** ✅ 准备就绪，可以部署
