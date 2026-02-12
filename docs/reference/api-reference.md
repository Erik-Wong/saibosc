# API 参考文档

本文档描述了赛博生成项目的所有 API 接口。

## 基础信息

- **Base URL**: `https://your-domain.com/api`
- **认证方式**: Cookie (admin_session)
- **内容类型**: `application/json`

## 认证 API

### 登录

```http
POST /auth/login
```

**请求体：**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

**响应：**

```json
{
  "success": true,
  "message": "登录成功",
  "user": {
    "id": "user-id",
    "username": "admin",
    "email": "admin@example.com"
  }
}
```

### 登出

```http
POST /auth/logout
```

**响应：**

```json
{
  "success": true,
  "message": "登出成功"
}
```

### 检查登录状态

```http
GET /auth/check
```

**响应：**

```json
{
  "success": true,
  "authenticated": true,
  "user": {
    "id": "user-id",
    "username": "admin",
    "email": "admin@example.com"
  }
}
```

## 管理后台 API

### 获取网站板块

```http
GET /admin/sections
```

**响应：**

```json
{
  "success": true,
  "data": [
    {
      "id": "section-id",
      "section_key": "hero",
      "section_title": "主横幅",
      "section_description": "描述",
      "items": [],
      "display_order": 1,
      "is_active": true
    }
  ]
}
```

### 更新网站板块

```http
PUT /admin/sections/:id
```

**请求体：**

```json
{
  "section_title": "新标题",
  "section_description": "新描述",
  "items": []
}
```

**响应：**

```json
{
  "success": true,
  "message": "更新成功"
}
```

### 获取合作品牌

```http
GET /admin/partners
```

**响应：**

```json
{
  "success": true,
  "data": [
    {
      "id": "partner-id",
      "name": "品牌名称",
      "logo": "https://...",
      "display_order": 1,
      "is_active": true
    }
  ]
}
```

### 创建合作品牌

```http
POST /admin/partners
```

**请求体：**

```json
{
  "name": "品牌名称",
  "logo": "https://...",
  "display_order": 1
}
```

**响应：**

```json
{
  "success": true,
  "message": "创建成功",
  "data": {
    "id": "partner-id",
    "name": "品牌名称",
    "logo": "https://...",
    "display_order": 1,
    "is_active": true
  }
}
```

### 更新合作品牌

```http
PUT /admin/partners/:id
```

**请求体：**

```json
{
  "name": "新品牌名称",
  "logo": "https://...",
  "display_order": 1
}
```

**响应：**

```json
{
  "success": true,
  "message": "更新成功"
}
```

### 删除合作品牌

```http
DELETE /admin/partners/:id
```

**响应：**

```json
{
  "success": true,
  "message": "删除成功"
}
```

### 获取咨询列表

```http
GET /admin/consultations
```

**响应：**

```json
{
  "success": true,
  "data": [
    {
      "id": "consultation-id",
      "name": "姓名",
      "phone": "电话",
      "company": "公司",
      "requirement": "需求",
      "status": "pending",
      "created_at": "2025-02-12T10:00:00Z"
    }
  ]
}
```

### 更新咨询状态

```http
PUT /admin/consultations/:id/status
```

**请求体：**

```json
{
  "status": "contacted"
}
```

**响应：**

```json
{
  "success": true,
  "message": "状态更新成功"
}
```

## 公共 API

### 提交咨询

```http
POST /consultations
```

**请求体：**

```json
{
  "name": "张三",
  "phone": "13800138000",
  "company": "公司名称",
  "requirement": "需求描述"
}
```

**响应：**

```json
{
  "success": true,
  "message": "咨询提交成功"
}
```

### 获取网站内容

```http
GET /website/content
```

**响应：**

```json
{
  "success": true,
  "data": {
    "hero": {
      "title": "标题",
      "description": "描述"
    },
    "features": [
      {
        "title": "功能标题",
        "description": "功能描述"
      }
    ]
  }
}
```

## 诊断 API

### Cookie 诊断

```http
GET /debug/cookies
```

**响应：**

```json
{
  "success": true,
  "data": {
    "serverSide": {
      "hasAdminSession": true,
      "adminSessionValue": "session-id"
    },
    "requestSide": {
      "hasAdminSession": true,
      "adminSessionValue": "session-id"
    }
  }
}
```

### 认证诊断

```http
GET /debug/auth
```

**响应：**

```json
{
  "success": true,
  "data": {
    "isAuthenticated": true,
    "userId": "user-id",
    "username": "admin",
    "cookieValue": "session-id",
    "cookieMatch": true
  }
}
```

### Cookie 追踪

```http
GET /debug/cookie-tracker
```

**响应：**

```json
{
  "success": true,
  "data": {
    "serverSide": {
      "hasAdminSession": true,
      "adminSessionValue": "session-id"
    },
    "requestSide": {
      "hasAdminSession": true,
      "adminSessionValue": "session-id"
    }
  }
}
```

### 获取当前用户

```http
GET /debug/current-user
```

**响应：**

```json
{
  "success": true,
  "data": {
    "id": "user-id",
    "username": "admin",
    "email": "admin@example.com",
    "isActive": true,
    "createdAt": "2025-02-08T08:03:08Z"
  }
}
```

## 错误响应

所有 API 在出错时返回以下格式：

```json
{
  "success": false,
  "error": "错误信息"
}
```

### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

## 状态码枚举

### 咨询状态 (consultations)

| 状态 | 说明 |
|------|------|
| `pending` | 待处理 |
| `contacted` | 已联系 |
| `in_progress` | 处理中 |
| `completed` | 已完成 |
| `cancelled` | 已取消 |

---

**最后更新**: 2025-02-12
