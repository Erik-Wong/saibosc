'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CyberButton } from '@/components/ui/cyber-button';
import { CyberBackground, GradientOrbs, ScrollIndicator, GlowingBorder } from '@/components/ui/cyber-background';
import { ScrollReveal, CounterAnimation } from '@/components/ui/scroll-reveal';
import { ConsultationDialog } from '@/components/ui/consultation-dialog';
import { useTheme } from '@/contexts/theme-context';
import { getThemeStyles } from '@/lib/theme-styles';
import {
  Zap,
  TrendingDown,
  Target,
  Layers,
  Globe,
  Bot,
  BarChart3,
  Database,
  ArrowRight,
  CheckCircle2,
  Rocket,
  Cpu,
  Network,
  Shield,
  Sparkles,
  ChevronRight,
  Clock,
  MessageCircle
} from 'lucide-react';

export default function Home() {
  const [consultDialogOpen, setConsultDialogOpen] = useState(false);
  const { theme } = useTheme();
  const themeStyles = getThemeStyles(theme);

  // 网站内容数据
  const [websiteSections, setWebsiteSections] = useState<any[]>([]);
  const [loadingSections, setLoadingSections] = useState(true);

  // 合作品牌数据
  const [partners, setPartners] = useState<any[]>([]);
  const [loadingPartners, setLoadingPartners] = useState(true);

  // 加载网站内容
  useEffect(() => {
    const loadWebsiteSections = async () => {
      try {
        const response = await fetch('/api/website-sections?activeOnly=true');
        const result = await response.json();
        if (result.success) {
          setWebsiteSections(result.data);
        }
      } catch (error) {
        console.error('加载网站内容失败:', error);
      } finally {
        setLoadingSections(false);
      }
    };
    loadWebsiteSections();
  }, []);

  // 加载合作品牌
  useEffect(() => {
    const loadPartners = async () => {
      try {
        const response = await fetch('/api/partners?isActive=true&limit=100');
        const result = await response.json();
        if (result.success) {
          setPartners(result.data || []);
        }
      } catch (error) {
        console.error('加载合作品牌失败:', error);
        setPartners([]);
      } finally {
        setLoadingPartners(false);
      }
    };
    loadPartners();
  }, []);

  // 获取各个板块的section数据
  const heroSection = websiteSections.find(s => s.sectionKey === 'hero');
  const advantagesSection = websiteSections.find(s => s.sectionKey === 'advantages');
  const featuresSection = websiteSections.find(s => s.sectionKey === 'features');
  const workflowSection = websiteSections.find(s => s.sectionKey === 'workflow');
  const pricingSection = websiteSections.find(s => s.sectionKey === 'pricing');

  // 获取特定板块的数据
  const getSectionData = (sectionKey: string) => {
    const section = websiteSections.find(s => s.sectionKey === sectionKey);
    return section ? section.items : null;
  };

  // 核心优势数据（从API获取或使用默认值）
  const advantagesData = getSectionData('advantages') || [
    { icon: 'Zap', title: '效率倍增', desc: '1天完成推广初始化，多语言内容生产效率提升5倍', color: 'cyan', iconColor: 'text-cyan-400', iconBg: 'bg-cyan-500/20', iconHoverBg: 'bg-cyan-500/30' },
    { icon: 'TrendingDown', title: '成本优化', desc: '服务费用较传统agency降低70%，人力成本降低60%', color: 'green', iconColor: 'text-emerald-400', iconBg: 'bg-emerald-500/20', iconHoverBg: 'bg-emerald-500/30' },
    { icon: 'Target', title: '效果可控', desc: '核心指标明确达标，全渠道实时数据监控', color: 'purple', iconColor: 'text-purple-400', iconBg: 'bg-purple-500/20', iconHoverBg: 'bg-purple-500/30' },
    { icon: 'Layers', title: '门槛极低', desc: '非专业人员1小时培训即可操作，30+行业模板', color: 'orange', iconColor: 'text-orange-400', iconBg: 'bg-orange-500/20', iconHoverBg: 'bg-orange-500/30' }
  ];

  // 核心功能数据（从API获取或使用默认值）
  const featuresData = getSectionData('features') || [
    { icon: 'Cpu', title: '基础配置矩阵', desc: '30+细分行业模板，自动拆分预算，品牌信息智能采集，竞品智能配置', delay: 0 },
    { icon: 'Bot', title: '智能执行矩阵', desc: 'AI用户洞察、全场景AI内容创作（文案1分钟/组、图片3分钟/张、视频5分钟/条）', delay: 100 },
    { icon: 'BarChart3', title: '数据洞察矩阵', desc: '全渠道数据看板，实时展示"曝光-互动-转化"三级指标，数据延迟≤5分钟', delay: 200 }
  ];

  // 使用流程数据（从API获取或使用默认值）
  const workflowData = getSectionData('workflow') || [
    { step: '01', title: '注册配置', desc: '账号注册+企业认证' },
    { step: '02', title: '智能执行', desc: '生成用户画像' },
    { step: '03', title: '数据监控', desc: '实时查看指标' },
    { step: '04', title: '优化调整', desc: 'AI优化建议' },
    { step: '05', title: '资产沉淀', desc: '沉淀推广资产' }
  ];

  // 图标映射
  const iconMap: any = {
    Zap, TrendingDown, Target, Layers,
    Cpu, Bot, BarChart3,
    Network, Globe, Database, Shield,
    ChevronRight, Clock, CheckCircle2
  };

  return (
    <div className={`min-h-screen ${themeStyles.bg} ${themeStyles.text} overflow-x-hidden relative`}>
      {/* 背景特效 - 仅在暗色主题显示 */}
      {theme === 'dark' && (
        <>
          <CyberBackground />
          <GradientOrbs />
        </>
      )}

      {/* Navigation */}
      <nav className={`fixed top-0 w-full backdrop-blur-md border-b z-50 ${
        theme === 'dark' ? 'bg-slate-950/80 border-slate-800' : 'bg-white/80 border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 group cursor-pointer">
              <img
                src="/logo.png"
                alt="赛博生成"
                width={40}
                height={40}
                className="w-10 h-10 object-contain group-hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-shadow duration-300"
              />
              <span className={`text-xl font-bold bg-gradient-to-r ${themeStyles.gradientStart} ${themeStyles.gradientEnd} bg-clip-text text-transparent`}>
                赛博生成
              </span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              {['赛博生成', '核心优势', '使用流程', '订阅方案', '合作品牌'].map((item, index) => (
                <a
                  key={item}
                  href={`#${['about', 'advantages', 'workflow', 'pricing', 'partners'][index]}`}
                  className={`text-sm ${themeStyles.textSecondary} hover:text-cyan-600 transition-all duration-300 hover:scale-105 relative group`}
                >
                  {item}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-cyan-600 group-hover:w-full transition-all duration-300" />
                </a>
              ))}
            </div>
            {/* 暂时隐藏导航栏的立即开始按钮 */}
            {/* <div className="flex items-center gap-4">
              <CyberButton
                variant="primary"
                size="sm"
                className="h-9 px-6"
                onClick={() => setConsultDialogOpen(true)}
              >
                立即开始
              </CyberButton>
            </div> */}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <ScrollReveal direction="fade" delay={100}>
            <Badge className="mb-6 bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20 transition-colors cursor-pointer">
              <Sparkles className="w-3.5 h-3.5 mr-2" />
              AI驱动的全球品牌推广平台
            </Badge>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={200}>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight tracking-tight">
              {heroSection?.title || '人工智能重构'}{' '}
              <span className={`bg-gradient-to-r ${themeStyles.gradientStart} via-blue-500 to-purple-600 bg-clip-text text-transparent animate-gradient`}>
                {heroSection?.subtitle || '全球大消费'}
              </span>
              <br />
              {heroSection?.tagline || '品牌推广新范式'}
            </h1>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={300}>
            <p className={`text-lg sm:text-xl ${themeStyles.textSecondary} max-w-3xl mx-auto mb-10 leading-relaxed text-readable`}>
              {heroSection?.description || '聚焦全球大消费品牌跨国推广痛点，提供标准化SaaS解决方案。'}
              {heroSection?.description && <br className="hidden sm:block" />}
              {heroSection?.additionalInfo || '从品牌信息输入到自动投放，全流程智能化，1天完成推广初始化。'}
            </p>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={400}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <GlowingBorder>
                <CyberButton
                  variant="primary"
                  size="lg"
                  className="h-12 px-8 text-base"
                  onClick={() => setConsultDialogOpen(true)}
                >
                  免费试用
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </CyberButton>
              </GlowingBorder>
              {/* 暂时隐藏了解更多按钮 */}
              {/* <CyberButton variant="outline" size="lg" className="h-12 px-8 text-base">
                了解更多
                <ChevronRight className="ml-2 w-4 h-4" />
              </CyberButton> */}
            </div>
          </ScrollReveal>

          {/* Stats */}
          <ScrollReveal direction="up" delay={500} className={`mt-20 pt-10 border-t ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { value: 85, suffix: '%', label: '关键词覆盖率' },
                { value: 500, suffix: '万+', label: '全球累计曝光' },
                { value: 500, suffix: '+', label: '精准询盘' },
                { value: 1, suffix: '天', label: '推广初始化' }
              ].map((stat, index) => (
                <div key={index} className="group">
                  <div className={`text-3xl font-bold bg-gradient-to-r ${themeStyles.gradientStart} ${themeStyles.gradientEnd} bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300 tracking-tight`}>
                    <CounterAnimation end={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className={`text-sm ${themeStyles.textSecondary} mt-1 font-medium`}>{stat.label}</div>
                </div>
              ))}
            </div>
          </ScrollReveal>

          <ScrollIndicator />
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal direction="up" className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">关于赛博生成</h2>
            <p className={`${themeStyles.textSecondary} max-w-3xl mx-auto font-medium text-readable leading-relaxed`}>
              赛博生成是面向全球大消费品牌的AI驱动智能推广平台，通过人工智能技术重构品牌出海推广全流程，实现从品牌信息输入到自动投放的全流程智能化。
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 gap-8">
            <ScrollReveal direction="left" delay={200}>
              <Card className={`${theme === 'dark' ? 'bg-slate-900/60 border-slate-700' : 'bg-white border-slate-200'} hover:border-cyan-500/50 hover:-translate-y-2 transition-all duration-300 h-full`}>
                <CardHeader>
                  <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-4">
                    <Cpu className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-2xl">AI智能驱动</CardTitle>
                  <CardDescription className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    基于前沿AI技术，实现智能内容创作、精准用户洞察、自动投放优化
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {[
                      '多语言AI文案创作，1分钟生成专业内容',
                      'AI图片生成与设计，3分钟输出视觉素材',
                      '智能视频创作，5分钟完成品牌视频',
                      'AI用户画像分析，精准定位目标受众'
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-cyan-500 flex-shrink-0 mt-0.5" />
                        <span className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </ScrollReveal>

            <ScrollReveal direction="right" delay={300}>
              <Card className={`${theme === 'dark' ? 'bg-slate-900/60 border-slate-700' : 'bg-white border-slate-200'} hover:border-cyan-500/50 hover:-translate-y-2 transition-all duration-300 h-full`}>
                <CardHeader>
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-4">
                    <Globe className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-2xl">全球渠道覆盖</CardTitle>
                  <CardDescription className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    接入全球主流推广渠道，实现多平台同步投放，最大化品牌曝光
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {[
                      '8大主流渠道：Facebook、Instagram、Google等',
                      '支持短视频、直播、社交、搜索等多类型',
                      '自动适配不同平台规则与用户习惯',
                      '实时数据同步，统一管理投放效果'
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                        <span className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </ScrollReveal>

            <ScrollReveal direction="left" delay={400}>
              <Card className={`${theme === 'dark' ? 'bg-slate-900/60 border-slate-700' : 'bg-white border-slate-200'} hover:border-cyan-500/50 hover:-translate-y-2 transition-all duration-300 h-full`}>
                <CardHeader>
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mb-4">
                    <TrendingDown className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-2xl">成本效益优化</CardTitle>
                  <CardDescription className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    大幅降低推广成本，提升ROI，让品牌以更少的投入获得更好的效果
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {[
                      '服务费用较传统agency降低70%',
                      'AI自动化减少人力成本60%',
                      '精准投放提升转化率50%以上',
                      '数据驱动优化，持续提升ROI'
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </ScrollReveal>

            <ScrollReveal direction="right" delay={500}>
              <Card className={`${theme === 'dark' ? 'bg-slate-900/60 border-slate-700' : 'bg-white border-slate-200'} hover:border-cyan-500/50 hover:-translate-y-2 transition-all duration-300 h-full`}>
                <CardHeader>
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-4">
                    <Shield className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-2xl">安全合规保障</CardTitle>
                  <CardDescription className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    严格遵循各地区法律法规，确保品牌推广安全合规，降低风险
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {[
                      '30+细分行业合规模板，降低法律风险',
                      '自动适配各国广告政策与监管要求',
                      '数据安全加密，保护品牌商业机密',
                      '专业合规团队支持，7×24小时风险监控'
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                        <span className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Core Advantages */}
      <section id="advantages" className={`py-20 px-4 sm:px-6 lg:px-8 relative ${
        theme === 'dark' ? 'bg-slate-900/30' : 'bg-slate-100/50'
      }`}>
        <div className="max-w-7xl mx-auto">
          <ScrollReveal direction="up" className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">{advantagesSection?.sectionTitle || '四大维度驱动品牌增长破圈'}</h2>
            <p className={`${themeStyles.textSecondary} max-w-2xl mx-auto font-medium text-readable`}>{advantagesSection?.sectionDescription || '传统agency模式的全面升级，效率、成本、效果、门槛全面优化'}</p>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {advantagesData.map((item: any, index: number) => {
              const IconComponent = iconMap[item.icon] || Zap;
              return (
                <ScrollReveal key={index} direction="up" delay={index * 100}>
                  <GlowingBorder>
                    <Card className={`${themeStyles.cardBg} ${themeStyles.cardBorder} hover:${themeStyles.cardHoverBg} hover:border-cyan-500/40 transition-all duration-300 group hover:-translate-y-2 cursor-pointer`}>
                      <CardHeader>
                        <div className={`w-12 h-12 ${item.iconBg} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 group-hover:${item.iconHoverBg} transition-all duration-300 shadow-lg`}>
                          <IconComponent className={`w-6 h-6 ${item.iconColor} drop-shadow-lg`} />
                        </div>
                        <CardTitle className={`font-semibold group-hover:text-cyan-600 transition-colors`}>{item.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <CardDescription className={`${themeStyles.cardDescription} text-sm leading-relaxed text-readable-sm font-medium`}>
                          {item.desc}
                        </CardDescription>
                      </CardContent>
                    </Card>
                  </GlowingBorder>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal direction="up" className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">{featuresSection?.sectionTitle || '全流程智能化推广支撑'}</h2>
            <p className={`${themeStyles.textSecondary} max-w-2xl mx-auto text-readable`}>{featuresSection?.sectionDescription || '从基础配置到智能执行，从数据洞察到品牌资产沉淀，一站式解决方案'}</p>
          </ScrollReveal>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              {featuresData.map((item: any, index: number) => {
                const IconComponent = iconMap[item.icon] || Cpu;
                return (
                  <ScrollReveal key={index} direction="left" delay={item.delay || index * 100}>
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-cyan-500/50 hover:bg-slate-900/80 hover:-translate-x-2 transition-all duration-300 group cursor-pointer">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-cyan-500/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                          <IconComponent className="w-5 h-5 text-cyan-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-cyan-400 transition-colors">{item.title}</h3>
                          <p className={`${themeStyles.cardDescription} text-sm leading-relaxed`}>{item.desc}</p>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            <ScrollReveal direction="right" delay={300}>
              <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-2xl p-8 flex flex-col justify-center hover:shadow-[0_0_40px_rgba(6,182,212,0.2)] transition-shadow duration-500">
                <h3 className="text-2xl font-bold text-white mb-6">核心技术亮点</h3>
                <div className="space-y-4">
                  {[
                    '微服务拆分，高可用、灵活扩展',
                    'AI模型轻量化，降低算力成本',
                    '多模式数据同步，保障时效性',
                    '数据可用性99.9%，故障恢复≤2小时'
                  ].map((feature, i) => (
                    <div key={i} className="flex items-center gap-3 group">
                      <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0 group-hover:scale-125 transition-transform duration-300" />
                      <span className={`${themeStyles.mutedText} group-hover:text-white transition-colors`}>{feature}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-slate-700">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center group">
                      <div className="text-2xl font-bold text-cyan-400 group-hover:scale-110 transition-transform duration-300">≤5分钟</div>
                      <div className={`text-xs ${themeStyles.mutedText} mt-1`}>数据延迟</div>
                    </div>
                    <div className="text-center group">
                      <div className="text-2xl font-bold text-cyan-400 group-hover:scale-110 transition-transform duration-300">99.9%</div>
                      <div className={`text-xs ${themeStyles.mutedText} mt-1`}>系统可用性</div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/30 relative">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal direction="up" className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{workflowSection?.sectionTitle || '五步开启全球智能推广'}</h2>
            <p className={`${themeStyles.textSecondary} max-w-2xl mx-auto`}>{workflowSection?.sectionDescription || '简单5步，从注册到效果优化，全程智能化引导'}</p>
          </ScrollReveal>

          <div className="grid md:grid-cols-5 gap-4">
            {workflowData.map((item: any, index: number) => (
              <ScrollReveal key={index} direction="up" delay={index * 100}>
                <div className="relative group">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 hover:border-cyan-500/50 hover:bg-slate-900 hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(6,182,212,0.2)] transition-all duration-300 h-full cursor-pointer">
                    <div className="text-4xl font-bold text-cyan-500/20 mb-3 group-hover:text-cyan-500/30 transition-colors">{item.step}</div>
                    <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-cyan-400 transition-colors">{item.title}</h3>
                    <p className={`${themeStyles.cardDescription} text-sm`}>{item.desc}</p>
                  </div>
                  {index < 4 && (
                    <div className="hidden md:block absolute top-1/2 -right-2 transform -translate-y-1/2 z-10 group-hover:right-0 transition-all duration-300">
                      <ArrowRight className="w-4 h-4 text-cyan-500" />
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal direction="up" className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{pricingSection?.sectionTitle || '订阅方案'}</h2>
            <p className={`${themeStyles.textSecondary} max-w-2xl mx-auto font-medium`}>{pricingSection?.sectionDescription || '适配不同阶段品牌需求，灵活选择'}</p>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto relative">
            {pricingSection?.items?.map((plan: any, index: number) => (
              <ScrollReveal key={plan.id || index} direction={index === 0 ? 'left' : 'right'} delay={(index + 1) * 100}>
                {plan.isRecommended ? (
                  <GlowingBorder>
                    <Card className="bg-gradient-to-br from-cyan-950/50 to-blue-950/50 border-2 border-cyan-500/40 relative hover:-translate-y-2 hover:shadow-[0_0_50px_rgba(6,182,212,0.3)] transition-all duration-500">
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-semibold">推荐</Badge>
                      </div>
                      <CardHeader>
                        <CardTitle className="text-2xl text-white font-semibold">{plan.title}</CardTitle>
                        <CardDescription className={`${themeStyles.cardDescription} font-medium`}>{plan.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {plan.showPrice !== false && (
                          <div className="text-3xl font-bold text-white">
                            ¥{plan.price.toLocaleString()}<span className="text-base text-slate-200 font-normal ml-1">{plan.unit}</span>
                          </div>
                        )}
                        <ul className="space-y-3">
                          {plan.items?.map((feature: string, i: number) => (
                            <li key={i} className={`flex items-center gap-2 text-sm ${themeStyles.cardDescription}`}>
                              <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        <CyberButton
                          variant={plan.variant === 'primary' ? 'primary' : 'secondary'}
                          className="w-full mt-6"
                          onClick={() => setConsultDialogOpen(true)}
                        >
                          选择{plan.title}
                        </CyberButton>
                      </CardContent>
                    </Card>
                  </GlowingBorder>
                ) : (
                  <Card className="bg-slate-900/60 border-slate-700 hover:border-slate-600 hover:-translate-y-2 transition-all duration-500">
                    <CardHeader>
                      <CardTitle className="text-2xl text-white font-semibold">{plan.title}</CardTitle>
                      <CardDescription className={`${themeStyles.cardDescription} font-medium`}>{plan.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {plan.showPrice !== false && (
                        <div className="text-3xl font-bold text-white">
                          ¥{plan.price.toLocaleString()}<span className="text-base text-slate-200 font-normal ml-1">{plan.unit}</span>
                        </div>
                      )}
                      <ul className="space-y-3">
                        {plan.items?.map((feature: string, i: number) => (
                          <li key={i} className={`flex items-center gap-2 text-sm ${themeStyles.cardDescription}`}>
                            <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <CyberButton
                        variant={plan.variant === 'primary' ? 'primary' : 'secondary'}
                        className="w-full mt-6"
                        onClick={() => setConsultDialogOpen(true)}
                      >
                        选择{plan.title}
                      </CyberButton>
                    </CardContent>
                  </Card>
                )}
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Partners */}
      <section id="partners" className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal direction="up" className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">合作品牌</h2>
            <p className={`${themeStyles.textSecondary} max-w-2xl mx-auto`}>与行业领先企业携手，共创品牌推广新未来</p>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={100}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {loadingPartners ? (
                // 加载中
                Array(8).fill(0).map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center h-32" />
                  </div>
                ))
              ) : partners.length > 0 ? (
                // 显示合作品牌
                partners.map((partner: any) => (
                  <div key={partner.id} className="group cursor-pointer">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 hover:border-cyan-500/50 hover:shadow-[0_10px_40px_rgba(6,182,212,0.2)] hover:-translate-y-2 hover:bg-slate-900/80 transition-all duration-300 flex flex-col items-center justify-center h-32">
                      {partner.logo ? (
                        // 显示logo图片
                        <img
                          src={partner.logo}
                          alt={partner.name}
                          className="w-20 h-20 object-contain mb-3 group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        // 无logo显示占位符
                        <div className="w-20 h-20 bg-slate-800 rounded-lg flex items-center justify-center mb-3">
                          <span className="text-2xl font-bold text-slate-500">
                            {partner.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">
                        {partner.name}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                // 默认合作品牌
                [
                  { name: '苏州志恒', logo: null },
                  { name: '上海希咖', logo: null },
                  { name: '中原金服', logo: null },
                  { name: '万联直播', logo: null },
                  { name: '善集坊', logo: null },
                  { name: '食为燕', logo: null },
                  { name: '雅葆生物', logo: null },
                  { name: '胜战生物', logo: null }
                ].map((brand, index) => (
                  <div key={index} className="group cursor-pointer">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 hover:border-cyan-500/50 hover:shadow-[0_10px_40px_rgba(6,182,212,0.2)] hover:-translate-y-2 hover:bg-slate-900/80 transition-all duration-300 flex flex-col items-center justify-center h-32">
                      {brand.logo ? (
                        // 显示logo图片
                        <img
                          src={brand.logo}
                          alt={brand.name}
                          className="w-20 h-20 object-contain mb-3 group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        // 无logo显示首字母占位符
                        <div className="w-20 h-20 bg-slate-800 rounded-lg flex items-center justify-center mb-3">
                          <span className="text-2xl font-bold text-slate-500">
                            {brand.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">
                        {brand.name}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/30 relative">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal direction="up" className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">技术与服务保障</h2>
            <p className={`${themeStyles.textSecondary} max-w-2xl mx-auto`}>全方位保障，让您的推广无忧</p>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: '技术保障', desc: 'HTTPS+AES-256加密，ISO27001认证，全球异地多活备份，故障恢复≤2小时', delay: 100 },
              { icon: Network, title: '运营保障', desc: '7步上手教程，每周全球直播培训，1对1远程指导，工作时间5秒在线响应', delay: 200 },
              { icon: Rocket, title: '迭代保障', desc: '用户需求驱动迭代，数据支撑体验优化，每季度更新行业模板与策略模型', delay: 300 }
            ].map((item, index) => (
              <ScrollReveal key={index} direction="up" delay={item.delay}>
                <div className="text-center group hover:-translate-y-2 transition-transform duration-300">
                  <div className="w-16 h-16 bg-cyan-500/10 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <item.icon className="w-8 h-8 text-cyan-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-cyan-400 transition-colors">{item.title}</h3>
                  <p className={`${themeStyles.cardDescription} text-sm leading-relaxed`}>{item.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-4xl mx-auto text-center">
          <ScrollReveal direction="up">
            <div className="border border-cyan-500/20 rounded-2xl p-12 hover:shadow-[0_0_60px_rgba(6,182,212,0.3)] transition-shadow duration-500">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                AI赋能品牌破圈
              </h2>
              <p className={`${themeStyles.textSecondary} mb-8 max-w-2xl mx-auto`}>
                深耕行业专属AI模型，接入元宇宙虚拟卖场、跨境直播等新兴渠道，
                搭建全球品牌协同平台，实现跨品牌资源共享
              </p>
              <GlowingBorder>
                <CyberButton
                  variant="primary"
                  size="lg"
                  className="h-12 px-8 text-base"
                  onClick={() => setConsultDialogOpen(true)}
                >
                  立即开始体验
                </CyberButton>
              </GlowingBorder>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 group cursor-pointer">
              <img
                src="/logo.png"
                alt="赛博生成"
                width={40}
                height={40}
                className="w-10 h-10 object-contain group-hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-shadow duration-300"
              />
              <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                赛博生成
              </span>
            </div>
            <div className={`${themeStyles.mutedText} text-sm`}>
              © 2026 赛博生成. 人工智能重构全球大消费品牌推广新范式
            </div>
          </div>
        </div>
      </footer>

      {/* 咨询模态窗 */}
      <ConsultationDialog open={consultDialogOpen} onOpenChange={setConsultDialogOpen} />
    </div>
  );
}
