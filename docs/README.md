# 赛博生成 - 项目文档

欢迎来到赛博生成项目的文档中心。

## 📋 文档列表

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [QUICK_START.md](./QUICK_START.md) | 快速开始指南 | 首次部署、日常运维、故障修复 |
| [CHEATSHEET.md](./CHEATSHEET.md) | 快速参考卡片 | 常用命令速查 |

## 🚀 快速导航

### 我是新用户 🆕

1. **[快速开始](./QUICK_START.md)** - 5分钟快速部署项目
2. **[快速参考卡片](./CHEATSHEET.md)** - 常用命令速查

### 我遇到问题了 🐛

1. **[快速开始](./QUICK_START.md)** - 查看故障修复部分
2. **[快速参考卡片](./CHEATSHEET.md)** - 常见问题快速修复

## 🔥 一键修复

遇到数据库问题？只需运行：

```bash
# 智能模式：检查并补充缺失的数据（不会删除现有数据，推荐）
bash scripts/fix-database.sh

# 强制模式：删除所有数据并重新初始化（会删除所有数据，谨慎使用）
bash scripts/fix-database.sh --force
```

这个命令可以解决以下问题：
- ✅ 表不存在（如 partners 表、notifications 表等）
- ✅ 数据库连接失败
- ✅ 数据初始化问题
- ✅ 初始数据缺失
- ✅ 后台管理模块显示空数据

## 📦 初始数据说明

系统会在首次部署时自动创建以下初始数据：

### 网站板块（website_sections）
- `hero` - 主横幅
- `core_advantage` - 核心优势（4项）
- `features` - 核心功能（4项）
- `workflow` - 使用流程（4步）
- `pricing` - 订阅方案（3个套餐）

### 主题设置（theme_settings）
- `theme_mode` - 主题模式（默认：dark）
- `primary_color` - 主色调（默认：#3b82f6）
- `secondary_color` - 次要颜色（默认：#8b5cf6）
- `accent_color` - 强调颜色（默认：#06b6d4）
- `site_name` - 站点名称（默认：赛博生成）
- `site_description` - 站点描述
- `contact_email` - 联系邮箱
- `contact_phone` - 联系电话

### 合作品牌（partners）
- 6个示例品牌（可在管理平台上传Logo替换）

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

## 🎛️ 后台管理

### 访问管理平台
- 管理平台：http://localhost/admin
- 默认账号：admin / admin123

### 管理功能
- **咨询管理**：查看和处理客户咨询，支持状态更新和备注
- **内容管理**：编辑网站各个板块的内容（Hero、核心优势、功能、流程、定价）
- **主题管理**：配置网站主题和配色方案
- **合作品牌**：管理合作伙伴Logo和信息
- **数据管理**：初始化和修复数据库
- **用户管理**：管理管理员账号和密码

### 内容管理功能详情

#### 1. 订阅方案管理
- 支持自定义方案名称、描述、价格和单位
- 可标记为"推荐方案"显示高亮效果
- **价格隐藏功能**：可通过"显示价格"开关控制前端是否显示价格信息

#### 2. 其他板块管理
- **核心优势**：配置图标、标题、描述和主题颜色
- **核心功能**：配置图标、标题、描述和功能特性列表
- **使用流程**：配置步骤编号、标题和描述
- **合作品牌**：上传和管理品牌Logo图片

## 💻 常用命令

### 部署命令

```bash
# 首次部署
bash scripts/deploy.sh init

# 启动服务
bash scripts/deploy.sh up

# 查看状态
bash scripts/deploy.sh status

# 查看日志
bash scripts/deploy.sh logs

# 重启服务
bash scripts/deploy.sh restart

# 停止服务
bash scripts/deploy.sh down
```

### 修复命令

```bash
# 修复数据库（自动检查并补充缺失的数据）- 推荐
bash scripts/fix-database.sh

# 强制重新初始化数据库（删除所有数据并重新创建）
bash scripts/fix-database.sh --force

# 验证配置
bash scripts/verify.sh

# 完全重置（危险）
bash scripts/clean.sh
```

### Docker 命令

```bash
# 查看容器状态
docker compose ps

# 查看日志
docker compose logs -f

# 重启应用
docker compose restart app

# 重启数据库
docker compose restart db

# 进入数据库
docker compose exec db psql -U saibosc_user -d website_sbsc

# 备份数据库
docker compose exec db pg_dump -U saibosc_user website_sbsc > backup.sql

# 恢复数据库
cat backup.sql | docker compose exec -T db psql -U saibosc_user -d website_sbsc
```

## 📊 数据库表结构

| 表名 | 说明 | 主要用途 |
|------|------|----------|
| `consultations` | 咨询记录 | 存储客户咨询信息 |
| `website_sections` | 网站板块 | 存储网站各板块内容（Hero、优势、功能、流程、定价） |
| `theme_settings` | 主题设置 | 存储主题配置、站点信息 |
| `partners` | 合作品牌 | 存储合作伙伴信息 |
| `users` | 用户管理 | 存储管理员账号 |
| `notifications` | 通知系统 | 存储系统通知消息 |

## 🌐 访问地址

```
主站: http://localhost
管理平台: http://localhost/admin
```

## 🔐 环境变量

编辑 `.env` 文件：

```bash
# 数据库密码（建议修改）
DB_PASSWORD=your_secure_password

# 站点URL（生产环境修改为实际域名）
SITE_URL=https://your-domain.com
```

## 🆘 获取帮助

- 查看 [快速开始](./QUICK_START.md)
- 查看 [快速参考卡片](./CHEATSHEET.md)
- 查看 [脚本使用指南](../scripts/README.md)
