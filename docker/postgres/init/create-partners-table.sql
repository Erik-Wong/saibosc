-- 创建 partners 表的独立脚本
-- 用于在已有数据库中添加 partners 表
-- 可以在任何时候执行，不会影响现有数据

-- ================================
-- 创建 partners 表
-- ================================
CREATE TABLE IF NOT EXISTS partners (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    logo TEXT,
    display_order INTEGER DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- ================================
-- 创建索引
-- ================================
CREATE INDEX IF NOT EXISTS partners_display_order_idx ON partners(display_order);

-- ================================
-- 插入示例数据（仅在表为空时）
-- ================================
INSERT INTO partners (name, logo, display_order, is_active)
SELECT
    '食为燕',
    NULL,
    1,
    true
WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = '食为燕');

INSERT INTO partners (name, logo, display_order, is_active)
SELECT
    'Microsoft',
    NULL,
    2,
    true
WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Microsoft');

INSERT INTO partners (name, logo, display_order, is_active)
SELECT
    'Amazon',
    NULL,
    3,
    true
WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Amazon');

INSERT INTO partners (name, logo, display_order, is_active)
SELECT
    'Apple',
    NULL,
    4,
    true
WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Apple');

INSERT INTO partners (name, logo, display_order, is_active)
SELECT
    'Meta',
    NULL,
    5,
    true
WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Meta');

INSERT INTO partners (name, logo, display_order, is_active)
SELECT
    'Tesla',
    NULL,
    6,
    true
WHERE NOT EXISTS (SELECT 1 FROM partners WHERE name = 'Tesla');

-- ================================
-- 创建更新时间触发器函数（如果不存在）
-- ================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ================================
-- 为 partners 表创建触发器
-- ================================
DROP TRIGGER IF EXISTS update_partners_updated_at ON partners;
CREATE TRIGGER update_partners_updated_at BEFORE UPDATE ON partners
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================
-- 显示创建结果
-- ================================
SELECT 'Partners table created successfully!' AS message;
SELECT COUNT(*) AS partners_count FROM partners;
