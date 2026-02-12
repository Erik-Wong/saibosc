# Scripts 工具集

项目提供以下实用脚本，用于开发和部署。

## 可用脚本

| 脚本 | 用途 | 使用场景 |
|------|------|----------|
| `dev.sh` | 启动开发服务器 | 本地开发 |
| `prepare.sh` | 准备开发环境 | 安装依赖 |
| `clean.sh` | 清理项目 | 删除临时文件、缓存 |
| `deploy.sh` | 部署项目 | 生产部署 |
| `fix-database.sh` | 修复数据库 | 创建缺失的表、添加示例数据 |
| `verify.sh` | 验证配置 | 检查环境配置 |

## 使用方法

### 启动开发服务器

```bash
# 方法一：使用 coze cli（推荐）
coze dev

# 方法二：直接运行脚本
bash scripts/dev.sh
```

### 修复数据库

```bash
bash scripts/fix-database.sh
```

该脚本会：
- 自动检查所有必需的表
- 自动创建缺失的表
- 自动添加示例数据
- 重启应用服务

### 清理项目

```bash
bash scripts/clean.sh
```

清理内容包括：
- TypeScript 编译缓存
- Next.js 构建缓存
- 临时文件

### 部署项目

```bash
# 初始化部署
bash scripts/deploy.sh init

# 更新部署
bash scripts/deploy.sh update
```

### 验证配置

```bash
bash scripts/verify.sh
```

检查项目配置是否正确。

## 注意事项

- 所有脚本都需要在项目根目录执行
- 部署脚本需要 Docker 环境
- 数据库修复脚本不会删除现有数据
