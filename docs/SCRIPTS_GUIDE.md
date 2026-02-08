# 脚本使用指南

本项目包含 5 个部署和运维脚本，用于简化 Docker 环境下的部署和运维工作。

所有脚本都具有：
- ✅ 可执行权限（755）
- ✅ 彩色输出
- ✅ 错误处理
- ✅ 自动查找项目根目录

## 脚本列表

| 脚本 | 功能 | 使用方法 |
|------|------|----------|
| `deploy.sh` | 一键部署脚本 | `bash scripts/deploy.sh [命令]` |
| `verify.sh` | 部署前配置验证 | `bash scripts/verify.sh` |
| `fix-database.sh` | 数据库一键修复（推荐） | `bash scripts/fix-database.sh [选项]` |
| `create-partners-table.sh` | 创建 partners 表（备用） | `bash scripts/create-partners-table.sh` |
| `clean.sh` | 清理重建 | `bash scripts/clean.sh` |
| `switch-nginx-mode.sh` | 切换 Nginx 模式 | `bash scripts/switch-nginx-mode.sh [模式]` |
| `diagnose.sh` | 快速诊断 | `bash scripts/diagnose.sh` |

## 详细说明

### 1. deploy.sh ⭐⭐⭐

**功能：** 一键部署脚本

**用法：**

```bash
bash scripts/deploy.sh [命令]
```

**可用命令：**

| 命令 | 说明 |
|------|------|
| `init` | 首次部署，初始化环境（默认） |
| `up` | 启动所有服务 |
| `down` | 停止所有服务 |
| `restart` | 重启所有服务 |
| `logs` | 查看日志（实时） |
| `status` | 查看服务状态 |
| `help` | 显示帮助信息 |

**使用示例：**

```bash
# 首次部署
bash scripts/deploy.sh init

# 启动服务
bash scripts/deploy.sh up

# 查看日志
bash scripts/deploy.sh logs

# 查看状态
bash scripts/deploy.sh status
```

---

### 2. verify.sh ⭐⭐⭐

**功能：** 部署前配置验证

**用法：**

```bash
bash scripts/verify.sh
```

**检查项目：**
- Docker 环境
- 核心文件完整性
- 环境变量配置
- 端口占用情况
- 配置文件一致性

---

### 3. fix-database.sh ⭐⭐⭐

**功能：** 数据库一键修复脚本

**用法：**

```bash
# 默认模式：检查并补充缺失的数据
bash scripts/fix-database.sh

# 强制模式：删除所有数据并重新初始化
bash scripts/fix-database.sh --force

# 显示帮助信息
bash scripts/fix-database.sh --help
```

**修复流程：**

**默认模式：**
1. 停止现有服务
2. 启动数据库
3. 检查数据库健康状态
4. 检查所有必需的表是否存在
5. 检查每个表的数据是否完整
6. 自动创建缺失的表
7. 自动补充缺失的数据
8. 启动应用
9. 验证连接

**强制模式（--force）：**
1. 停止现有服务
2. 启动数据库
3. 检查数据库健康状态
4. 清空所有表的数据
5. 重新执行完整的初始化脚本
6. 插入所有默认数据
7. 启动应用
8. 验证连接

**解决的常见问题：**
- `partners` 表不存在
- 其他表缺失
- 数据库连接失败
- 数据初始化问题
- 后台管理模块数据缺失

---

### 4. create-partners-table.sh ⭐

**功能：** 创建 partners 表的独立脚本（备用）

**用法：**

```bash
bash scripts/create-partners-table.sh
```

**说明：** 这个脚本是 `fix-database.sh` 的备用方案，主要用于单独创建 partners 表。一般情况下使用 `fix-database.sh` 即可。

---

### 5. clean.sh ⭐

**功能：** 清理重建脚本

**用法：**

```bash
bash scripts/clean.sh
```

**警告：** 此操作会删除所有数据，包括数据库数据，请谨慎使用！

**清理项目：**
- 停止并删除所有容器和卷
- 清理构建缓存
- 清理未使用的镜像
- 清理未使用的网络
- 重新构建所有镜像

---

### 6. switch-nginx-mode.sh ⭐⭐

**功能：** 切换 Nginx 配置模式（HTTP/HTTPS）

**用法：**

```bash
# 切换到 HTTP 模式（适合开发/测试环境）
bash scripts/switch-nginx-mode.sh http

# 切换到 HTTPS 模式（适合生产环境，需要 SSL 证书）
bash scripts/switch-nginx-mode.sh https

# 显示帮助信息
bash scripts/switch-nginx-mode.sh --help
```

**说明：**
- **HTTP 模式**：直接通过 HTTP（80 端口）访问，适合开发环境
- **HTTPS 模式**：通过 HTTPS（443 端口）访问，需要先配置 SSL 证书
- 切换模式后会自动重启 Nginx 服务

**使用场景：**
- 解决 502 错误（默认配置使用 HTTPS 但没有证书）
- 在开发和生产环境之间切换

---

### 7. diagnose.sh ⭐⭐⭐

**功能：** 快速诊断项目状态

**用法：**

```bash
bash scripts/diagnose.sh
```

**检查项目：**
- Docker 环境
- 容器状态
- 应用健康
- 端口占用
- SSL 证书
- 数据库数据

**输出：**
- 容器运行状态
- 健康检查结果
- 数据完整性检查
- 常见问题建议

---

## 使用场景

### 场景 1: 首次部署

```bash
# 1. 验证配置
bash scripts/verify.sh

# 2. 配置环境变量
nano .env

# 3. 首次部署
bash scripts/deploy.sh init

# 4. 运行诊断，检查状态
bash scripts/diagnose.sh
```

### 场景 2: 问题排查

```bash
# 运行快速诊断
bash scripts/diagnose.sh

# 根据诊断结果执行相应操作
```

### 场景 3: 502 错误修复

```bash
# 切换到 HTTP 模式（解决 502 错误）
bash scripts/switch-nginx-mode.sh http

# 或重启 Nginx
docker compose restart nginx
```

### 场景 4: 数据库问题

```bash
# 自动检查并补充缺失的数据（不会删除现有数据）
bash scripts/fix-database.sh

# 如果需要完全重置数据（会删除所有数据，谨慎使用）
bash scripts/fix-database.sh --force
```

### 场景 4: 日常运维

```bash
# 查看日志
bash scripts/deploy.sh logs

# 重启服务
bash scripts/deploy.sh restart

# 查看状态
bash scripts/deploy.sh status
```

### 场景 5: 重新初始化数据库

**适用情况：**
- 部署后后台内容管理模块缺失初始数据
- 需要补充缺失的网站内容
- 数据库数据混乱需要重新初始化

```bash
# 智能模式：检查并补充缺失的数据（不会删除现有数据，推荐）
bash scripts/fix-database.sh

# 强制模式：删除所有数据并重新初始化（会删除所有数据，谨慎使用）
bash scripts/fix-database.sh --force
```

**说明：**
- **智能模式**：脚本会检查并自动创建缺失的表和初始数据，不会删除已有的数据
- **强制模式**：会清空所有表的数据，然后重新插入所有默认数据
- 初始数据包括：
  - 网站板块数据（Hero、核心优势、核心功能、使用流程、订阅方案）
  - 主题设置数据（主题模式、配色方案、站点信息、联系方式等）
  - 合作品牌数据（示例合作品牌）

---

### 场景 6: 完全重置

```bash
# 清理重建（会删除所有数据）
bash scripts/clean.sh

# 重新部署
bash scripts/deploy.sh init
```

---

## 注意事项

1. **首次部署前**必须先运行 `verify.sh` 检查配置
2. **修改 .env 文件**后需要重启服务：`bash scripts/deploy.sh restart`
3. **clean.sh 会删除所有数据**，包括数据库数据，请谨慎使用
4. **查看日志**时按 `Ctrl+C` 退出
5. **端口占用**问题需要手动解决

---

## 相关文档

- [快速开始指南](./QUICK_START.md)
- [快速参考卡片](./CHEATSHEET.md)
