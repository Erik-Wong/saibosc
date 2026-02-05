# 赛博生成官网 - OpenResty 部署

本目录包含部署到 OpenResty 服务器的所有脚本和配置文件。

## 快速开始

### 1. 环境准备

确保服务器已安装：

```bash
# 检查 OpenResty
openresty -v

# 检查 Node.js
node --version

# 检查 pnpm
pnpm --version

# 检查 PM2
pm2 --version
```

### 2. 上传项目

```bash
# 压缩项目（排除 node_modules）
tar -czf saibosc.tar.gz --exclude=node_modules --exclude=.next --exclude=.git .

# 上传到服务器
scp saibosc.tar.gz user@your-server:/tmp/

# 在服务器上解压
ssh user@your-server
cd /tmp
tar -xzf saibosc.tar.gz -C /tmp/saibosc
```

### 3. 配置环境变量

```bash
cd /tmp/saibosc
nano .env.production
```

添加必要的配置：

```bash
PG_HOST=your-database-host
PG_PORT=5432
PG_DATABASE=website_sbsc
PG_USER=saibosc_user
PG_PASSWORD=your_password
PG_SSL=false
NODE_ENV=production
PORT=5000
```

### 4. 运行部署

```bash
sudo ./deploy/deploy.sh production
```

### 5. 配置域名

编辑 OpenResty 配置：

```bash
sudo nano /etc/openresty/sites-available/saibosc.conf
```

修改 `server_name` 为你的域名：

```nginx
server_name your-domain.com www.your-domain.com;
```

重启 OpenResty：

```bash
sudo openresty -t
sudo openresty -s reload
```

## 文件说明

### 脚本

- **deploy.sh**: 首次部署脚本
  - 创建目录结构
  - 安装依赖
  - 配置服务
  - 启动应用

- **update.sh**: 更新脚本
  - 备份现有版本
  - 部署新版本
  - 重启服务

- **rollback.sh**: 回滚脚本
  - 恢复指定版本
  - 回滚数据库（可选）

### 配置

- **openresty/saibosc.conf**: OpenResty 虚拟主机配置
  - 反向代理
  - 静态文件处理
  - Gzip 压缩
  - SSL 配置（需取消注释）

- **pm2/ecosystem.config.json**: PM2 进程管理配置
  - 应用配置
  - 日志配置
  - 环境变量

## 日常运维

### 查看应用状态

```bash
pm2 status
pm2 logs saibosc-app
```

### 重启应用

```bash
pm2 restart saibosc-app
```

### 更新应用

```bash
# 上传新代码
scp -r /path/to/projects user@your-server:/tmp/saibosc-new

# 运行更新脚本
cd /tmp/saibosc-new
sudo ./deploy/update.sh
```

### 回滚应用

```bash
# 列出备份版本
ls -lt /opt/saibosc_backup/

# 回滚到版本 1
sudo ./deploy/rollback.sh 1
```

### 查看日志

```bash
# 应用日志
pm2 logs saibosc-app

# OpenResty 访问日志
sudo tail -f /var/log/openresty/saibosc-access.log

# OpenResty 错误日志
sudo tail -f /var/log/openresty/saibosc-error.log
```

## 故障排查

### 应用无法启动

```bash
# 检查 PM2 日志
pm2 logs saibosc-app --lines 100

# 检查端口占用
sudo netstat -tuln | grep 5000
```

### 502 Bad Gateway

```bash
# 检查后端应用
pm2 status

# 重启应用
pm2 restart saibosc-app
```

### OpenResty 配置错误

```bash
# 测试配置
sudo openresty -t

# 查看错误日志
sudo tail -f /var/log/openresty/error.log
```

## 详细文档

完整的部署文档请参考：

- **[OpenResty 部署指南](../docs/openresty-deployment-guide.md)**

## 目录结构

部署后的目录结构：

```
/opt/
├── saibosc/                 # 应用目录
│   ├── .next/              # Next.js 构建
│   ├── node_modules/       # 依赖
│   ├── src/                # 源代码
│   ├── public/             # 静态资源
│   ├── .env.production     # 环境变量
│   ├── package.json        # 依赖配置
│   └── ecosystem.config.json  # PM2 配置
│
├── saibosc_backup/          # 备份目录
│   ├── v1/                 # 版本 1
│   ├── v2/                 # 版本 2
│   └── ...
│
└── logs/                   # 日志目录
    ├── pm2/                # PM2 日志
    ├── openresty/          # OpenResty 日志
    └── app/                # 应用日志
```

## 注意事项

1. **首次部署前** 确保数据库已创建并配置正确
2. **修改域名后** 必须重启 OpenResty
3. **更新代码前** 建议先测试新版本
4. **定期备份** 数据库和配置文件
5. **监控日志** 及时发现问题

## 支持

如遇到问题，请参考详细部署文档或联系技术支持。
