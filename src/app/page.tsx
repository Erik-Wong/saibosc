'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  Shield
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                赛博生成
              </span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-slate-300 hover:text-white transition-colors">核心功能</a>
              <a href="#advantages" className="text-sm text-slate-300 hover:text-white transition-colors">核心优势</a>
              <a href="#workflow" className="text-sm text-slate-300 hover:text-white transition-colors">使用流程</a>
              <a href="#pricing" className="text-sm text-slate-300 hover:text-white transition-colors">订阅方案</a>
            </div>
            <Button className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700">
              立即开始
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <Badge className="mb-6 bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
            AI驱动的全球品牌推广平台
          </Badge>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            人工智能重构{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              全球大消费
            </span>
            <br />
            品牌推广新范式
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            聚焦全球大消费品牌跨国推广痛点，提供标准化SaaS解决方案。
            <br className="hidden sm:block" />
            从品牌信息输入到自动投放，全流程智能化，1天完成推广初始化。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" className="h-12 px-8 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-base">
              免费试用
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 border-slate-700 hover:bg-slate-800 text-base">
              了解更多
            </Button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 pt-10 border-t border-slate-800">
            <div>
              <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                85%
              </div>
              <div className="text-sm text-slate-400 mt-1">关键词覆盖率</div>
            </div>
            <div>
              <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                500万+
              </div>
              <div className="text-sm text-slate-400 mt-1">全球累计曝光</div>
            </div>
            <div>
              <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                500+
              </div>
              <div className="text-sm text-slate-400 mt-1">精准询盘</div>
            </div>
            <div>
              <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                1天
              </div>
              <div className="text-sm text-slate-400 mt-1">推广初始化</div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Advantages */}
      <section id="advantages" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">四大维度驱动品牌增长破圈</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">传统agency模式的全面升级，效率、成本、效果、门槛全面优化</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-slate-900/50 border-slate-800 hover:border-cyan-500/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-cyan-400" />
                </div>
                <CardTitle className="text-white">效率倍增</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-slate-400 text-sm leading-relaxed">
                  1天完成推广初始化，多语言内容生产效率提升5倍，投放策略调整响应≤10分钟
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800 hover:border-green-500/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingDown className="w-6 h-6 text-green-400" />
                </div>
                <CardTitle className="text-white">成本优化</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-slate-400 text-sm leading-relaxed">
                  服务费用较传统agency降低70%，人力成本降低60%，算力成本持续优化
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800 hover:border-purple-500/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                  <Target className="w-6 h-6 text-purple-400" />
                </div>
                <CardTitle className="text-white">效果可控</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-slate-400 text-sm leading-relaxed">
                  核心指标明确达标，全渠道实时数据监控，系统稳定高效运行
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800 hover:border-orange-500/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-4">
                  <Layers className="w-6 h-6 text-orange-400" />
                </div>
                <CardTitle className="text-white">门槛极低</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-slate-400 text-sm leading-relaxed">
                  非专业人员1小时培训即可操作，全流程闭环自动化，30+行业模板
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">全流程智能化推广支撑</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">从基础配置到智能执行，从数据洞察到品牌资产沉淀，一站式解决方案</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-cyan-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Cpu className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">基础配置矩阵</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      30+细分行业模板，自动拆分预算（启动期20%/增长期30%/爆发期50%），品牌信息智能采集，竞品智能配置
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-blue-500/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">智能执行矩阵</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      AI用户洞察、全场景AI内容创作（文案1分钟/组、图片3分钟/张、视频5分钟/条）、智能投放管理
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-green-500/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">数据洞察矩阵</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      全渠道数据看板，实时展示"曝光-互动-转化"三级指标，数据延迟≤5分钟，异常波动自动预警
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-2xl p-8 flex flex-col justify-center">
              <h3 className="text-2xl font-bold text-white mb-6">核心技术亮点</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <span className="text-slate-300">微服务拆分，高可用、灵活扩展</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <span className="text-slate-300">AI模型轻量化，降低算力成本</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <span className="text-slate-300">多模式数据同步，保障时效性</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <span className="text-slate-300">数据可用性99.9%，故障恢复≤2小时</span>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-700">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-cyan-400">≤5分钟</div>
                    <div className="text-xs text-slate-400">数据延迟</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-cyan-400">99.9%</div>
                    <div className="text-xs text-slate-400">系统可用性</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">五步开启全球智能推广</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">简单5步，从注册到效果优化，全程智能化引导</p>
          </div>

          <div className="grid md:grid-cols-5 gap-4">
            {[
              { step: '01', title: '注册配置', desc: '账号注册+企业认证，品牌信息录入' },
              { step: '02', title: '智能执行', desc: '生成用户画像，创作多语言内容' },
              { step: '03', title: '数据监控', desc: '实时查看全球推广指标' },
              { step: '04', title: '优化调整', desc: 'AI优化建议，响应≤10分钟' },
              { step: '05', title: '资产沉淀', desc: '沉淀推广资产，支持复用' }
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 hover:border-cyan-500/50 transition-colors h-full">
                  <div className="text-4xl font-bold text-cyan-500/20 mb-3">{item.step}</div>
                  <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-slate-400 text-sm">{item.desc}</p>
                </div>
                {index < 4 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 transform -translate-y-1/2 z-10">
                    <ArrowRight className="w-4 h-4 text-cyan-500" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">订阅方案</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">适配不同阶段品牌需求，灵活选择</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-2xl text-white">基础版</CardTitle>
                <CardDescription className="text-slate-400">初创跨境品牌冷启动</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-3xl font-bold text-white">
                  ¥9,999<span className="text-base text-slate-400 font-normal">/月</span>
                </div>
                <ul className="space-y-3">
                  {[
                    '基础配置矩阵',
                    'AI文案/图片生成',
                    '3大核心渠道投放',
                    '基础数据看板',
                    '7×24小时客服支持'
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button className="w-full mt-6 border-slate-700 hover:bg-slate-800">
                  选择基础版
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border-2 border-cyan-500/30 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-cyan-500 to-blue-600">推荐</Badge>
              </div>
              <CardHeader>
                <CardTitle className="text-2xl text-white">高级版</CardTitle>
                <CardDescription className="text-slate-400">成长期品牌多区域扩张</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-3xl font-bold text-white">
                  ¥29,999<span className="text-base text-slate-400 font-normal">/月</span>
                </div>
                <ul className="space-y-3">
                  {[
                    '全类型内容生成（含视频）',
                    '8大主流渠道投放+达人推荐',
                    'AI优化报告',
                    '用户分层+私域引流',
                    '1对1专属培训',
                    '所有基础版功能'
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button className="w-full mt-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700">
                  选择高级版
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">技术与服务保障</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">全方位保障，让您的推广无忧</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-cyan-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-cyan-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">技术保障</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                HTTPS+AES-256加密，ISO27001认证，全球异地多活备份，故障恢复≤2小时
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Network className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">运营保障</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                7步上手教程，每周全球直播培训，1对1远程指导，工作时间5秒在线响应
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Rocket className="w-8 h-8 text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">迭代保障</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                用户需求驱动迭代，数据支撑体验优化，每季度更新行业模板与策略模型
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-2xl p-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              AI赋能品牌破圈
            </h2>
            <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
              深耕行业专属AI模型，接入元宇宙虚拟卖场、跨境直播等新兴渠道，
              搭建全球品牌协同平台，实现跨品牌资源共享
            </p>
            <Button size="lg" className="h-12 px-8 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-base">
              立即开始体验
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                赛博生成
              </span>
            </div>
            <div className="text-slate-400 text-sm">
              © 2026 赛博生成. 人工智能重构全球大消费品牌推广新范式
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
