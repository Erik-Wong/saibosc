# 自定义域名配置指南

## 当前配置状态

项目已配置支持以下自定义域名：
- saibosc.com
- www.saibosc.com

## 配置文件

### 1. `.coze` 配置文件
```toml
[project]
requires = ["nodejs-24"]

[dev]
build = ["bash", "./scripts/prepare.sh"]
run = ["bash", "./scripts/dev.sh"]
deps = ["git"]

[deploy]
build = ["bash","./scripts/build.sh"]
run = ["bash","./scripts/start.sh"]
deps = ["git"]

# 自定义域名配置
[domain]
name = "saibosc.com"
```

### 2. `next.config.ts` 配置
```typescript
const nextConfig: NextConfig = {
  allowedDevOrigins: ['*.dev.coze.site', 'saibosc.com', 'www.saibosc.com'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'saibosc.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.saibosc.com',
        pathname: '/**',
      },
    ],
  },
  // ... 其他配置
};
```

## 部署步骤

### 在 Coze 平台配置自定义域名

1. **登录 Coze 平台**
   - 访问 Coze 部署控制台

2. **进入项目设置**
   - 找到你的项目
   - 进入"设置" > "域名配置"

3. **添加自定义域名**
   - 点击"添加域名"
   - 输入 `saibosc.com`
   - 输入 `www.saibosc.com`（可选，用于 www 子域名）

4. **DNS 配置**
   - Coze 平台会提供 CNAME 记录
   - 登录域名管理面板（如阿里云、腾讯云等）
   - 添加以下 DNS 记录：

```
类型: CNAME
主机记录: @
记录值: [Coze 提供的 CNAME 记录]
```

对于 www 子域名：
```
类型: CNAME
主机记录: www
记录值: [Coze 提供的 CNAME 记录]
```

5. **验证域名**
   - 返回 Coze 平台
   - 点击"验证域名"
   - 等待 DNS 生效（通常需要 10-60 分钟）

## 故障排查

### 问题：访问域名显示 "Not Found"

#### 可能原因 1：DNS 未生效
**解决方案：**
- 使用 `nslookup` 或 `dig` 命令检查 DNS 解析：
  ```bash
  nslookup saibosc.com
  ```
- 确认解析结果是否指向 Coze 提供的 CNAME 记录
- 如果未生效，等待 24 小时后再试

#### 可能原因 2：项目未正确部署
**解决方案：**
- 在 Coze 平台检查部署状态
- 确认项目已成功部署
- 检查部署日志是否有错误
- 重新部署项目

#### 可能原因 3：HTTPS 证书未配置
**解决方案：**
- Coze 平台通常会自动配置 HTTPS 证书
- 如果证书未生效，联系 Coze 技术支持

#### 可能原因 4：路由配置问题
**解决方案：**
- 确认 Next.js 项目中根路径 `/` 有对应的页面
- 检查 `src/app/page.tsx` 文件是否存在
- 确认文件内容是有效的 React 组件

### 测试命令

#### 本地测试
```bash
# 测试首页
curl http://localhost:5000

# 测试管理平台
curl http://localhost:5000/admin

# 测试 API
curl http://localhost:5000/api/website-sections?activeOnly=true
```

#### 远程测试
```bash
# 测试域名解析
nslookup saibosc.com

# 测试 HTTP 响应
curl -I https://saibosc.com

# 测试 HTTPS
curl -I https://www.saibosc.com
```

## 注意事项

1. **DNS 生效时间**
   - DNS 记录修改后，全球生效时间通常为 10 分钟到 24 小时
   - 某些地区可能需要更长时间

2. **HTTPS 配置**
   - Coze 平台会自动为自定义域名配置 HTTPS 证书
   - 证书配置可能需要额外时间

3. **缓存问题**
   - 浏览器缓存可能导致旧域名解析结果
   - 清除浏览器缓存或使用隐私模式访问

4. **本地开发**
   - 本地开发仍使用 `http://localhost:5000`
   - 自定义域名仅在部署环境生效

## 联系支持

如果以上步骤仍无法解决问题，请联系 Coze 技术支持：
- 提供域名信息
- 提供错误截图
- 提供部署日志
