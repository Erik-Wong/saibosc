# 项目结构

本文档描述了赛博生成项目的完整文件和目录结构。

## 📁 目录结构

```
saibosc/
├── .github/                    # GitHub 配置
│   └── workflows/
│       └── deploy.yml          # GitHub Actions 自动化部署
│
├── .coze                       # Coze CLI 配置
│
├── docs/                       # 项目文档
│   ├── README.md               # 文档索引
│   ├── deployment/             # 部署文档
│   │   ├── first-time-deploy.md
│   │   ├── deploy-guide.md
│   │   ├── auto-deployment.md
│   │   ├── github-actions.md
│   │   └── github-actions-checklist.md
│   ├── guides/                 # 使用指南
│   │   └── cookie-reset.md
│   └── reference/              # 参考文档
│       └── api-reference.md
│
├── docker/                     # Docker 配置
│   ├── nginx/
│   │   ├── nginx.conf          # Nginx 主配置
│   │   └── conf.d/             # Nginx 站点配置
│   └── postgres/
│       └── init/               # PostgreSQL 初始化脚本
│
├── public/                     # 静态资源
│   ├── logo.png                # 网站 Logo
│   └── ...
│
├── scripts/                    # 脚本工具
│   ├── README.md               # 脚本使用说明
│   ├── dev.sh                  # 启动开发服务器
│   ├── prepare.sh              # 准备开发环境
│   ├── clean.sh                # 清理项目
│   ├── deploy.sh               # 部署项目
│   ├── fix-database.sh         # 修复数据库
│   ├── verify.sh               # 验证配置
│   ├── webhook-deploy.sh       # Webhook 部署脚本
│   ├── webhook-server.js       # Webhook 服务器
│   ├── setup-webhook.sh        # Webhook 配置向导
│   ├── webhook-deploy.service  # systemd 服务配置
│   └── generate-ssh-key.sh     # SSH 密钥生成器
│
├── src/                        # 源代码
│   ├── app/                    # Next.js App Router
│   │   ├── admin/              # 管理后台
│   │   │   ├── login/          # 登录页面
│   │   │   ├── layout.tsx      # 管理后台布局
│   │   │   └── page.tsx        # 管理后台主页
│   │   ├── api/                # API 路由
│   │   │   ├── auth/           # 认证 API
│   │   │   ├── admin/          # 管理后台 API
│   │   │   ├── consultations/  # 咨询 API
│   │   │   ├── debug/          # 诊断 API
│   │   │   └── ...
│   │   ├── reset-cookie/       # Cookie 重置工具
│   │   ├── globals.css         # 全局样式
│   │   ├── layout.tsx          # 根布局
│   │   ├── page.tsx            # 首页
│   │   ├── favicon.ico         # 网站图标
│   │   └── robots.ts           # 爬虫配置
│   │
│   ├── components/             # React 组件
│   │   ├── ui/                 # shadcn/ui 基础组件
│   │   ├── admin/              # 管理后台组件
│   │   │   ├── content-item-editor.tsx
│   │   │   └── users-management.tsx
│   │   └── protected-route.tsx # 路由保护组件
│   │
│   ├── contexts/               # React Context
│   │   ├── auth-context.tsx    # 认证上下文
│   │   └── theme-context.tsx   # 主题上下文
│   │
│   ├── hooks/                  # 自定义 Hooks
│   │   └── use-mobile.ts       # 移动端 Hook
│   │
│   ├── lib/                    # 工具函数
│   │   ├── database-config.ts  # 数据库配置
│   │   ├── database-connection.ts # 数据库连接
│   │   ├── password.ts         # 密码工具
│   │   ├── theme-styles.ts     # 主题样式
│   │   └── utils.ts            # 通用工具
│   │
│   └── storage/                # 存储配置
│       └── database/           # 数据库相关
│           ├── shared/         # 共享代码
│           │   ├── schema.ts   # 数据库模型
│           │   └── index.ts    # 数据库导出
│           └── ...
│
├── .gitignore                  # Git 忽略配置
├── .coze                       # Coze CLI 配置
├── components.json             # shadcn/ui 配置
├── database.config.json        # 数据库配置
├── database.config.example.json # 数据库配置示例
├── docker-compose.yml          # Docker Compose 配置（标准端口）
├── docker-compose-alt-ports.yml # Docker Compose 配置（备用端口）
├── Dockerfile                  # Docker 镜像构建
├── eslint.config.mjs           # ESLint 配置
├── next.config.ts              # Next.js 配置
├── package.json                # 项目依赖
├── pnpm-lock.yaml              # 依赖锁定文件
├── postcss.config.mjs          # PostCSS 配置
├── tsconfig.json               # TypeScript 配置
└── README.md                   # 项目说明
```

## 📄 主要文件说明

### 根目录配置文件

| 文件 | 说明 |
|------|------|
| `README.md` | 项目主文档 |
| `.gitignore` | Git 忽略规则 |
| `.coze` | Coze CLI 配置 |
| `components.json` | shadcn/ui 组件配置 |
| `package.json` | 项目依赖和脚本 |
| `tsconfig.json` | TypeScript 配置 |
| `next.config.ts` | Next.js 配置 |
| `eslint.config.mjs` | ESLint 配置 |
| `postcss.config.mjs` | PostCSS 配置 |

### Docker 相关

| 文件 | 说明 |
|------|------|
| `Dockerfile` | Docker 镜像构建文件 |
| `docker-compose.yml` | Docker Compose 配置（标准端口 80, 443） |
| `docker-compose-alt-ports.yml` | Docker Compose 配置（备用端口 8080, 8443） |

### 数据库配置

| 文件 | 说明 |
|------|------|
| `database.config.json` | 数据库连接配置 |
| `database.config.example.json` | 数据库配置示例 |

### 脚本目录

| 脚本 | 用途 |
|------|------|
| `scripts/dev.sh` | 启动开发服务器 |
| `scripts/prepare.sh` | 准备开发环境 |
| `scripts/clean.sh` | 清理项目 |
| `scripts/deploy.sh` | 部署项目 |
| `scripts/fix-database.sh` | 修复数据库 |
| `scripts/verify.sh` | 验证配置 |
| `scripts/generate-ssh-key.sh` | 生成 SSH 密钥 |
| `scripts/setup-webhook.sh` | 配置 Webhook |
| `scripts/webhook-server.js` | Webhook 服务器 |

### 源代码目录

#### src/app/

Next.js 16 App Router 目录结构：

| 目录/文件 | 说明 |
|-----------|------|
| `admin/` | 管理后台页面 |
| `api/` | API 路由 |
| `reset-cookie/` | Cookie 重置工具页面 |
| `layout.tsx` | 根布局 |
| `page.tsx` | 首页 |
| `globals.css` | 全局样式 |

#### src/components/

React 组件目录：

| 目录/文件 | 说明 |
|-----------|------|
| `ui/` | shadcn/ui 基础组件 |
| `admin/` | 管理后台组件 |
| `protected-route.tsx` | 路由保护组件 |

#### src/lib/

工具函数目录：

| 文件 | 说明 |
|------|------|
| `database-config.ts` | 数据库配置 |
| `database-connection.ts` | 数据库连接 |
| `password.ts` | 密码加密/验证 |
| `theme-styles.ts` | 主题样式 |
| `utils.ts` | 通用工具函数 |

## 🗂️ 数据库表结构

### consultations（咨询记录）

咨询表单提交的记录。

### website_sections（网站内容板块）

网站各个板块的内容配置。

### theme_settings（主题设置）

网站主题相关配置。

### partners（合作品牌）

合作品牌 Logo 和信息。

## 🔄 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `NODE_ENV` | 运行环境 | `production` |
| `PG_HOST` | 数据库主机 | `localhost` |
| `PG_PORT` | 数据库端口 | `5432` |
| `PG_DATABASE` | 数据库名称 | `saibosc` |
| `PG_USER` | 数据库用户名 | `saibosc_user` |
| `PG_PASSWORD` | 数据库密码 | - |
| `SITE_URL` | 网站地址 | `https://saibosc.com` |

## 📝 约定和规范

### 文件命名

- **组件文件**: 使用 PascalCase，例如 `ContentItemEditor.tsx`
- **工具函数**: 使用 camelCase，例如 `formatDate.ts`
- **样式文件**: 使用 kebab-case，例如 `button.module.css`
- **页面文件**: 使用 lowercase，例如 `page.tsx`, `layout.tsx`

### 目录结构约定

- **`src/components/ui/`**: 只存放 shadcn/ui 基础组件
- **`src/components/admin/`**: 管理后台相关组件
- **`src/lib/`**: 纯函数和工具类
- **`src/contexts/`**: React Context Provider

### 导入路径

使用 `@/` 别名导入模块：

```typescript
// ✅ 推荐
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

// ❌ 不推荐
import { Button } from '../../../components/ui/button';
import { formatDate } from '../../../lib/utils';
```

---

**最后更新**: 2025-02-12
