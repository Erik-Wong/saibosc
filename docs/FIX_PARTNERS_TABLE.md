# 修复 partners 表不存在的问题

## 问题描述

部署后出现以下错误：
```
error: relation "partners" does not exist
```

这是因为数据库初始化脚本只在首次创建数据库时执行，之后不会再执行。如果数据库已存在但缺少某些表，就会遇到这个问题。

## 快速修复（推荐）

只需运行一个命令：

```bash
bash scripts/fix-database.sh
```

**这个脚本会：**
- 自动检查所有必需的表是否存在
- 如果发现缺失的表，自动执行初始化脚本
- 显示哪些表已存在，哪些表被创建
- 重启应用服务

**预期输出：**

```
================================
  检查数据表状态
================================

[✓] consultations 表已存在
[!] partners 表不存在

发现 1 个缺失的表，开始初始化...
缺失的表: partners

[→] 执行数据库初始化脚本...
[✓] 数据库表初始化成功

已创建的表：
  ✓ partners
```

## 验证修复

修复完成后，访问管理后台：
1. 访问 `http://your-domain/admin`
2. 点击"合作品牌"标签页
3. 应该能看到 6 条示例数据

或者在命令行验证：

```bash
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT COUNT(*) FROM partners;"
# 应该返回 6
```

## 其他修复方法

如果 `fix-database.sh` 脚本不可用，可以使用以下备用方法：

### 方法 1：管理后台

1. 访问 `http://your-domain/admin`
2. 点击"数据管理"标签页
3. 点击"修复 partners 表"按钮

### 方法 2：专用脚本

```bash
bash scripts/create-partners-table.sh
```

### 方法 3：手动执行 SQL

```bash
docker compose cp docker/postgres/init/init.sql db:/tmp/init.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql
```

## 常见问题

### Q: 为什么数据库初始化脚本没有自动执行？
A: 数据库初始化脚本（init.sql）只在容器首次创建时执行。如果数据库容器已经存在但数据丢失或表缺失，需要手动运行 `fix-database.sh`。

### Q: 修复后还是报错？
A: 刷新浏览器页面，或重启应用服务：
```bash
docker compose restart app
```

### Q: 脚本提示"数据库未运行"？
A: 启动数据库：
```bash
docker compose up -d db
```

### Q: 如何查看修复是否成功？
A: 访问管理后台的"合作品牌"标签页，应该能看到示例数据。

## 技术细节

### 检查的表

`fix-database.sh` 脚本会检查以下表是否都存在：
- `consultations` - 咨询记录
- `website_sections` - 网站内容板块
- `theme_settings` - 主题设置
- `partners` - 合作品牌

如果有任何表缺失，脚本会自动执行初始化脚本创建缺失的表。

### 初始化脚本

`docker/postgres/init/init.sql` 包含：
- 创建所有必需的表
- 创建索引
- 插入示例数据
- 创建更新时间触发器

## 推荐流程

遇到任何数据库问题时，按以下步骤操作：

1. **首选**：运行 `fix-database.sh`
   ```bash
   bash scripts/fix-database.sh
   ```

2. **验证**：检查表是否创建成功
   ```bash
   docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"
   ```

3. **测试**：访问管理后台确认功能正常

4. **重启**（可选）：如果问题仍存在
   ```bash
   docker compose restart app
   ```

## 相关文档

- [快速开始指南](./QUICK_START.md)
- [部署与故障排除](./DEPLOYMENT_TROUBLESHOOTING.md)
- [脚本使用指南](./SCRIPTS_GUIDE.md)
