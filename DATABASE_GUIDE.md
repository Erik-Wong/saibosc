# 咨询管理系统使用说明

## 📋 功能概述

已成功接入 PostgreSQL 数据库，实现咨询表单数据的收集和管理。

### 功能特性

1. **咨询表单提交**
   - 前端表单：包含姓名、电话、公司、需求四个字段
   - 数据验证：使用 Zod 进行数据验证
   - 实时提交：提交成功后自动清空表单

2. **管理平台**
   - 查看所有咨询记录
   - 搜索和筛选功能
   - 更新咨询状态和备注
   - 删除咨询记录
   - 统计数据展示

3. **数据管理**
   - 使用 Drizzle ORM 管理数据库
   - 类型安全的数据操作
   - 支持分页查询

## 🚀 访问地址

### 前端官网
- **地址**: http://localhost:5000
- **功能**: 用户提交咨询表单

### 管理平台
- **地址**: http://localhost:5000/admin
- **功能**: 查看和管理咨询数据

## 📊 API 接口

### 1. 提交咨询
```
POST /api/consultations
Content-Type: application/json

{
  "name": "张三",
  "phone": "13800138000",
  "company": "示例公司",
  "requirement": "需要了解推广方案"
}
```

### 2. 获取咨询列表
```
GET /api/consultations?page=1&limit=10&status=pending&keyword=推广
```

### 3. 获取咨询详情
```
GET /api/consultations/:id
```

### 4. 更新咨询状态
```
PATCH /api/consultations/:id
Content-Type: application/json

{
  "status": "processing",
  "remark": "已联系客户，等待进一步确认"
}
```

### 5. 删除咨询
```
DELETE /api/consultations/:id
```

### 6. 获取统计数据
```
GET /api/consultations/statistics
```

## 🗄️ 数据库结构

### consultations 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar(36) | 主键（UUID） |
| name | varchar(128) | 姓名 |
| phone | varchar(20) | 电话 |
| company | varchar(255) | 公司名称 |
| requirement | text | 需求描述 |
| status | varchar(50) | 状态（pending/processing/completed） |
| remark | text | 备注信息 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 索引
- phone_idx: 电话字段索引
- status_idx: 状态字段索引
- created_at_idx: 创建时间索引

## 🔧 开发说明

### 代码结构

```
src/
├── storage/
│   └── database/
│       ├── shared/
│       │   └── schema.ts              # 数据库模型定义
│       └── consultationManager.ts      # 咨询管理器
├── app/
│   ├── api/
│   │   └── consultations/
│   │       ├── route.ts               # 列表和创建
│   │       ├── [id]/route.ts          # 详情、更新、删除
│   │       └── statistics/route.ts    # 统计数据
│   ├── admin/
│   │   └── page.tsx                   # 管理平台页面
│   └── page.tsx                       # 前端官网
└── components/
    └── ui/
        └── consultation-dialog.tsx    # 咨询表单组件
```

### 数据库命令

```bash
# 同步远端数据库结构到本地
coze-coding-ai db generate-models

# 同步本地结构到远端数据库
coze-coding-ai db upgrade
```

## 📝 管理平台使用

1. **查看数据**
   - 访问 /admin 页面
   - 查看所有咨询记录列表
   - 顶部显示统计数据

2. **搜索筛选**
   - 关键词搜索：支持姓名、公司、需求
   - 状态筛选：待处理、处理中、已完成
   - 电话搜索：精确匹配电话号码

3. **更新状态**
   - 点击编辑按钮
   - 选择新的状态
   - 添加备注信息
   - 点击保存

4. **删除记录**
   - 点击删除按钮
   - 确认删除操作

## 🔒 数据安全

- 所有 API 都有错误处理
- 数据验证使用 Zod Schema
- 支持 CORS 跨域请求
- 敏感信息不在前端暴露

## 🚦 状态说明

- **pending**: 待处理（默认状态）
- **processing**: 处理中
- **completed**: 已完成

## 💡 扩展建议

1. 添加邮件通知功能
2. 导出 Excel 报表
3. 添加权限管理系统
4. 集成 CRM 系统
5. 添加数据分析图表
