# 修复 partners 表不存在的问题

## 问题描述

部署后出现以下错误：
```
error: relation "partners" does not exist
```

这是因为在初始的数据库初始化脚本中缺少 partners 表的定义。

## 解决方案

### 方案 1：运行创建 partners 表脚本（最简单推荐）

在部署服务器上执行以下命令：

```bash
cd /path/to/project
bash scripts/create-partners-table.sh
```

这个脚本会：
- 检查数据库是否运行
- 检查 partners 表是否已存在
- 执行 SQL 创建表和插入数据
- 显示创建结果

**为什么不用 `fix-database.sh`**：`fix-database.sh` 脚本会在表已存在时跳过初始化，所以需要使用专门的 `create-partners-table.sh` 脚本。

### 方案 2：使用管理后台修复

1. 访问管理平台：`http://your-domain/admin`
2. 点击"数据管理"标签页
3. 找到"修复 partners 表"卡片
4. 点击"修复 partners 表"按钮
5. 确认操作
6. 等待修复完成

### 方案 3：手动执行 SQL

进入数据库容器并手动执行 SQL：

```bash
# 进入数据库容器
docker compose exec db psql -U saibosc_user -d website_sbsc

# 执行以下 SQL 命令
CREATE TABLE IF NOT EXISTS partners (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    logo TEXT,
    display_order INTEGER DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS partners_display_order_idx ON partners(display_order);

-- 插入示例数据
INSERT INTO partners (name, logo, display_order, is_active)
VALUES
    ('食为燕', NULL, 1, true),
    ('Microsoft', NULL, 2, true),
    ('Amazon', NULL, 3, true),
    ('Apple', NULL, 4, true),
    ('Meta', NULL, 5, true),
    ('Tesla', NULL, 6, true)
ON CONFLICT DO NOTHING;

-- 退出数据库
\q
```

### 方案 4：使用 SQL 文件

在项目根目录执行：

```bash
# 复制 SQL 文件到容器并执行
docker compose cp docker/postgres/init/create-partners-table.sql db:/tmp/create-partners-table.sql
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/create-partners-table.sql
```

### 方案 5：调用 API 端点

使用 curl 或 Postman 调用修复 API：

```bash
curl -X POST http://your-domain/api/database/create-partners-table \
  -H "Content-Type: application/json"
```

## 验证修复

修复完成后，验证 partners 表是否创建成功：

```bash
# 查看表列表
docker compose exec db psql -U saibosc_user -d website_sbsc -c "\dt"

# 查看表中的数据
docker compose exec db psql -U saibosc_user -d website_sbsc -c "SELECT * FROM partners;"
```

## 已更新内容

数据库初始化脚本已更新，包含了完整的 partners 表定义：
- ✅ 表结构创建
- ✅ 索引创建
- ✅ 示例数据插入
- ✅ 更新时间触发器

重新部署新版本时，不会再出现此问题。

## 注意事项

1. 修复操作会创建 partners 表并添加 6 条示例数据
2. 如果表已存在，不会重复创建或删除现有数据
3. 建议在修复前先备份数据库

## 常见问题

### Q: 为什么 fix-database.sh 脚本没有创建 partners 表？
A: `fix-database.sh` 脚本会检查表是否已存在，如果存在就会跳过初始化。如果表不存在，脚本也不会自动执行初始化脚本，因为初始化脚本只在数据库首次创建时执行。

**解决方法**：使用 `create-partners-table.sh` 脚本，它可以随时执行。

### Q: 修复后还是报错？
A: 请刷新页面，重启应用服务：
```bash
docker compose restart app
```

### Q: 修复失败怎么办？
A: 查看数据库日志：
```bash
docker compose logs db
```

### Q: 如何查看修复是否成功？
A: 访问管理后台的"合作品牌"标签页，应该能看到示例数据。

## 推荐修复流程

对于已经部署的项目，按以下步骤修复：

1. **首选**：运行 `create-partners-table.sh` 脚本
   ```bash
   bash scripts/create-partners-table.sh
   ```

2. **备选**：使用管理后台修复按钮
   - 访问 `http://your-domain/admin`
   - 点击"数据管理" → "修复 partners 表"

3. **验证**：查看合作品牌页面
   - 访问 `http://your-domain/admin`
   - 点击"合作品牌"标签页
   - 确认能看到示例数据

4. **重启应用**（可选）
   ```bash
   docker compose restart app
   ```
