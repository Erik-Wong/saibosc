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
- **数据表**: 3 个
  - `consultations` - 咨询记录
  - `website_sections` - 网站内容板块
  - `theme_settings` - 主题设置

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
- 数据展示：`table`, `avatar`, `badge`, `hover-card`, `tooltip`, `popover`
- 其他：`calendar`, `command`, `carousel`, `resizable`, `sidebar`

详见 `src/components/ui/` 目录下的具体组件实现。

### 2. 路由开发

Next.js 使用文件系统路由，在 `src/app/` 目录下创建文件夹即可添加路由：

```bash
# 创建新路由 /about
src/app/about/page.tsx

# 创建动态路由 /posts/[id]
src/app/posts/[id]/page.tsx

# 创建路由组（不影响 URL）
src/app/(marketing)/about/page.tsx

# 创建 API 路由
src/app/api/users/route.ts
```

**页面组件示例**

```tsx
// src/app/about/page.tsx
import { Button } from '@/components/ui/button';

export const metadata = {
  title: '关于我们',
  description: '关于页面描述',
};

export default function AboutPage() {
  return (
    <div>
      <h1>关于我们</h1>
      <Button>了解更多</Button>
    </div>
  );
}
```

**动态路由示例**

```tsx
// src/app/posts/[id]/page.tsx
export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <div>文章 ID: {id}</div>;
}
```

**API 路由示例**

```tsx
// src/app/api/users/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ users: [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json({ success: true });
}
```

### 3. 依赖管理

**必须使用 pnpm 管理依赖**

```bash
# ✅ 安装依赖
pnpm install

# ✅ 添加新依赖
pnpm add package-name

# ✅ 添加开发依赖
pnpm add -D package-name

# ❌ 禁止使用 npm 或 yarn
# npm install  # 错误！
# yarn add     # 错误！
```

项目已配置 `preinstall` 脚本，使用其他包管理器会报错。

### 4. 样式开发

**使用 Tailwind CSS v4**

本项目使用 Tailwind CSS v4 进行样式开发，并已配置 shadcn 主题变量。

```tsx
// 使用 Tailwind 类名
<div className="flex items-center gap-4 p-4 rounded-lg bg-background">
  <Button className="bg-primary text-primary-foreground">
    主要按钮
  </Button>
</div>

// 使用 cn() 工具函数合并类名
import { cn } from '@/lib/utils';

<div className={cn(
  "base-class",
  condition && "conditional-class",
  className
)}>
  内容
</div>
```

**主题变量**

主题变量定义在 `src/app/globals.css` 中，支持亮色/暗色模式：

- `--background`, `--foreground`
- `--primary`, `--primary-foreground`
- `--secondary`, `--secondary-foreground`
- `--muted`, `--muted-foreground`
- `--accent`, `--accent-foreground`
- `--destructive`, `--destructive-foreground`
- `--border`, `--input`, `--ring`

### 5. 表单开发

推荐使用 `react-hook-form` + `zod` 进行表单开发：

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const formSchema = z.object({
  username: z.string().min(2, '用户名至少 2 个字符'),
  email: z.string().email('请输入有效的邮箱'),
});

export default function MyForm() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { username: '', email: '' },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    console.log(data);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Input {...form.register('username')} />
      <Input {...form.register('email')} />
      <Button type="submit">提交</Button>
    </form>
  );
}
```

### 6. 数据获取

**服务端组件（推荐）**

```tsx
// src/app/posts/page.tsx
async function getPosts() {
  const res = await fetch('https://api.example.com/posts', {
    cache: 'no-store', // 或 'force-cache'
  });
  return res.json();
}

export default async function PostsPage() {
  const posts = await getPosts();

  return (
    <div>
      {posts.map(post => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  );
}
```

**客户端组件**

```tsx
'use client';

import { useEffect, useState } from 'react';

export default function ClientComponent() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(setData);
  }, []);

  return <div>{JSON.stringify(data)}</div>;
}
```

## 常见开发场景

### 添加新页面

1. 在 `src/app/` 下创建文件夹和 `page.tsx`
2. 使用 shadcn 组件构建 UI
3. 根据需要添加 `layout.tsx` 和 `loading.tsx`

### 创建业务组件

1. 在 `src/components/` 下创建组件文件（非 UI 组件）
2. 优先组合使用 `src/components/ui/` 中的基础组件
3. 使用 TypeScript 定义 Props 类型

### 添加全局状态

推荐使用 React Context 或 Zustand：

```tsx
// src/lib/store.ts
import { create } from 'zustand';

interface Store {
  count: number;
  increment: () => void;
}

export const useStore = create<Store>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));
```

### 集成数据库

推荐使用 Prisma 或 Drizzle ORM，在 `src/lib/db.ts` 中配置。

## 技术栈

- **框架**: Next.js 16.1.1 (App Router)
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **样式**: Tailwind CSS v4
- **表单**: React Hook Form + Zod
- **图标**: Lucide React
- **字体**: Geist Sans & Geist Mono
- **包管理器**: pnpm 9+
- **TypeScript**: 5.x

## 参考文档

- [Next.js 官方文档](https://nextjs.org/docs)
- [shadcn/ui 组件文档](https://ui.shadcn.com)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [React Hook Form](https://react-hook-form.com)

## 部署指南

本项目支持多种部署方式，选择最适合你的场景：

### 🐳 方式一：Docker + Docker Compose（推荐）

**适合场景：** 首次部署、快速迭代、需要环境一致性

**快速开始：**

```bash
# 1. 配置环境变量
cp .env.example .env
nano .env  # 修改 DB_PASSWORD 和 SITE_URL

# 2. 构建并启动
docker compose up -d

# 3. 初始化数据库
docker compose exec -T app sh -c "pnpm drizzle-kit push:pg"

# 4. 访问应用
open http://localhost
```

**详细文档：** [Docker 部署指南](./docs/docker-deployment-guide.md)

**架构：**
```
Internet
    │
    ▼
┌───────────────┐
│  Nginx 容器    │  ← SSL 证书、静态缓存、反向代理
│  (端口 80/443) │
└───────────────┘
        │
        ├─────────────┐
        │             │
┌───────▼──────┐  ┌──▼──────────┐
│ Next.js 容器   │  │ PostgreSQL  │
│ (端口 5000)   │  │ (端口 5432) │
└──────────────┘  └─────────────┘
```

---

### 🖥️ 方式二：1Panel（面板部署）

**适合场景：** 可视化管理、快速部署、需要图形界面

**快速开始：**

1. **安装 1Panel**

```bash
curl -sSL https://resource.fit2cloud.com/1panel/package/quick_start.sh -o quick_start.sh && \
sh quick_start.sh
```

2. **上传项目文件到 1Panel**

3. **创建 Compose 应用**
   - 容器 → Compose → 创建 Compose
   - 路径：`/opt/1panel/apps/docker/saibosc`

4. **启动服务并初始化数据库**

5. **创建网站并配置 SSL**

**详细文档：** [1Panel 部署指南](./docs/1panel-deployment-guide.md)

---

### 🌐 方式三：OpenResty（传统部署）

**适合场景：** 有运维经验、追求极致性能

**快速开始：**

```bash
# 1. 构建项目
pnpm build

# 2. 使用部署脚本
sudo ./deploy/deploy.sh production
```

**详细文档：** [OpenResty 部署指南](./docs/openresty-deployment-guide.md)

**架构：**
```
客户端 → OpenResty (反向代理) → Node.js 服务 (5000端口)
         ↓
      PostgreSQL
```

---

### ☁️ 方式四：云服务 PaaS

**适合场景：** 不想管理服务器、需要全球加速

**推荐平台：**

- **Vercel**: [部署指南](https://vercel.com/docs/frameworks/nextjs)
- **Render**: [部署指南](https://render.com/docs/deploy-nextjs)
- **Zeet**: [部署指南](https://zeet.co/docs)

---

### 📊 部署方案对比

| 特性 | Docker | 1Panel | OpenResty | Vercel |
|------|--------|--------|-----------|--------|
| 部署难度 | ⭐⭐ | ⭐ | ⭐⭐⭐ | ⭐ |
| 每月成本 | $5-10 | $5-10 | $3-5 | $20+ |
| 性能 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| 运维要求 | ⭐⭐ | ⭐ | ⭐⭐⭐⭐ | ⭐ |
| 扩展性 | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## 重要提示

1. **必须使用 pnpm** 作为包管理器
2. **优先使用 shadcn/ui 组件** 而不是从零开发基础组件
3. **遵循 Next.js App Router 规范**，正确区分服务端/客户端组件
4. **使用 TypeScript** 进行类型安全开发
5. **使用 `@/` 路径别名** 导入模块（已配置）

## 项目维护

### 代码清理

项目提供了自动清理脚本，用于清理临时文件、重复文档和优化项目结构：

```bash
# 执行清理脚本
bash scripts/cleanup.sh
```

**清理内容包括：**
- TypeScript 编译缓存文件
- Next.js 环境类型定义文件
- 重复的文档文件
- 重复的 API 端点
- 临时导出文件

**注意事项：**
- 清理脚本不会删除任何源代码或业务逻辑
- 删除的文件会在需要时自动重新生成
- 建议定期执行以保持项目整洁

---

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

详细说明：[修复数据库表问题](./docs/FIX_PARTNERS_TABLE.md)

### 问题 2：数据库连接失败

**错误信息：** `Error: connect ECONNREFUSED`

**快速修复：**

```bash
bash scripts/fix-database.sh
```

### 问题 3：部署后遇到错误

**快速修复：**

```bash
# 修复数据库（解决大部分问题）
bash scripts/fix-database.sh

# 查看日志
docker compose logs app

# 查看状态
docker compose ps
```

**详细文档：**
- [快速开始指南](./docs/QUICK_START.md)
- [部署与故障排除](./docs/DEPLOYMENT_TROUBLESHOOTING.md)
- [快速参考卡片](./docs/CHEATSHEET.md)
