-- PostgreSQL 数据库初始化脚本
-- 用于创建应用所需的数据库表

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 创建 consultations 表（咨询记录）
CREATE TABLE IF NOT EXISTS consultations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    message TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_consultations_status ON consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultations_created_at ON consultations(created_at);

-- 创建 website_sections 表（网站内容板块）
CREATE TABLE IF NOT EXISTS website_sections (
    id SERIAL PRIMARY KEY,
    section_type VARCHAR(100) NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_website_sections_type ON website_sections(section_type);
CREATE INDEX IF NOT EXISTS idx_website_sections_active ON website_sections(is_active);

-- 创建 theme_settings 表（主题设置）
CREATE TABLE IF NOT EXISTS theme_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(50) DEFAULT 'string',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_theme_settings_key ON theme_settings(setting_key);

-- 插入示例数据（仅在表为空时）

-- 插入网站板块示例数据
INSERT INTO website_sections (section_type, title, content, display_order)
SELECT 'hero', '赛博生成', '人工智能重构全球大消费品牌推广新范式', 1
WHERE NOT EXISTS (SELECT 1 FROM website_sections WHERE section_type = 'hero');

INSERT INTO website_sections (section_type, title, content, display_order)
SELECT 'core_advantage', '核心优势', '提供标准化的 SaaS 解决方案', 2
WHERE NOT EXISTS (SELECT 1 FROM website_sections WHERE section_type = 'core_advantage' AND title = '核心优势');

-- 插入主题设置示例数据
INSERT INTO theme_settings (setting_key, setting_value, setting_type)
SELECT 'theme_mode', 'dark', 'string'
WHERE NOT EXISTS (SELECT 1 FROM theme_settings WHERE setting_key = 'theme_mode');

INSERT INTO theme_settings (setting_key, setting_value, setting_type)
SELECT 'primary_color', '#3b82f6', 'string'
WHERE NOT EXISTS (SELECT 1 FROM theme_settings WHERE setting_key = 'primary_color');

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为 consultations 表创建触发器
CREATE TRIGGER update_consultations_updated_at BEFORE UPDATE ON consultations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 为 website_sections 表创建触发器
CREATE TRIGGER update_website_sections_updated_at BEFORE UPDATE ON website_sections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 为 theme_settings 表创建触发器
CREATE TRIGGER update_theme_settings_updated_at BEFORE UPDATE ON theme_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 显示创建结果
SELECT 'Database initialization completed!' AS message;
SELECT COUNT(*) AS consultation_count FROM consultations;
SELECT COUNT(*) AS website_sections_count FROM website_sections;
SELECT COUNT(*) AS theme_settings_count FROM theme_settings;
