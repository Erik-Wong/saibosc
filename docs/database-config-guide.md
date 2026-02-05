# 数据库配置文件使用指南

本指南介绍如何使用配置文件管理 PostgreSQL 数据库连接。

## 概述

项目支持两种方式配置数据库连接：

1. **环境变量方式** - 通过 `.env.local` 文件配置
2. **配置文件方式** - 通过 `database.config.json` 文件配置

**优先级**: 配置文件 > 环境变量

## 配置文件方式

### 1. 创建配置文件

在项目根目录创建 `database.config.json` 文件：

```bash
# 复制示例文件
cp database.config.example.json database.config.json

# 或者直接创建
touch database.config.json
```

### 2. 编辑配置文件

编辑 `database.config.json` 文件：

```json
{
  "description": "数据库配置文件",
  "version": "1.0.0",
  "connections": {
    "default": {
      "name": "默认数据库连接",
      "enabled": true,
      "数据库配置": {
        "host": "your-server-ip",
        "port": 5432,
        "database": "saibosc",
        "user": "saibosc_user",
        "password": "your_secure_password"
      },
      "连接选项": {
        "ssl": false,
        "sslmode": "prefer",
        "connectionTimeoutMillis": 10000
      },
      "连接池配置": {
        "max": 10,
        "min": 2,
        "idleTimeoutMillis": 10000,
        "connectionTimeoutMillis": 2000
      }
    }
  }
}
```

### 3. 配置项说明

#### 必填字段

| 字段 | 说明 | 示例 |
|------|------|------|
| `host` | 数据库服务器地址 | `192.168.1.100` 或 `db.example.com` |
| `port` | 数据库端口 | `5432` |
| `database` | 数据库名称 | `saibosc` |
| `user` | 数据库用户名 | `saibosc_user` |
| `password` | 数据库密码 | `your_secure_password` |

#### 可选字段

| 字段 | 说明 | 默认值 |
|------|------|--------|
| `ssl` | 是否启用 SSL 加密 | `false` |
| `sslmode` | SSL 模式 | `prefer` |
| `max` | 连接池最大连接数 | `10` |
| `min` | 连接池最小连接数 | `2` |
| `idleTimeoutMillis` | 连接空闲超时（毫秒） | `10000` |
| `connectionTimeoutMillis` | 连接超时（毫秒） | `2000` |

#### SSL 模式选项

| 模式 | 说明 |
|------|------|
| `disable` | 禁用 SSL |
| `allow` | 允许 SSL（不要求） |
| `prefer` | 优先使用 SSL |
| `require` | 要求 SSL |
| `verify-ca` | 要求 SSL 并验证 CA |
| `verify-full` | 要求 SSL 并完整验证 |

### 4. 多连接配置

支持配置多个数据库连接：

```json
{
  "connections": {
    "default": {
      "name": "主数据库",
      "enabled": true,
      "数据库配置": {
        "host": "primary-db.example.com",
        "port": 5432,
        "database": "saibosc",
        "user": "saibosc_user",
        "password": "password1"
      }
    },
    "backup": {
      "name": "备份数据库",
      "enabled": false,
      "数据库配置": {
        "host": "backup-db.example.com",
        "port": 5432,
        "database": "saibosc",
        "user": "saibosc_user",
        "password": "password2"
      }
    }
  }
}
```

系统会优先使用启用的连接。

## Web 界面管理

### 访问配置管理页面

启动开发服务器后，访问：
```
http://localhost:5000/database-config
```

### 功能

1. **查看配置** - 查看当前配置文件内容
2. **表单编辑** - 通过表单界面编辑配置
3. **JSON 编辑** - 直接编辑 JSON 内容
4. **创建配置** - 创建新的配置文件
5. **删除配置** - 删除配置文件（自动备份）
6. **验证格式** - 验证 JSON 格式是否正确

## API 操作

### 获取配置

```bash
# 获取配置信息（密码已隐藏）
curl http://localhost:5000/api/database/config
```

### 保存配置

```bash
curl -X POST http://localhost:5000/api/database/config \
  -H "Content-Type: application/json" \
  -d '{
    "config": {
      "connections": {
        "default": {
          "name": "默认数据库连接",
          "enabled": true,
          "数据库配置": {
            "host": "your-server-ip",
            "port": 5432,
            "database": "saibosc",
            "user": "saibosc_user",
            "password": "your_password"
          }
        }
      }
    },
    "createIfNotExists": true
  }'
```

### 删除配置

```bash
curl -X DELETE http://localhost:5000/api/database/config
```

### 导出配置

```bash
# 导出为 JSON
curl http://localhost:5000/api/database/config/import-export?format=json

# 导出为文件下载
curl http://localhost:5000/api/database/config/import-export?format=download -o database.config.json
```

### 导入配置

```bash
curl -X POST http://localhost:5000/api/database/config/import-export \
  -H "Content-Type: application/json" \
  -d '{
    "config": {
      "connections": {
        "default": {
          "name": "默认数据库连接",
          "enabled": true,
          "数据库配置": {
            "host": "your-server-ip",
            "port": 5432,
            "database": "saibosc",
            "user": "saibosc_user",
            "password": "your_password"
          }
        }
      }
    },
    "overwrite": true
  }'
```

### 获取备份列表

```bash
curl http://localhost:5000/api/database/config/import-export?action=backups
```

## 配置优先级

配置读取优先级（从高到低）：

1. **配置文件** - `database.config.json`
2. **环境变量** - `.env.local`

如果配置文件存在，将优先使用配置文件中的配置。

## 安全建议

1. **不要提交到版本控制**
   ```bash
   # 添加到 .gitignore
   echo "database.config.json" >> .gitignore
   ```

2. **使用环境变量存储敏感信息**
   ```json
   {
     "数据库配置": {
       "host": "${PG_HOST}",
       "port": ${PG_PORT},
       "user": "${PG_USER}",
       "password": "${PG_PASSWORD}"
     }
   }
   ```

3. **启用 SSL 加密** - 生产环境建议启用
4. **限制访问权限** - 设置正确的文件权限
   ```bash
   chmod 600 database.config.json
   ```

5. **定期备份** - 使用导出功能定期备份配置

## 配置示例

### 示例 1: 最小配置

```json
{
  "connections": {
    "default": {
      "enabled": true,
      "数据库配置": {
        "host": "192.168.1.100",
        "port": 5432,
        "database": "saibosc",
        "user": "postgres",
        "password": "password"
      }
    }
  }
}
```

### 示例 2: 使用 SSL

```json
{
  "connections": {
    "default": {
      "enabled": true,
      "数据库配置": {
        "host": "db.example.com",
        "port": 5432,
        "database": "saibosc",
        "user": "saibosc_user",
        "password": "secure_password"
      },
      "连接选项": {
        "ssl": true,
        "sslmode": "require"
      }
    }
  }
}
```

### 示例 3: 多环境配置

```json
{
  "connections": {
    "dev": {
      "name": "开发环境",
      "enabled": true,
      "数据库配置": {
        "host": "localhost",
        "port": 5432,
        "database": "saibosc_dev",
        "user": "postgres",
        "password": "dev_password"
      }
    },
    "prod": {
      "name": "生产环境",
      "enabled": false,
      "数据库配置": {
        "host": "prod-db.example.com",
        "port": 5432,
        "database": "saibosc",
        "user": "saibosc_user",
        "password": "prod_password"
      },
      "连接选项": {
        "ssl": true,
        "sslmode": "require"
      },
      "连接池配置": {
        "max": 20,
        "min": 5
      }
    }
  }
}
```

## 故障排查

### 配置文件未生效

1. 检查文件名是否正确（必须是 `database.config.json`）
2. 检查文件位置（必须在项目根目录）
3. 检查 JSON 格式是否正确
4. 检查 `enabled` 字段是否为 `true`

### 连接失败

1. 验证配置信息是否正确
2. 检查网络连接
3. 检查防火墙设置
4. 使用测试工具验证连接：
   ```bash
   npm run test-db
   ```

### JSON 格式错误

使用 Web 界面的"验证格式"功能，或使用命令行验证：
```bash
node -e "console.log(JSON.stringify(JSON.parse(require('fs').readFileSync('database.config.json', 'utf8')), null, 2))"
```

## 相关文档

- [PostgreSQL 配置指南](./postgresql-setup-guide.md)
- [PostgreSQL 快速开始](./postgresql-quick-start.md)
- [项目 README](../README.md)
