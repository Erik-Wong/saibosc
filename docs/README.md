# 赛博生成 - 项目文档

欢迎来到赛博生成项目的文档中心。

## 快速导航

### 我是新用户 🆕

1. **[快速开始](./QUICK_START.md)** - 5分钟快速部署项目
2. **[脚本使用指南](./SCRIPTS_GUIDE.md)** - 了解部署脚本的使用方法
3. **[快速参考卡片](./CHEATSHEET.md)** - 常用命令速查

### 我遇到问题了 🐛

1. **[快速开始](./QUICK_START.md)** - 查看故障修复部分
2. **[快速参考卡片](./CHEATSHEET.md)** - 常见问题快速修复

## 文档列表

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [QUICK_START.md](./QUICK_START.md) | 快速开始指南 | 首次部署、日常运维、故障修复 |
| [SCRIPTS_GUIDE.md](./SCRIPTS_GUIDE.md) | 脚本使用指南 | 了解所有脚本功能 |
| [CHEATSHEET.md](./CHEATSHEET.md) | 快速参考卡片 | 快速查找命令 |

## 快速修复

遇到问题？只需运行：

```bash
bash scripts/fix-database.sh
```

这个命令可以解决所有数据库问题，包括：
- 表不存在（如 partners 表）
- 数据库连接失败
- 数据初始化问题

## 常用命令

```bash
# 部署
bash scripts/deploy.sh init

# 查看状态
docker compose ps

# 查看日志
docker compose logs -f

# 修复数据库
bash scripts/fix-database.sh

# 重启服务
docker compose restart
```

## 获取帮助

- 查看 [快速开始](./QUICK_START.md)
- 查看 [脚本使用指南](./SCRIPTS_GUIDE.md)
- 查看 [快速参考卡片](./CHEATSHEET.md)
