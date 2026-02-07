# 数据库问题快速修复

## 快速解决方案

只需运行一个命令即可解决所有数据库问题（包括 partners 表缺失）：

```bash
bash scripts/fix-database.sh
```

## 脚本功能

这个脚本会自动：
1. ✅ 停止所有服务
2. ✅ 启动数据库
3. ✅ 检查数据库健康状态
4. ✅ **检查所有必需的表是否存在**
5. ✅ **如果表缺失，自动执行初始化**
6. ✅ 启动应用
7. ✅ 验证连接

## 检查的表

脚本会检查以下 4 个表：
- ✅ consultations（咨询记录）
- ✅ website_sections（网站板块）
- ✅ theme_settings（主题设置）
- ✅ partners（合作品牌）

## 执行示例

```bash
$ bash scripts/fix-database.sh

================================
  数据库一键修复
================================

[✓] 服务已停止

================================
  启动数据库
================================

[→] 等待数据库启动（20秒）...
    0 秒

[✓] 数据库已就绪

================================
  检查数据表状态
================================

[✓] consultations 表已存在
[✓] website_sections 表已存在
[✓] theme_settings 表已存在
[!] partners 表不存在

发现 1 个缺失的表，开始初始化...
缺失的表: partners

[→] 执行数据库初始化脚本...

[✓] 数据库表初始化成功

已创建的表：
  ✓ partners

[✓] 当前数据库表列表：
                          List of relations
 Schema |                    Name                     | Type  |  Owner
--------+---------------------------------------------+-------+-------------
 public | consultations                              | table | saibosc_user
 public | partners                                   | table | saibosc_user
 public | theme_settings                             | table | saibosc_user
 public | website_sections                           | table | saibosc_user
(4 rows)

================================
  启动应用
================================

[✓] 应用容器已启动

================================
  验证连接
================================

[✓] 数据库连接正常
  咨询记录数: 0
[✓] 应用日志正常

================================
  修复完成
================================

访问地址：
  主站: http://localhost
  管理平台: http://localhost/admin
```

## 常见问题

### Q: 如果所有表都存在，脚本会做什么？
A: 脚本会检测到所有表都已存在，跳过初始化步骤，直接启动应用。

### Q: 会不会丢失数据？
A: 不会。脚本使用 `IF NOT EXISTS` 和 `WHERE NOT EXISTS`，不会删除或覆盖现有数据。

### Q: 需要手动删除 partners 表再创建吗？
A: 不需要。脚本会自动检测并创建缺失的表。

### Q: 修复后还需要做什么？
A: 不需要。修复完成后刷新浏览器页面即可。

## 其他方法

如果 `fix-database.sh` 不可用，可以使用以下方法：

### 方法 A：管理后台
1. 访问 `http://your-domain/admin`
2. 点击"数据管理"
3. 点击"修复 partners 表"按钮

### 方法 B：手动执行 SQL
```bash
docker compose exec -T db psql -U saibosc_user -d website_sbsc -f /tmp/init.sql
```

## 验证修复

运行以下命令验证：

```bash
# 查看所有表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"

# 查询 partners 表
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT COUNT(*) FROM partners;"
```

应该返回 `6`（表示有 6 条示例数据）。

---

**就这么简单！** 一个命令解决所有数据库问题。