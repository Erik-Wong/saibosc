# 端口占用错误 - 快速修复

## 错误

```
driver failed programming external connectivity: failed to bind port 0.0.0.0:80/tcp: bind: address already in use
```

## 快速修复（3 种方案）

### 方案 1: 停止占用 80 端口的服务

```bash
# 运行自动修复脚本
./scripts/fix-port-conflict.sh
```

或手动停止：

```bash
# 停止 Nginx
sudo systemctl stop nginx

# 或停止 Apache
sudo systemctl stop apache2

# 或停止 OpenResty
sudo systemctl stop openresty
```

然后启动容器：

```bash
docker compose up -d
```

---

### 方案 2: 使用非标准端口（快速测试）

```bash
# 使用备用端口配置
docker compose -f docker-compose-alt-ports.yml up -d
```

访问地址：
- HTTP: `http://your-server-ip:8080`
- HTTPS: `https://your-server-ip:8443`

---

### 方案 3: 使用 1Panel 反向代理（推荐生产环境）

1. **不使用 Docker Compose 的 Nginx**

修改 `docker-compose.yml`，注释掉 nginx 服务或移除端口映射：

```yaml
nginx:
  # ...
  ports:
    # - "80:80"
    # - "443:443"
```

2. **在 1Panel 中创建网站**

   - 网站 → 创建网站 → 反向代理
   - 域名: `your-domain.com`
   - 代理地址: `http://saibosc-app:5000`

3. **在 1Panel 中配置 SSL**

   - 网站设置 → SSL → 申请证书 → 开启 HTTPS

---

## 检查端口占用

```bash
./scripts/check-ports.sh
```

或手动检查：

```bash
sudo lsof -i :80
# 或
sudo ss -tulnp | grep ":80 "
```

## 推荐方案

- **测试环境**: 方案 2（使用非标准端口）
- **生产环境 + 1Panel**: 方案 3（使用 1Panel 反向代理）
- **生产环境 + 专用服务器**: 方案 1（停止占用端口的服务）

## 详细文档

[docs/port-conflict-fix.md](docs/port-conflict-fix.md)
