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
-- users 表（用户管理）
-- ================================
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role VARCHAR(20) DEFAULT 'admin' NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- 创建索引
CREATE INDEX IF NOT EXISTS users_username_idx ON users(username);

-- ================================
-- notifications 表（通知）
-- ================================
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false NOT NULL,
    related_id VARCHAR(36),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 创建索引
CREATE INDEX IF NOT EXISTS notifications_created_at_idx ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS notifications_is_read_idx ON notifications(is_read);

-- ================================
-- 插入完整初始数据
-- 使用 INSERT ... ON CONFLICT DO NOTHING 避免重复插入
-- ================================

-- ================================
-- 1. 网站板块数据
-- ================================

-- Hero 主横幅
INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active)
VALUES (
    'hero',
    '赛博生成',
    '人工智能重构全球大消费品牌推广新范式',
    '[
        {
            "title": "人工智能重构全球大消费品牌推广新范式",
            "subtitle": "赛博生成",
            "description": "提供标准化 SaaS 解决方案，从品牌信息输入到自动投放，全流程智能化",
            "cta": {
                "primary": "立即开始",
                "secondary": "了解更多"
            }
        }
    ]'::jsonb,
    1,
    true
)
ON CONFLICT (section_key) DO NOTHING;

-- 核心优势
INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active)
VALUES (
    'core_advantage',
    '核心优势',
    '提供标准化的 SaaS 解决方案',
    '[
        {
            "icon": "🎯",
            "title": "精准定位",
            "description": "基于 AI 分析，精准定位目标用户群体，提升广告投放效果"
        },
        {
            "icon": "🚀",
            "title": "高效执行",
            "description": "自动化工作流，从创意生成到投放执行，大幅提升营销效率"
        },
        {
            "icon": "📊",
            "title": "数据驱动",
            "description": "实时数据分析，优化投放策略，持续提升 ROI"
        },
        {
            "icon": "💡",
            "title": "智能创意",
            "description": "AI 自动生成多样化创意内容，激发品牌无限可能"
        }
    ]'::jsonb,
    2,
    true
)
ON CONFLICT (section_key) DO NOTHING;

-- 核心功能
INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active)
VALUES (
    'features',
    '核心功能',
    '全面的智能化营销工具',
    '[
        {
            "icon": "🤖",
            "title": "AI 内容生成",
            "description": "智能生成广告文案、图片、视频等多种形式的内容",
            "features": [
                "文案自动生成",
                "图片智能创作",
                "视频自动剪辑"
            ]
        },
        {
            "icon": "📱",
            "title": "多平台投放",
            "description": "支持主流社交媒体和广告平台，一站式管理",
            "features": [
                "微信生态",
                "抖音/快手",
                "微博/小红书",
                "广告投放平台"
            ]
        },
        {
            "icon": "🎨",
            "title": "创意管理",
            "description": "集中管理所有创意素材，快速迭代优化",
            "features": [
                "素材库管理",
                "创意 A/B 测试",
                "效果实时追踪"
            ]
        },
        {
            "icon": "📈",
            "title": "数据分析",
            "description": "全面的数据分析报表，洞察营销效果",
            "features": [
                "投放效果分析",
                "用户画像洞察",
                "ROI 智能优化"
            ]
        }
    ]'::jsonb,
    3,
    true
)
ON CONFLICT (section_key) DO NOTHING;

-- 使用流程
INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active)
VALUES (
    'workflow',
    '使用流程',
    '简单四步，开启智能营销之旅',
    '[
        {
            "step": 1,
            "title": "品牌信息输入",
            "description": "输入品牌基本信息，系统自动学习品牌调性",
            "icon": "📝"
        },
        {
            "step": 2,
            "title": "智能策略生成",
            "description": "AI 分析品牌和目标用户，生成营销策略",
            "icon": "🧠"
        },
        {
            "step": 3,
            "title": "创意内容制作",
            "description": "自动生成多样化创意内容，快速准备物料",
            "icon": "🎨"
        },
        {
            "step": 4,
            "title": "自动投放优化",
            "description": "一键投放，智能优化，持续提升效果",
            "icon": "🚀"
        }
    ]'::jsonb,
    4,
    true
)
ON CONFLICT (section_key) DO NOTHING;

-- 订阅方案
INSERT INTO website_sections (section_key, section_title, section_description, items, display_order, is_active)
VALUES (
    'pricing',
    '订阅方案',
    '灵活的定价方案，满足不同规模企业需求',
    '[
        {
            "name": "基础版",
            "price": "¥2,999",
            "period": "/月",
            "description": "适合初创团队",
            "features": [
                "5个品牌账号",
                "50条AI内容/月",
                "基础数据分析",
                "邮件支持"
            ],
            "popular": false
        },
        {
            "name": "专业版",
            "price": "¥8,999",
            "period": "/月",
            "description": "适合成长型企业",
            "features": [
                "20个品牌账号",
                "500条AI内容/月",
                "高级数据分析",
                "多平台投放",
                "优先技术支持"
            ],
            "popular": true
        },
        {
            "name": "企业版",
            "price": "¥19,999",
            "period": "/月",
            "description": "适合大型企业",
            "features": [
                "无限品牌账号",
                "无限AI内容",
                "企业级数据分析",
                "全平台投放",
                "专属客户经理",
                "定制化服务"
            ],
            "popular": false
        }
    ]'::jsonb,
    5,
    true
)
ON CONFLICT (section_key) DO NOTHING;

-- ================================
-- 2. 主题设置数据
-- ================================

INSERT INTO theme_settings (key, value, description)
VALUES ('theme_mode', 'dark', '主题模式：dark/light')
ON CONFLICT (key) DO NOTHING;

INSERT INTO theme_settings (key, value, description)
VALUES ('primary_color', '#3b82f6', '主题主色调')
ON CONFLICT (key) DO NOTHING;

INSERT INTO theme_settings (key, value, description)
VALUES ('secondary_color', '#8b5cf6', '主题次要颜色')
ON CONFLICT (key) DO NOTHING;

INSERT INTO theme_settings (key, value, description)
VALUES ('accent_color', '#06b6d4', '主题强调颜色')
ON CONFLICT (key) DO NOTHING;

INSERT INTO theme_settings (key, value, description)
VALUES ('site_name', '赛博生成', '站点名称')
ON CONFLICT (key) DO NOTHING;

INSERT INTO theme_settings (key, value, description)
VALUES ('site_description', '人工智能重构全球大消费品牌推广新范式', '站点描述')
ON CONFLICT (key) DO NOTHING;

INSERT INTO theme_settings (key, value, description)
VALUES ('contact_email', 'contact@saibosc.com', '联系邮箱')
ON CONFLICT (key) DO NOTHING;

INSERT INTO theme_settings (key, value, description)
VALUES ('contact_phone', '400-888-8888', '联系电话')
ON CONFLICT (key) DO NOTHING;

-- ================================
-- 3. 合作品牌数据
-- ================================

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

-- 为 users 表创建触发器
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================
-- 插入初始管理员账号
-- ================================
-- 默认管理员账号：admin / admin123
INSERT INTO users (username, password, email, role, is_active)
VALUES ('admin', '$2b$10$MfSuWaaYRvshp1VJUHTfDeWYw3qD/iADEcSUeBHLqF7V7nHzYfOhi', 'admin@saibosc.com', 'admin', true)
ON CONFLICT (username) DO NOTHING;

-- ================================
-- 显示创建结果
-- ================================
SELECT 'Database initialization completed!' AS message;
SELECT COUNT(*) AS website_sections_count FROM website_sections;
SELECT COUNT(*) AS theme_settings_count FROM theme_settings;
SELECT COUNT(*) AS partners_count FROM partners;
SELECT COUNT(*) AS users_count FROM users;
