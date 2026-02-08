# 赛博生成 - 项目文档

欢迎来到赛博生成项目的文档中心。

## 快速导航

### 我是新用户 🆕

1. **[快速开始](./QUICK_START.md)** - 5分钟快速部署项目
2. **[脚本使用指南](./SCRIPTS_GUIDE.md)** - 了解部署脚本的使用方法
3. **[快速参考卡片](./CHEATSHEET.md)** - 常用命令速查

### 我遇到问题了 🐛

1. **[快速开始](./QUICK_START.md)** - 查看故障修复部分
2. **[快速参考卡片](./CHEATSHEET.md)** - 常见问题快速修复

## 文档列表

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [QUICK_START.md](./QUICK_START.md) | 快速开始指南 | 首次部署、日常运维、故障修复 |
| [SCRIPTS_GUIDE.md](./SCRIPTS_GUIDE.md) | 脚本使用指南 | 了解所有脚本功能 |
| [CHEATSHEET.md](./CHEATSHEET.md) | 快速参考卡片 | 快速查找命令 |

## 快速修复

遇到问题？只需运行：

```bash
# 智能模式：检查并补充缺失的数据（不会删除现有数据，推荐）
bash scripts/fix-database.sh

# 强制模式：删除所有数据并重新初始化（会删除所有数据，谨慎使用）
bash scripts/fix-database.sh --force
```

这个命令可以解决所有数据库问题，包括：
- 表不存在（如 partners 表）
- 数据库连接失败
- 数据初始化问题
- 初始数据缺失
- 后台管理模块显示空数据

## 初始数据说明

系统会在首次部署时自动创建以下初始数据：

### 网站板块（website_sections）
- Hero - 主横幅
- Core Advantage - 核心优势（4项）
- Features - 核心功能（4项）
- Workflow - 使用流程（4步）
- Pricing - 订阅方案（3个套餐）

### 主题设置（theme_settings）
- 主题模式、配色方案
- 站点名称和描述
- 联系邮箱和电话

### 合作品牌（partners）
- 6个示例品牌（可在管理平台上传Logo）

### 初始管理员账号（users）
- 用户名：admin
- 密码：admin123
- 角色：管理员
- 邮箱：admin@saibosc.com

**重新初始化数据：**

```bash
# 智能模式：检查并补充缺失的数据（不会删除现有数据）
bash scripts/fix-database.sh

# 强制模式：删除所有数据并重新初始化（会删除所有数据，谨慎使用）
bash scripts/fix-database.sh --force
```

## 后台管理

### 访问管理平台
- 管理平台：http://localhost/admin
- 默认账号：admin / admin123

### 管理功能
- **咨询管理**：查看和处理客户咨询
- **内容管理**：编辑网站各个板块的内容
- **主题管理**：配置网站主题和配色
- **合作品牌**：管理合作伙伴Logo和信息
- **数据管理**：初始化和修复数据库
- **用户管理**：管理管理员账号和密码

## 常用命令

```bash
# 部署
bash scripts/deploy.sh init

# 查看状态
docker compose ps

# 查看日志
docker compose logs -f

# 修复数据库
bash scripts/fix-database.sh

# 重启服务
docker compose restart
```

## 获取帮助

- 查看 [快速开始](./QUICK_START.md)
- 查看 [脚本使用指南](./SCRIPTS_GUIDE.md)
- 查看 [快速参考卡片](./CHEATSHEET.md)
