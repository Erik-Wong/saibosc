# Webhook 运行时选择指南

## 问题描述

在运行 `simple-webhook-setup.sh` 脚本时，可能会遇到以下错误：

```
未检测到 Python3 或 Node.js
请先安装其中一个
```

## 解决方案

### 方案 1：安装 Python3（推荐）

**优点：**
- 大多数 Linux 系统都预装或容易安装
- 资源占用更低
- 轻量级，适合生产环境

**安装命令：**

**CentOS/RHEL:**
```bash
yum install -y python3
```

**Ubuntu/Debian:**
```bash
apt-get update
apt-get install -y python3
```

**验证安装：**
```bash
python3 --version
```

**运行配置脚本：**
```bash
cd /www/wwwroot/saibosc
bash scripts/simple-webhook-setup.sh
```

### 方案 2：安装 Node.js

**优点：**
- 如果项目已使用 Node.js，环境更统一
- 性能略优于 Python

**安装命令：**

**CentOS/RHEL:**
```bash
curl -fsSL https://rpm.nodesource.com/setup_lts.x | bash -
yum install -y nodejs
```

**Ubuntu/Debian:**
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt-get install -y nodejs
```

**验证安装：**
```bash
node --version
```

**运行配置脚本：**
```bash
cd /www/wwwroot/saibosc
bash scripts/simple-webhook-setup.sh
```

## 两种版本对比

| 特性 | Python 版本 | Node.js 版本 |
|------|-------------|--------------|
| 脚本文件 | `simple-webhook.py` | `simple-webhook.js` |
| 运行时依赖 | Python3 | Node.js |
| 资源占用 | 更低（约 20MB） | 略高（约 50MB） |
| 性能 | 良好 | 优秀 |
| 推荐场景 | 生产环境、低资源服务器 | 开发环境、已有 Node.js |

## 手动选择版本

如果系统同时安装了 Python3 和 Node.js，脚本会提示你选择：

```
检测到 Python3 和 Node.js 都可用
请选择使用哪个版本：
  1) Python3（推荐，轻量级）
  2) Node.js
请输入选择 [1-2]:
```

**通过环境变量强制选择：**

```bash
# 强制使用 Python 版本
export USE_PYTHON=true
bash scripts/simple-webhook-setup.sh

# 强制使用 Node.js 版本
export USE_PYTHON=false
bash scripts/simple-webhook-setup.sh
```

## 快速检测脚本

在运行配置脚本前，先检测运行时：

```bash
# 检测 Python3
python3 --version && echo "✅ Python3 可用" || echo "❌ Python3 未安装"

# 检测 Node.js
node --version && echo "✅ Node.js 可用" || echo "❌ Node.js 未安装"
```

## 常见问题

### Q: 必须要安装 Node.js 吗？
A: 不需要。Python3 版本完全可以满足需求，而且更轻量。

### Q: 可以同时安装两个版本吗？
A: 可以，但运行时只会使用其中一个。

### Q: 如何切换版本？
A: 重新运行配置脚本，并通过环境变量指定版本：
```bash
export USE_PYTHON=true  # 或 false
bash scripts/simple-webhook-setup.sh
```

### Q: 哪个版本更稳定？
A: 两个版本都经过测试，稳定性相同。Python 版本资源占用更少。

## 下一步

配置完成后，请参考：
- [简化版自动化部署指南](./simple-auto-deploy.md)
- [故障排查](./simple-auto-deploy.md#🚨-故障排查)
