# 快速修复：partners 表不存在

## 问题

部署后出现错误：`error: relation "partners" does not exist`

## 快速修复（30秒解决）

### 步骤 1：运行修复脚本

在服务器上执行：

```bash
bash scripts/create-partners-table.sh
```

### 步骤 2：验证结果

脚本会自动显示创建结果，应该能看到：
- ✓ partners 表已创建
- ✓ 包含 6 条示例数据

### 步骤 3：刷新页面

刷新浏览器页面，问题应该已经解决。

---

## 备用方案

如果脚本不可用，使用以下方法：

### 方法 A：管理后台

1. 访问 `http://your-domain/admin`
2. 点击"数据管理"
3. 点击"修复 partners 表"按钮

### 方法 B：手动执行 SQL

```bash
docker compose exec -T db psql -U saibosc_user -d website_sbsc <<'EOF'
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

INSERT INTO partners (name, logo, display_order, is_active)
VALUES ('食为燕', NULL, 1, true)
ON CONFLICT DO NOTHING;

INSERT INTO partners (name, logo, display_order, is_active)
VALUES ('Microsoft', NULL, 2, true)
ON CONFLICT DO NOTHING;

INSERT INTO partners (name, logo, display_order, is_active)
VALUES ('Amazon', NULL, 3, true)
ON CONFLICT DO NOTHING;

INSERT INTO partners (name, logo, display_order, is_active)
VALUES ('Apple', NULL, 4, true)
ON CONFLICT DO NOTHING;

INSERT INTO partners (name, logo, display_order, is_active)
VALUES ('Meta', NULL, 5, true)
ON CONFLICT DO NOTHING;

INSERT INTO partners (name, logo, display_order, is_active)
VALUES ('Tesla', NULL, 6, true)
ON CONFLICT DO NOTHING;
EOF
```

---

## 验证修复

运行以下命令验证：

```bash
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "SELECT COUNT(*) FROM partners;"
```

应该返回 `6`（表示有 6 条示例数据）。

---

## 常见问题

### Q: 为什么 fix-database.sh 不起作用？
A: `fix-database.sh` 只在表不存在时执行初始化，但不会单独创建 partners 表。请使用 `create-partners-table.sh`。

### Q: 修复后还有错误？
A: 重启应用服务：
```bash
docker compose restart app
```

### Q: 脚本提示"数据库未运行"？
A: 先启动数据库：
```bash
docker compose up -d db
```

---

## 详细文档

查看完整修复指南：[docs/FIX_PARTNERS_TABLE.md](./FIX_PARTNERS_TABLE.md)
