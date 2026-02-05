# OpenResty 部署指南

## 📌 快速回答

**可以部署在 OpenResty 上吗？**

- ✅ **可以**，但需要特定的配置
- ⚠️ **不能直接运行** Node.js 应用
- 🔄 **作为反向代理**使用

## 🔍 技术栈分析

### 项目技术栈
- **框架**: Next.js 16.1.1 (React 19)
- **运行时**: Node.js
- **数据库**: PostgreSQL
- **API**: 服务端 API 路由
- **渲染**: 服务端渲染 (SSR) + 静态生成

### OpenResty 能力
- **类型**: 基于 Nginx + LuaJIT 的 Web 平台
- **主要用途**: 高性能 Web 服务器、反向代理、API 网关
- **限制**: 不能直接运行 Node.js 应用

## ⚠️ 兼容性评估

| 项目 | OpenResty 支持 | 说明 |
|------|----------------|------|
| **直接运行 Next.js** | ❌ 不支持 | OpenResty 不是 Node.js 运行环境 |
| **作为反向代理** | ✅ 完全支持 | 可以转发请求到 Node.js 服务 |
| **静态文件托管** | ✅ 完全支持 | 可以托管 Next.js 构建的静态资源 |
| **SSL/TLS** | ✅ 完全支持 | 可以处理 HTTPS 证书 |
| **负载均衡** | ✅ 完全支持 | 可以配置多个 Node.js 实例 |
| **缓存** | ✅ 完全支持 | 可以缓存静态资源和 API 响应 |

## 🚀 推荐部署方案

### 方案一：OpenResty 作为反向代理（推荐）

**架构：**
```
客户端 → OpenResty (反向代理) → Node.js 服务 (5000端口)
         ↓
      PostgreSQL
```

**优点：**
- ✅ 利用 OpenResty 的高性能
- ✅ 统一管理 SSL 证书
- ✅ 可以添加缓存和限流
- ✅ 支持负载均衡
- ✅ 完整支持 Next.js 功能

**缺点：**
- ❌ 需要维护 Node.js 服务
- ❌ 架构相对复杂

#### 配置示例

**OpenResty 配置文件：**

```nginx
# /usr/local/openresty/nginx/conf/nginx.conf

http {
    # 上游服务器配置
    upstream nextjs_backend {
        server 127.0.0.1:5000;
        # 如果有多个实例，可以配置负载均衡
        # server 127.0.0.1:5001;
        # server 127.0.0.1:5002;
        keepalive 32;
    }

    # 静态资源缓存配置
    proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=static_cache:10m max_size=1g inactive=60m;

    server {
        listen 80;
        server_name saibosc.com www.saibosc.com;

        # 重定向到 HTTPS
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name saibosc.com www.saibosc.com;

        # SSL 证书配置
        ssl_certificate /path/to/ssl/cert.pem;
        ssl_certificate_key /path/to/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        # Gzip 压缩
        gzip on;
        gzip_vary on;
        gzip_min_length 1024;
        gzip_types text/plain text/css text/xml text/javascript application/javascript application/json application/xml+rss;

        # 静态资源缓存
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            proxy_pass http://nextjs_backend;
            proxy_cache static_cache;
            proxy_cache_valid 200 7d;
            proxy_cache_key $scheme$proxy_host$request_uri;
            add_header X-Cache-Status $upstream_cache_status;
            expires 7d;
        }

        # API 请求
        location /api/ {
            proxy_pass http://nextjs_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        # Next.js 页面请求
        location / {
            proxy_pass http://nextjs_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
    }
}
```

**Node.js 服务启动：**

```bash
# 启动 Next.js 生产服务
pnpm install
pnpm build
pnpm start  # 或者使用 PM2 守护进程
```

**使用 PM2 管理进程（推荐）：**

```bash
# 安装 PM2
pnpm add -D pm2

# 创建 ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'saibosc-nextjs',
    script: 'node',
    args: '.next/standalone/server.js',
    cwd: '/path/to/project',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    }
  }]
};
EOF

# 启动服务
pnpm pm2 start ecosystem.config.js

# 设置开机自启
pnpm pm2 startup
pnpm pm2 save
```

### 方案二：静态导出 + OpenResty（受限）

**适用场景：**
- ✅ 纯静态网站
- ❌ **不适用此项目**（需要 API 路由和数据库）

**限制：**
- 无法使用 API 路由
- 无法使用服务端渲染
- 无法使用数据库

**如果必须使用此方案：**

```bash
# 修改 next.config.ts
export default {
  output: 'export',
  images: {
    unoptimized: true
  }
}

# 构建静态文件
pnpm build

# 将 .next/out 目录部署到 OpenResty
```

**OpenResty 配置：**

```nginx
server {
    listen 80;
    server_name saibosc.com;

    root /path/to/.next/out;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 方案三：Docker + OpenResty（最佳实践）

**架构：**
```
客户端 → OpenResty (容器) → Node.js 容器
         ↓
    PostgreSQL (容器)
```

**Docker Compose 配置：**

```yaml
# docker-compose.yml
version: '3.8'

services:
  openresty:
    image: openresty/openresty:latest
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/usr/local/openresty/nginx/conf/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - nextjs

  nextjs:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@postgres:5432/saibosc
    depends_on:
      - postgres

  postgres:
    image: postgres:16
    environment:
      - POSTGRES_DB=saibosc
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

**Dockerfile：**

```dockerfile
# Dockerfile
FROM node:24-alpine AS base

# 安装依赖
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# 构建应用
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN corepack enable pnpm && pnpm build

# 生产镜像
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 5000

ENV PORT 5000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

**部署步骤：**

```bash
# 1. 构建并启动容器
docker-compose up -d

# 2. 查看日志
docker-compose logs -f

# 3. 重启服务
docker-compose restart

# 4. 停止服务
docker-compose down
```

## 📋 部署检查清单

### 方案一部署检查清单

- [ ] 安装 OpenResty
- [ ] 配置 SSL 证书
- [ ] 启动 Node.js 服务（PM2 或 systemd）
- [ ] 配置 OpenResty 反向代理
- [ ] 配置数据库连接
- [ ] 测试所有 API 端点
- [ ] 配置防火墙规则
- [ ] 设置开机自启

### 方案三部署检查清单

- [ ] 安装 Docker 和 Docker Compose
- [ ] 准备 Dockerfile
- [ ] 配置 docker-compose.yml
- [ ] 准备 OpenResty 配置文件
- [ ] 准备 SSL 证书
- [ ] 构建并启动容器
- [ ] 测试所有功能
- [ ] 配置自动重启策略

## 🔧 常见问题

### 1. 端口冲突

**问题：** OpenResty 和 Node.js 端口冲突

**解决：**
```nginx
# OpenResty 监听 80/443
# Node.js 使用 5000 端口
# 通过 upstream 转发
```

### 2. SSL 证书配置

**问题：** HTTPS 访问失败

**解决：**
```bash
# 使用 Let's Encrypt 免费证书
certbot certonly --nginx -d saibosc.com -d www.saibosc.com

# 配置证书路径
ssl_certificate /etc/letsencrypt/live/saibosc.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/saibosc.com/privkey.pem;
```

### 3. 静态资源缓存

**问题：** 更新后资源不刷新

**解决：**
```nginx
# 添加版本号或哈希
proxy_cache_bypass $http_pragma $http_authorization;

# Next.js 会自动添加哈希，无需额外配置
```

### 4. WebSocket 连接

**问题：** 热更新或 WebSocket 失败

**解决：**
```nginx
proxy_http_version 1.1;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection 'upgrade';
proxy_set_header Host $host;
```

## 🎯 推荐方案总结

### 推荐使用：方案一（OpenResty 反向代理）

**理由：**
1. ✅ 完全支持 Next.js 所有功能
2. ✅ 配置相对简单
3. ✅ 性能优秀
4. ✅ 易于维护
5. ✅ 成本较低

### 备选方案：方案三（Docker + OpenResty）

**适用场景：**
1. 需要容器化部署
2. 需要快速扩缩容
3. 团队熟悉 Docker
4. 需要环境隔离

## 📚 参考资料

- [OpenResty 官方文档](https://openresty.org/)
- [Next.js 生产部署](https://nextjs.org/docs/deployment)
- [Nginx 反向代理配置](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
- [PM2 进程管理](https://pm2.keymetrics.io/)
- [Docker 部署 Next.js](https://nextjs.org/docs/deployment#docker-image)

## ✅ 结论

**可以部署在 OpenResty 上！**

**最佳实践：**
- 使用 OpenResty 作为反向代理
- 使用 PM2 管理 Node.js 进程
- 配置 SSL 证书和静态资源缓存
- 定期备份和监控

**注意事项：**
- 需要单独运行 Node.js 服务
- 需要配置数据库连接
- 需要监控服务状态
- 需要定期更新依赖
