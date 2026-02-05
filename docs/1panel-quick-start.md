# 1Panel 快速部署指南

本指南帮助你在 5 分钟内通过 1Panel 部署赛博生成官网。

## 前提条件

- ✅ 已安装 1Panel 面板
- ✅ 服务器已安装 Docker
- ✅ 域名已解析到服务器

---

## 快速部署步骤

### 步骤 1: 上传项目文件

1. 登录 1Panel 面板
2. 点击 **文件** → 进入 `/opt/1panel/apps/docker`
3. 创建目录 `saibosc`
4. 上传项目文件到该目录

### 步骤 2: 配置环境变量

1. 进入 `/opt/1panel/apps/docker/saibosc`
2. 复制 `.env.example` 为 `.env`
3. 编辑 `.env`，修改以下配置：

```bash
DB_PASSWORD=你的强密码
SITE_URL=https://你的域名.com
DB_PORT=
```

### 步骤 3: 创建 Compose 应用

1. 点击 **容器** → **Compose**
2. 点击 **创建 Compose**
3. 填写信息：
   - **名称**: `saibosc`
   - **路径**: `/opt/1panel/apps/docker/saibosc`
4. 点击 **确认**

### 步骤 4: 启动服务

1. 在 Compose 列表中找到 `saibosc`
2. 点击 **启动**
3. 等待所有容器启动

### 步骤 5: 初始化数据库

1. 点击 **容器** → 找到 `saibosc-app`
2. 点击 **终端**
3. 执行命令：

```bash
pnpm drizzle-kit push:pg
```

### 步骤 6: 创建网站

1. 点击 **网站** → **创建网站**
2. 选择 **反向代理**
3. 填写信息：
   - **域名**: `你的域名.com`
   - **代理地址**: `http://saibosc-app:5000`
4. 点击 **确认**

### 步骤 7: 配置 SSL

1. 进入网站设置 → **SSL**
2. 点击 **申请证书**
3. 选择 Let's Encrypt
4. 填写域名和邮箱
5. 点击 **申请**
6. 申请成功后点击 **开启 HTTPS**

---

## 完成！🎉

访问你的域名：`https://你的域名.com`

---

## 常用操作

### 查看日志

**容器** → **容器** → 选择容器 → **日志**

### 重启服务

**容器** → **Compose** → `saibosc` → **重启**

### 更新应用

1. 上传新代码到项目目录
2. **容器** → **Compose** → `saibosc` → **重新构建** → **重启**

### 备份数据库

```bash
# 在容器终端中执行
docker compose exec -T db pg_dump -U saibosc_user website_sbsc > backup.sql
```

---

## 端口说明

- `80` - HTTP（自动重定向到 HTTPS）
- `443` - HTTPS

确保防火墙已开放这两个端口。

---

## 故障排查

### 容器无法启动

1. 查看容器日志
2. 检查环境变量配置
3. 确认端口未被占用

### 无法访问网站

1. 检查域名解析
2. 确认防火墙规则
3. 检查容器运行状态

### SSL 证书申请失败

1. 确认域名解析已生效
2. 确认 80 端口已开放
3. 等待几分钟后重试

---

## 详细文档

完整的部署指南请参考：[1Panel 部署指南](./1panel-deployment-guide.md)
