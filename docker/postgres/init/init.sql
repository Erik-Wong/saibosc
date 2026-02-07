-- PostgreSQL 数据库初始化脚本
-- 用于创建应用所需的数据库表
-- 与 src/storage/database/shared/schema.ts 保持一致

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================
-- consultations 表（咨询记录）
-- ================================
CREATE TABLE IF NOT EXISTS consultations (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(128) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    company VARCHAR(255) NOT NULL,
    requirement TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' NOT NULL,
    remark TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- 创建索引
CREATE INDEX IF NOT EXISTS consultations_created_at_idx ON consultations(created_at);
CREATE INDEX IF NOT EXISTS consultations_phone_idx ON consultations(phone);
CREATE INDEX IF NOT EXISTS consultations_status_idx ON consultations(status);

-- ================================
-- website_sections 表（网站内容板块）
-- ================================
CREATE TABLE IF NOT EXISTS website_sections (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(50) NOT NULL UNIQUE,
    section_title VARCHAR(255) NOT NULL,
    section_description TEXT,
    items JSONB NOT NULL,
    display_order INTEGER DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- 创建索引
CREATE INDEX IF NOT EXISTS website_sections_display_order_idx ON website_sections(display_order);
CREATE INDEX IF NOT EXISTS website_sections_section_key_idx ON website_sections(section_key);

-- ================================
-- theme_settings 表（主题设置）
-- ================================
CREATE TABLE IF NOT EXISTS theme_settings (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(50) NOT NULL UNIQUE,
    value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- 创建索引
CREATE INDEX IF NOT EXISTS theme_settings_key_idx ON theme_settings(key);

-- ================================
-- partners 表（合作品牌）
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

-- 创建索引
CREATE INDEX IF NOT EXISTS partners_display_order_idx ON partners(display_order);

-- ================================
-- 插入示例数据（仅在表为空时）
-- ================================

-- 插入网站板块示例数据
INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active)
SELECT
    'hero',
    '赛博生成',
    '人工智能重构全球大消费品牌推广新范式',
    '[]'::jsonb,
    1,
    true
WHERE NOT EXISTS (SELECT 1 FROM website_sections WHERE section_key = 'hero');

INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active)
SELECT
    'core_advantage',
    '核心优势',
    '提供标准化的 SaaS 解决方案',
    '[]'::jsonb,
    2,
    true
WHERE NOT EXISTS (SELECT 1 FROM website_sections WHERE section_key = 'core_advantage');

-- 插入主题设置示例数据
INSERT INTO theme_settings (key, value, description)
SELECT
    'theme_mode',
    'dark',
    '主题模式：dark/light'
WHERE NOT EXISTS (SELECT 1 FROM theme_settings WHERE key = 'theme_mode');

INSERT INTO theme_settings (key, value, description)
SELECT
    'primary_color',
    '#3b82f6',
    '主题主色调'
WHERE NOT EXISTS (SELECT 1 FROM theme_settings WHERE key = 'primary_color');

-- 插入合作品牌示例数据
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
-- 创建更新时间触发器函数
-- ================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为 consultations 表创建触发器
DROP TRIGGER IF EXISTS update_consultations_updated_at ON consultations;
CREATE TRIGGER update_consultations_updated_at BEFORE UPDATE ON consultations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 为 website_sections 表创建触发器
DROP TRIGGER IF EXISTS update_website_sections_updated_at ON website_sections;
CREATE TRIGGER update_website_sections_updated_at BEFORE UPDATE ON website_sections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 为 theme_settings 表创建触发器
DROP TRIGGER IF EXISTS update_theme_settings_updated_at ON theme_settings;
CREATE TRIGGER update_theme_settings_updated_at BEFORE UPDATE ON theme_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 为 partners 表创建触发器
DROP TRIGGER IF EXISTS update_partners_updated_at ON partners;
CREATE TRIGGER update_partners_updated_at BEFORE UPDATE ON partners
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================
-- 显示创建结果
-- ================================
SELECT 'Database initialization completed!' AS message;
SELECT COUNT(*) AS consultation_count FROM consultations;
SELECT COUNT(*) AS website_sections_count FROM website_sections;
SELECT COUNT(*) AS theme_settings_count FROM theme_settings;
SELECT COUNT(*) AS partners_count FROM partners;
