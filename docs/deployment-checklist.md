# 1Panel 服务器部署检查清单

## 准备工作（在本地开发环境中）

✅ **已完成的准备工作**

1. ✅ 创建 Dockerfile（多阶段构建）
2. ✅ 创建 docker-compose.yml（服务编排）
3. ✅ 创建 docker-compose-alt-ports.yml（备用端口配置）
4. ✅ 创建 .dockerignore（构建优化）
5. ✅ 创建 .env.example（环境变量模板）
6. ✅ 创建 Nginx 配置文件
7. ✅ 创建数据库初始化脚本
8. ✅ 创建部署脚本
9. ✅ 创建诊断脚本
10. ✅ 创建故障排查文档

---

## 部署步骤（在 1Panel 服务器上）

### 步骤 1: 上传文件到服务器

**方式 A: 使用 SCP 上传（推荐）**

```bash
# 在本地执行
cd /workspace/projects

# 创建部署包
tar -czf saibosc-deploy.tar.gz \
  Dockerfile \
  docker-compose.yml \
  docker-compose-alt-ports.yml \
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

# 在服务器上解压
ssh root@your-server-ip
cd /root
tar -xzf saibosc-deploy.tar.gz
cd saibosc
```

**方式 B: 使用 Git 克隆（如果代码在 Git 仓库中）**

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

---

### 步骤 2: 配置环境变量

```bash
# 创建 .env 文件
cp .env.example .env

# 编辑环境变量（根据实际情况修改）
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

# 可选：配置邮件服务（用于发送通知）
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASSWORD=your_smtp_password
```

⚠️ **重要提示：**
- 修改 `POSTGRES_PASSWORD` 为强密码
- 修改 `NEXT_PUBLIC_APP_URL` 为实际域名
- 保存后重启服务才会生效

---

### 步骤 3: 启动服务

**选项 A: 一键启动（推荐）**

```bash
# 使用一键修复脚本（会自动处理所有配置）
bash scripts/fix-database.sh
```

**选项 B: 手动启动**

```bash
# 创建必要的目录
mkdir -p docker/postgres/data
mkdir -p docker/postgres/logs
mkdir -p docker/nginx/logs

# 启动数据库
docker compose up -d db

# 等待数据库启动（约 20-30 秒）
sleep 30

# 初始化数据库表
docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql

# 启动应用
docker compose up -d app

# 启动 Nginx
docker compose up -d nginx
```

**选项 C: 如果端口冲突，使用备用端口**

```bash
# 使用备用端口配置
docker compose -f docker-compose-alt-ports.yml up -d
```

---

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

**检查服务日志：**

```bash
# 查看所有服务日志
docker compose logs -f

# 查看特定服务日志
docker compose logs -f db
docker compose logs -f app
docker compose logs -f nginx
```

**测试数据库连接：**

```bash
# 进入数据库
docker compose exec -T db psql -U saibosc_user -d website_sbsc

# 查看表
\dt

# 退出
\q
```

**访问网站：**

- 主站：`http://your-server-ip` 或 `http://your-domain.com`
- 管理平台：`http://your-server-ip/admin` 或 `http://your-domain.com/admin`

---

### 步骤 5: 配置 1Panel 反向代理（可选）

如果您想通过 1Panel 管理反向代理：

1. 打开 1Panel 面板
2. 进入"网站" > "反向代理"
3. 点击"创建反向代理"
4. 配置如下：
   - **代理名称**：saibosc
   - **域名**：your-domain.com
   - **代理地址**：http://localhost:8080（或应用容器端口）
   - **启用 SSL**：根据需要配置

---

## 故障排查

如果遇到问题，请按以下顺序排查：

### 1. 运行诊断脚本

```bash
bash scripts/diagnose-database.sh
```

### 2. 检查常见问题

**端口冲突：**

```bash
# 检查端口占用
netstat -tulpn | grep -E ':(80|443|8080|5432)'

# 停止占用端口的服务
systemctl stop nginx  # 如果系统 nginx 占用 80 端口
```

**权限问题：**

```bash
# 修复数据目录权限
sudo chown -R 70:70 ./docker/postgres/data
```

**网络问题：**

```bash
# 检查 Docker 网络
docker network ls
docker network inspect saibosc-network

# 重建网络
docker compose down
docker network prune
docker compose up -d
```

### 3. 查看文档

详细的故障排查指南请参考：

- `docs/database-troubleshooting.md` - 数据库连接问题排查
- `docs/docker-deployment-guide.md` - Docker 部署指南
- `docs/1panel-deployment-guide.md` - 1Panel 部署指南

---

## 维护命令

### 日常维护

```bash
# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f

# 重启服务
docker compose restart

# 重启特定服务
docker compose restart app

# 停止服务
docker compose stop

# 启动服务
docker compose start
```

### 数据库备份

```bash
# 创建备份
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup_$(date +%Y%m%d).sql

# 恢复备份
cat backup_20240101.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

### 更新应用

```bash
# 拉取最新代码
git pull  # 如果使用 Git

# 重新构建
docker compose build

# 重启服务
docker compose up -d
```

---

## 安全建议

1. **修改默认密码**
   - 修改 `POSTGRES_PASSWORD`
   - 修改管理员账户密码

2. **配置防火墙**
   ```bash
   # 只开放必要端口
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

## 性能优化

1. **数据库优化**
   - 配置连接池
   - 定期清理日志
   - 分析慢查询

2. **应用优化**
   - 使用 CDN 加速静态资源
   - 启用缓存
   - 压缩静态文件

3. **Nginx 优化**
   - 启用 Gzip 压缩
   - 配置缓存策略
   - 使用 HTTP/2

---

## 支持与帮助

如果遇到问题：

1. 查看日志：`docker compose logs -f`
2. 运行诊断：`bash scripts/diagnose-database.sh`
3. 查阅文档：`docs/` 目录下的相关文档
4. 检查配置：`.env` 和 `docker-compose.yml`

---

## 文件清单

部署时需要的文件清单：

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
│   ├── app/                            # Next.js App Router
│   ├── components/                     # React 组件
│   └── lib/                            # 工具库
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
│   └── docker-deploy.sh                # 部署脚本
└── docs/                               # 文档
    ├── database-troubleshooting.md     # 数据库故障排查
    ├── docker-deployment-guide.md      # Docker 部署指南
    ├── 1panel-deployment-guide.md      # 1Panel 部署指南
    └── deployment-checklist.md         # 本文件
```

---

## 部署成功检查清单

部署完成后，请确认以下项目：

- [ ] 所有容器状态为 "Up"
- [ ] 数据库健康检查通过
- [ ] 可以访问网站首页
- [ ] 可以访问管理平台
- [ ] 数据库表已创建
- [ ] 日志中无严重错误
- [ ] 端口正确映射
- [ ] 环境变量已配置
- [ ] SSL 证书已配置（如需要）
- [ ] 备份计划已设置

---

祝您部署顺利！如有问题，请参考故障排查文档。
