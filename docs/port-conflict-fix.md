# 端口被占用错误解决方案

## 错误信息

```
driver failed programming external connectivity on endpoint saibosc-nginx: failed to bind port 0.0.0.0:80/tcp: bind: address already in use
```

## 快速诊断

**检查端口占用情况：**

```bash
./scripts/check-ports.sh
```

或手动检查：

```bash
# 查看 80 端口占用
sudo lsof -i :80

# 或使用 ss
sudo ss -tulnp | grep ":80 "

# 或使用 netstat
sudo netstat -tulnp | grep ":80 "
```

## 解决方案

### 方案 1: 停止占用 80 端口的服务（推荐）

#### 如果是 Nginx

```bash
# 停止 Nginx
sudo systemctl stop nginx

# 禁用开机自启
sudo systemctl disable nginx

# 验证
sudo ss -tulnp | grep ":80 "
```

#### 如果是 Apache

```bash
# 停止 Apache
sudo systemctl stop apache2
# 或
sudo systemctl stop httpd

# 禁用开机自启
sudo systemctl disable apache2
# 或
sudo systemctl disable httpd
```

#### 如果是 1Panel 的 OpenResty

```bash
# 停止 OpenResty
sudo systemctl stop openresty

# 禁用开机自启
sudo systemctl disable openresty
```

#### 如果是其他服务

根据上面检查的结果，停止对应的服务：

```bash
sudo systemctl stop <service-name>
```

停止后，重新启动 Docker 容器：

```bash
docker compose up -d
```

---

### 方案 2: 修改端口映射

如果不想停止其他服务，可以修改 `docker-compose.yml` 中的端口映射。

#### 方法 A: 使用非标准端口（推荐用于测试）

编辑 `docker-compose.yml`：

```yaml
nginx:
  # ... 其他配置
  ports:
    - "8080:80"    # 修改为 8080
    - "8443:443"   # 修改为 8443
```

然后重新启动：

```bash
docker compose down
docker compose up -d
```

访问地址变为：
- HTTP: `http://your-server-ip:8080`
- HTTPS: `https://your-server-ip:8443`

#### 方法 B: 只映射内部端口（适用于 1Panel）

在 1Panel 部署时，可以不对外暴露 80/443 端口，使用 1Panel 的反向代理。

编辑 `docker-compose.yml`：

```yaml
nginx:
  # ... 其他配置
  ports:
    - ""          # 移除端口映射，或注释掉
    # - "80:80"
    # - "443:443"
```

然后在 1Panel 中创建反向代理，指向 `saibosc-nginx:80`。

---

### 方案 3: 在 1Panel 中配置（适用于 1Panel 用户）

如果你使用 1Panel 部署，建议使用 1Panel 的网站管理功能：

#### 步骤 1: 不使用 Docker Compose 的 Nginx

编辑 `docker-compose.yml`，移除 Nginx 服务或禁用端口映射：

```yaml
# 注释掉或删除 nginx 服务
# nginx:
#   image: nginx:alpine
#   ...
```

#### 步骤 2: 在 1Panel 中创建网站

1. 进入 **网站** → **创建网站**
2. 选择 **反向代理**
3. 填写信息：
   - **域名**: `your-domain.com`
   - **代理地址**: `http://saibosc-app:5000`
4. 点击 **确认**

#### 步骤 3: 配置 SSL

在 1Panel 网站设置中：
1. 进入 **SSL** 标签
2. 申请 Let's Encrypt 证书
3. 开启 HTTPS

#### 步骤 4: 更新 docker-compose.yml

移除 nginx 服务后的简化配置：

```yaml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    # ... 保持不变

  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: runner
    container_name: saibosc-app
    restart: unless-stopped
    ports:
      - "5000:5000"    # 只暴露 5000 端口
    # ... 其他配置保持不变

# 移除 nginx 服务

networks:
  saibosc-network:
    driver: bridge

volumes:
  postgres_data:
    name: saibosc-postgres-data
```

重新启动：

```bash
docker compose down
docker compose up -d
```

然后在 1Panel 中访问你的网站。

---

### 方案 4: 使用 OpenResty 替代 Nginx 容器

如果你已经安装了 1Panel 的 OpenResty，可以直接使用它：

#### 步骤 1: 创建 OpenResty 网站配置

在 `/www/server/panel/vhost/nginx/` 创建配置文件：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket 支持
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

#### 步骤 2: 重新加载 OpenResty

```bash
sudo openresty -s reload
```

#### 步骤 3: 配置 SSL（可选）

在 1Panel 网站设置中申请并启用 Let's Encrypt 证书。

---

## 推荐方案

### 场景 1: 服务器专用于此项目

**推荐**: 方案 1 - 停止占用 80 端口的服务

### 场景 2: 服务器上还有其他网站

**推荐**: 方案 3 - 使用 1Panel 的网站管理功能

### 场景 3: 仅测试，不使用 80/443 端口

**推荐**: 方案 2 - 修改端口映射

---

## 常见服务端口占用

| 服务 | 默认端口 | 停止命令 |
|------|----------|----------|
| Nginx | 80 | `sudo systemctl stop nginx` |
| Apache | 80 | `sudo systemctl stop apache2` |
| OpenResty | 80 | `sudo systemctl stop openresty` |
| 1Panel | 自定义 | 查看 `/etc/1panel/conf/conf.json` |

---

## 验证解决方案

### 检查端口是否释放

```bash
sudo ss -tulnp | grep ":80 "
```

如果没有输出，说明端口已释放。

### 启动 Docker 容器

```bash
docker compose up -d
docker compose ps
```

### 测试访问

```bash
# 测试 HTTP
curl http://localhost:80

# 或使用修改后的端口
curl http://localhost:8080
```

---

## 相关文档

- [1Panel 部署指南](./1panel-deployment-guide.md)
- [Docker 端口映射](https://docs.docker.com/compose/compose-file/compose-file-v3/#ports)
- [1Panel 网站管理](https://1panel.cn/docs/user_manual/websites/)
