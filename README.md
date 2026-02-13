# 赛博生成官网项目
 
这是一个基于 [Next.js 16](https://nextjs.org) + [shadcn/ui](https://ui.shadcn.com) 的全栈应用项目，由扣子编程 CLI 创建。

## 技术栈

- **框架**: Next.js 16.1.1 (App Router)
- **数据库**: PostgreSQL 17.5
- **ORM**: Drizzle ORM
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **样式**: Tailwind CSS v4
- **表单**: React Hook Form + Zod
- **图标**: Lucide React
- **包管理器**: pnpm 9+
- **TypeScript**: 5.x

## 数据库

本项目使用 PostgreSQL 17.5 数据库，已配置完成：

### 数据库信息

- **版本**: PostgreSQL 17.5
- **数据表**: 4 个
  - `consultations` - 咨询记录
  - `website_sections` - 网站内容板块
  - `theme_settings` - 主题设置
  - `partners` - 合作品牌

### 连接外部 PostgreSQL 服务器

如果您需要连接到外部 PostgreSQL 服务器（例如腾讯云数据库、阿里云 RDS 等），请按以下步骤配置：

#### 1. 安装依赖

```bash
pnpm install pg
```

#### 2. 配置环境变量

编辑 `.env.local` 文件，添加以下配置：

```bash
# 数据库主机地址（服务器公网 IP 或域名）
PG_HOST=your-server-ip

# 数据库端口（默认 5432）
PG_PORT=5432

# 数据库名称
PG_DATABASE=saibosc

# 数据库用户名
PG_USER=saibosc_user

# 数据库密码
PG_PASSWORD=your_secure_password

# 启用 SSL（如果配置了 SSL）
PG_SSL=true

# 连接池最大连接数
PG_MAX_CONNECTIONS=10

# 连接空闲超时时间（毫秒）
PG_IDLE_TIMEOUT=10000
```

#### 3. 测试连接

##### 方法一：使用命令行脚本

```bash
npm run test-db
```

##### 方法二：使用 Web 界面

启动开发服务器后，访问：
```
http://localhost:5000/database-test
```

##### 方法三：使用 API

```bash
# 基础连接测试
curl http://localhost:5000/api/database/test?action=basic

# 完整测试
curl http://localhost:5000/api/database/test?action=full

# 配置测试
curl http://localhost:5000/api/database/test?action=config

# 查询测试
curl http://localhost:5000/api/database/test?action=query
```

#### 4. 使用配置文件（推荐）

除了使用环境变量，您还可以使用配置文件管理数据库连接。

##### 创建配置文件

```bash
# 复制示例文件
cp database.config.example.json database.config.json

# 或者通过 Web 界面创建
# 访问：http://localhost:5000/database-config
```

##### 编辑配置文件

编辑 `database.config.json` 文件：

```json
{
  "connections": {
    "default": {
      "enabled": true,
      "数据库配置": {
        "host": "your-server-ip",
        "port": 5432,
        "database": "saibosc",
        "user": "saibosc_user",
        "password": "your_secure_password"
      }
    }
  }
}
```

##### 配置优先级

配置读取优先级：**配置文件 > 环境变量**

如果配置文件存在，系统将优先使用配置文件中的配置。

##### 配置管理界面

访问配置管理页面：
```
http://localhost:5000/database-config
```

功能包括：
- 查看当前配置
- 表单编辑配置
- JSON 编辑配置
- 导入/导出配置
- 配置备份管理

详细配置说明请参考：[数据库配置文件使用指南](./docs/database-config-guide.md)

#### 5. 数据迁移

##### 从内置数据库迁移到外部数据库

```bash
# 使用 API 迁移
curl http://localhost:5000/api/database/migrate

# 或使用 npm script
npm run migrate-db:api

# 或使用脚本初始化（创建表和示例数据）
npm run migrate-db
```

迁移完成后，外部数据库将包含：

| 表名 | 说明 | 记录数 |
|------|------|--------|
| consultations | 咨询记录 | 4 |
| theme_settings | 主题设置 | 4 |
| website_sections | 网站板块 | 6 |

##### 验证迁移结果

```bash
curl http://localhost:5000/api/database/test?action=query
```

详细迁移指南请参考：[外部数据库迁移指南](./docs/external-database-migration.md)

#### 6. 服务器配置

如果需要在服务器上安装和配置 PostgreSQL，请参考详细指南：

👉 [PostgreSQL 服务器配置指南](./docs/postgresql-setup-guide.md)

### 数据库管理

```bash
# 查看数据库信息
curl http://localhost:5000/api/database/info

# 初始化数据库
curl -X POST http://localhost:5000/api/database/init

# 导出数据备份
curl http://localhost:5000/api/database/export > backup.json

# 导入数据恢复
curl -X POST http://localhost:5000/api/database/import -d @backup.json
```

### 数据库连接库

本项目支持两种数据库连接方式：

1. **默认方式（推荐）**: 使用 `coze-coding-dev-sdk` 的 `getDb()` 方法
2. **自定义方式**: 使用 `src/lib/database-connection.ts` 提供的连接工具

自定义连接工具提供：
- 连接池管理
- 事务支持
- 连接状态监控
- 详细的连接测试

**注意**: 如果配置了外部 PostgreSQL 连接，应用会自动使用自定义连接工具。

## 快速开始

### 启动开发服务器

```bash
coze dev
```

启动后，在浏览器中打开 [http://localhost:5000](http://localhost:5000) 查看应用。

开发服务器支持热更新，修改代码后页面会自动刷新。

### 管理员账号

项目已预置管理员账号，用于访问管理后台：

- **用户名**: `admin`
- **密码**: `admin123`
- **管理后台地址**: `/admin`
- **登录页面**: `/admin/login`

首次登录后，建议立即修改密码。

### 诊断工具

项目提供可视化的诊断工具，帮助解决常见问题：

| 工具 | 地址 | 功能 |
|------|------|------|
| Cookie 重置工具 | `/reset-cookie` | 解决 Cookie 值不匹配问题 |
| 认证诊断 | `/debug/auth` | 查看登录状态和 Cookie 信息 |
| Cookie 诊断 | `/debug/cookies` | 详细的 Cookie 调试信息 |

### 构建生产版本

```bash
coze build
```

### 启动生产服务器

```bash
coze start
```

## 项目结构

```
src/
├── app/                      # Next.js App Router 目录
│   ├── layout.tsx           # 根布局组件
│   ├── page.tsx             # 首页
│   ├── globals.css          # 全局样式（包含 shadcn 主题变量）
│   └── [route]/             # 其他路由页面
├── components/              # React 组件目录
│   └── ui/                  # shadcn/ui 基础组件（优先使用）
│       ├── button.tsx
│       ├── card.tsx
│       └── ...
├── lib/                     # 工具函数库
│   └── utils.ts            # cn() 等工具函数
└── hooks/                   # 自定义 React Hooks（可选）
```

## 核心开发规范

### 1. 组件开发

**优先使用 shadcn/ui 基础组件**

本项目已预装完整的 shadcn/ui 组件库，位于 `src/components/ui/` 目录。开发时应优先使用这些组件作为基础：

```tsx
// ✅ 推荐：使用 shadcn 基础组件
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function MyComponent() {
  return (
    <Card>
      <CardHeader>标题</CardHeader>
      <CardContent>
        <Input placeholder="输入内容" />
        <Button>提交</Button>
      </CardContent>
    </Card>
  );
}
```

**可用的 shadcn 组件清单**

- 表单：`button`, `input`, `textarea`, `select`, `checkbox`, `radio-group`, `switch`, `slider`
- 布局：`card`, `separator`, `tabs`, `accordion`, `collapsible`, `scroll-area`
- 反馈：`alert`, `alert-dialog`, `dialog`, `toast`, `sonner`, `progress`
- 导航：`dropdown-menu`, `menubar`, `navigation-menu`, `context-menu`

更多组件请参考 `src/components/ui/` 目录。

### 2. 样式开发

**使用 Tailwind CSS**

本项目使用 Tailwind CSS v4 进行样式开发：

```tsx
// ✅ 推荐：使用 Tailwind CSS
<div className="flex items-center justify-center p-4 bg-blue-500 rounded-lg">
  <span className="text-white font-semibold">内容</span>
</div>

// ❌ 不推荐：使用内联样式
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
  <span style={{ color: 'white', fontWeight: 'bold' }}>内容</span>
</div>
```

**自定义颜色**

在 `src/app/globals.css` 中已经预定义了主题颜色变量，可以通过 Tailwind 使用：

```tsx
<div className="bg-primary text-primary-foreground">主色背景</div>
<div className="bg-secondary text-secondary-foreground">次色背景</div>
<div className="bg-accent text-accent-foreground">强调色背景</div>
```

### 3. 类型安全

**使用 TypeScript**

本项目使用 TypeScript 进行类型安全开发：

```tsx
// ✅ 推荐：明确定义类型
interface User {
  id: string;
  name: string;
  email: string;
}

function UserProfile({ user }: { user: User }) {
  return <div>{user.name}</div>;
}

// ❌ 不推荐：使用 any
function UserProfile({ user }: { user: any }) {
  return <div>{user.name}</div>;
}
```

### 4. 路径别名

**使用 @/ 别名**

本项目已配置路径别名，推荐使用 `@/` 开头的路径：

```tsx
// ✅ 推荐：使用路径别名
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

// ❌ 不推荐：使用相对路径
import { Button } from '../../../components/ui/button';
import { formatDate } from '../../../lib/utils';
```

## 数据库表结构

### consultations（咨询记录）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键 |
| name | VARCHAR(128) | 姓名 |
| phone | VARCHAR(20) | 电话 |
| company | VARCHAR(255) | 公司 |
| requirement | TEXT | 需求 |
| status | VARCHAR(50) | 状态 |
| remark | TEXT | 备注 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### website_sections（网站内容板块）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键 |
| section_key | VARCHAR(50) | 板块标识 |
| section_title | VARCHAR(255) | 板块标题 |
| section_description | TEXT | 板块描述 |
| items | JSONB | 内容项 |
| display_order | INTEGER | 显示顺序 |
| is_active | BOOLEAN | 是否启用 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### theme_settings（主题设置）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键 |
| key | VARCHAR(50) | 设置键 |
| value | TEXT | 设置值 |
| description | TEXT | 描述 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### partners（合作品牌）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键 |
| name | VARCHAR(255) | 品牌名称 |
| logo | TEXT | Logo URL |
| display_order | INTEGER | 显示顺序 |
| is_active | BOOLEAN | 是否启用 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

## 部署指南

### 简化版自动化部署（推荐用于 1Panel）

如果您使用 **1Panel** 部署项目，推荐使用简化版自动化部署方案：

- ✅ **极简配置**：只需 5 分钟完成
- ✅ **无需构建**：利用 1Panel 的构建能力
- ✅ **自动部署**：推送代码后自动拉取并重启
- ✅ **支持多种重启方式**：1Panel、Docker Compose、PM2
- ✅ **双版本支持**：Python 和 Node.js 两种版本可选
- ✅ **自动检测**：自动选择可用的运行时

**配置方法：**

```bash
# 1. 上传脚本到服务器
# Python 版本（推荐，轻量级）
scp scripts/simple-webhook.py root@your-server-ip:/www/wwwroot/saibosc/scripts/

# 或 Node.js 版本
scp scripts/simple-webhook.js root@your-server-ip:/www/wwwroot/saibosc/scripts/

# 配置脚本（必须）
scp scripts/simple-webhook-setup.sh root@your-server-ip:/www/wwwroot/saibosc/scripts/

# 2. SSH 登录服务器并运行配置脚本
ssh root@your-server-ip
cd /www/wwwroot/saibosc
bash scripts/simple-webhook-setup.sh

# 3. 配置 GitHub Webhook
# 按照脚本输出的说明配置
```

**版本选择：**

脚本会自动检测可用的运行时：
- 如果只有 Python3 → 自动使用 Python 版本
- 如果只有 Node.js → 自动使用 Node.js 版本
- 如果两者都有 → 提示你选择

**手动指定版本：**

```bash
# 强制使用 Python 版本
export USE_PYTHON=true
bash scripts/simple-webhook-setup.sh

# 强制使用 Node.js 版本
export USE_PYTHON=false
bash scripts/simple-webhook-setup.sh
```

详细配置说明请参考：[简化版自动化部署指南](./docs/deployment/simple-auto-deploy.md)

### Docker 部署

项目支持使用 Docker 进行快速部署，详见：[首次部署指南](./docs/deployment/first-time-deploy.md)

### 环境要求

- Docker 20.10+
- Docker Compose 2.0+
- 至少 2GB 可用内存
- 至少 10GB 可用磁盘空间

### 快速部署

```bash
# 1. 验证配置
bash scripts/verify.sh

# 2. 配置环境变量
nano .env

# 3. 部署
bash scripts/deploy.sh init
```

### 部署方案对比

| 特性 | Docker | 1Panel | OpenResty | Vercel |
|------|--------|--------|-----------|--------|
| 部署难度 | ⭐⭐ | ⭐ | ⭐⭐⭐ | ⭐ |
| 每月成本 | $5-10 | $5-10 | $3-5 | $20+ |
| 性能 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| 运维要求 | ⭐⭐ | ⭐ | ⭐⭐⭐⭐ | ⭐ |
| 扩展性 | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

## 🚨 常见问题快速修复

### 问题 1：数据库表不存在（如 partners 表）

**错误信息：** `error: relation "partners" does not exist`

**快速修复（只需一个命令）：**

```bash
bash scripts/fix-database.sh
```

这个脚本会：
- ✅ 自动检查所有必需的表
- ✅ 自动创建缺失的表
- ✅ 自动添加示例数据
- ✅ 重启应用服务

### 问题 2：数据库连接失败

**错误信息：** `Error: connect ECONNREFUSED`

**快速修复：**

```bash
bash scripts/fix-database.sh
```

### 问题 3：登录后提示"Cookie 值不匹配"

**错误信息：** `Cookie 值不匹配，请重新登录`

**原因：** 浏览器中的 Cookie 值与数据库中的用户 ID 不一致。

**快速修复（推荐使用可视化工具）：**

1. 访问 **Cookie 重置工具**：`https://你的域名/reset-cookie`
2. 按页面指引操作：
   - 清除浏览器 Cookie（F12 → Application → Cookies）
   - 关闭所有浏览器窗口
   - 点击"清除服务器端 Cookie"按钮
   - 重新登录

详细说明请参考：[Cookie 重置工具使用指南](./COOKIE_RESET_VISUAL_GUIDE.md)

**备用方法（命令行）：**

```bash
# 1. 清除服务器端 Cookie（如需要）
# 2. 清除浏览器 Cookie（F12 → Application → Cookies）
# 3. 重新登录
```

### 问题 4：部署后遇到错误

**快速修复：**

```bash
# 修复数据库（解决大部分问题）
bash scripts/fix-database.sh

# 查看日志
docker compose logs app

# 查看状态
docker compose ps
```

## 📚 文档

完整的文档请访问 [docs/](./docs/) 目录。

### 快速链接

- **[文档中心](./docs/)** - 所有文档的索引页面
- **[简化版自动化部署](./docs/deployment/simple-auto-deploy.md)** - 1Panel 环境的简单自动化部署
- **[Webhook 运行时选择指南](./docs/deployment/webhook-runtime-guide.md)** - 选择 Python 或 Node.js 版本
- **[Git 远程仓库配置](./docs/guides/git-remote-setup.md)** - 配置 GitHub 远程仓库
- **[Webhook 快速修复](./docs/troubleshooting/webhook-quick-fix.md)** - Webhook 端点无法访问
- **[首次部署指南](./docs/deployment/first-time-deploy.md)** - 第一次部署项目
- **[部署指南](./docs/deployment/deploy-guide.md)** - 部署相关的详细说明
- **[Cookie 重置工具](./docs/guides/cookie-reset.md)** - 解决 Cookie 登录问题
- **[API 参考](./docs/reference/api-reference.md)** - API 接口文档
- **[项目结构](./docs/reference/project-structure.md)** - 项目结构说明

## 重要提示

1. **必须使用 pnpm** 作为包管理器
2. **优先使用 shadcn/ui 组件** 而不是从零开发基础组件
3. **遵循 Next.js App Router 规范**，正确区分服务端/客户端组件
4. **使用 TypeScript** 进行类型安全开发
5. **使用 `@/` 路径别名** 导入模块（已配置）

---

## 项目维护

### 可用脚本

项目提供以下实用脚本：

```bash
# 修复数据库（创建缺失的表、添加示例数据）
bash scripts/fix-database.sh

# 清理项目（删除临时文件、缓存）
bash scripts/clean.sh

# 部署项目
bash scripts/deploy.sh

# 验证配置
bash scripts/verify.sh
```
