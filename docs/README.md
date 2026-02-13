# 赛博生成 - 项目文档
自动
欢迎来到赛博生成项目的文档中心。本项目是一个基于 Next.js 的全栈应用，提供人工智能品牌推广解决方案。

## 📚 文档目录

### 🚀部署文档

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [首次部署指南](deployment/first-time-deploy.md) | 第一次部署项目的完整指南 | 新项目部署 |
| [部署指南](deployment/deploy-guide.md) | 部署相关的详细说明 | 生产环境部署 |
| [简化版自动化部署](deployment/simple-auto-deploy.md) | 1Panel 环境的简单自动化部署 | 1Panel 用户推荐 |
| [Webhook 运行时选择指南](deployment/webhook-runtime-guide.md) | 选择 Python 或 Node.js 版本 | 运行时安装问题 |

### 📖 使用指南

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [Cookie 重置工具](guides/cookie-reset.md) | 解决 Cookie 值不匹配问题 | 登录问题排查 |
| [Git 远程仓库配置](guides/git-remote-setup.md) | 配置 GitHub 远程仓库 | Git 推送失败 |

### 🔧 参考文档

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [API 参考](reference/api-reference.md) | API 接口文档 | 开发参考 |
| [项目结构](reference/project-structure.md) | 项目文件和目录结构 | 了解项目结构 |

### 🚨 故障排查

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [Webhook 快速修复](troubleshooting/webhook-quick-fix.md) | Webhook 端点无法访问 | 自动化部署问题 |
| [Webhook 项目路径配置](troubleshooting/webhook-project-path.md) | 项目路径错误导致部署失败 | Git 仓库路径问题 |
| [Webhook 访问故障排查](troubleshooting/webhook-access.md) | 完整的 Webhook 故障排查指南 | 深入排查 |

## 🎯 快速开始

### 我是新用户 🆕

1. **[首次部署指南](deployment/first-time-deploy.md)** - 5分钟快速部署项目

### 我使用 1Panel 部署 🚀

1. **[简化版自动化部署](deployment/simple-auto-deploy.md)** - 配置简单的自动化部署
   - 只需 5 分钟配置
   - 推送代码自动部署
   - 无需复杂构建

### 我需要部署项目 🚀

1. **[首次部署指南](deployment/first-time-deploy.md)** - 第一次部署
2. **[部署指南](deployment/deploy-guide.md)** - 部署相关详细说明

## 🔥 一键修复

### 数据库问题

遇到数据库问题？只需运行：

```bash
bash scripts/fix-database.sh
```

这个命令可以解决：
- ✅ 表不存在（如 partners 表、notifications 表等）
- ✅ 数据库连接失败
- ✅ 数据初始化问题

### Cookie 登录问题

遇到"Cookie 值不匹配"问题？

1. 访问 Cookie 重置工具：`https://your-domain.com/reset-cookie`
2. 按页面指引操作
3. 详细说明：[Cookie 重置工具](guides/cookie-reset.md)

## 📦 项目结构

```
saibosc/
├── docs/                    # 文档目录
│   ├── deployment/          # 部署文档
│   ├── guides/              # 使用指南
│   └── reference/           # 参考文档
├── scripts/                 # 脚本工具
│   ├── dev.sh              # 开发服务器
│   ├── deploy.sh           # 部署脚本
│   ├── fix-database.sh     # 数据库修复
│   └── ...
├── src/                     # 源代码
│   ├── app/                # Next.js App Router
│   ├── components/         # React 组件
│   ├── contexts/           # React Context
│   ├── hooks/              # 自定义 Hooks
│   ├── lib/                # 工具函数
│   └── storage/            # 存储配置
├── docker/                  # Docker 配置
├── public/                  # 静态资源
└── 配置文件...
```

## 🛠️ 常用脚本

| 脚本 | 用途 |
|------|------|
| `scripts/dev.sh` | 启动开发服务器 |
| `scripts/deploy.sh` | 部署项目 |
| `scripts/fix-database.sh` | 修复数据库 |
| `scripts/clean.sh` | 清理项目 |
| `scripts/generate-ssh-key.sh` | 生成 SSH 密钥 |

详细说明请参考：[Scripts 工具集](../scripts/README.md)

## 🔐 管理员账号

- **用户名**: `admin`
- **密码**: `admin123`
- **管理后台**: `/admin`
- **登录页面**: `/admin/login`

⚠️ **重要提示**：首次登录后，建议立即修改密码！

## 📞 获取帮助

如果遇到问题：

1. 查看相关文档
2. 使用诊断工具
3. 查看 [主 README](../README.md)

## 📝 文档贡献

如果您发现文档有错误或需要补充，请：
1. Fork 本项目
2. 创建新分支
3. 修改文档
4. 提交 Pull Request

---

**最后更新**: 2025-02-12
