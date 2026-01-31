'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, ChevronRight, Search, Edit, Trash2, Clock, CheckCircle2, Loader2, Plus, Settings, Palette, Check } from 'lucide-react';
import { themes, getThemeByKey } from '@/lib/themes';

interface Consultation {
  id: string;
  name: string;
  phone: string;
  company: string;
  requirement: string;
  status: string;
  remark: string | null;
  createdAt: string;
  updatedAt: string | null;
}

interface WebsiteSection {
  id: string;
  sectionKey: string;
  sectionTitle: string;
  sectionDescription: string | null;
  items: any[];
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

interface Statistics {
  total: number;
  pending: number;
  processing: number;
  completed: number;
}

const statusConfig = {
  pending: { label: '待处理', color: 'bg-yellow-500/30 text-yellow-300 border-yellow-500/50' },
  processing: { label: '处理中', color: 'bg-blue-500/30 text-blue-300 border-blue-500/50' },
  completed: { label: '已完成', color: 'bg-green-500/30 text-green-300 border-green-500/50' },
};

const sectionLabels = {
  advantages: '核心优势',
  features: '核心功能',
  workflow: '使用流程',
  pricing: '订阅方案',
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('consultations');

  // 主题状态
  const [currentThemeKey, setCurrentThemeKey] = useState('deep-space');
  const [switchingTheme, setSwitchingTheme] = useState(false);

  // 咨询数据状态
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
  });
  const [loadingConsultations, setLoadingConsultations] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    status: '',
    phone: '',
    keyword: '',
  });

  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    status: '',
    remark: '',
  });
  const [updating, setUpdating] = useState(false);

  // 网站内容数据状态
  const [websiteSections, setWebsiteSections] = useState<WebsiteSection[]>([]);
  const [loadingSections, setLoadingSections] = useState(false);
  const [selectedSection, setSelectedSection] = useState<WebsiteSection | null>(null);
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [sectionEditData, setSectionEditData] = useState({
    sectionTitle: '',
    sectionDescription: '',
    items: '',
    isActive: true,
  });
  const [updatingSection, setUpdatingSection] = useState(false);

  // 加载咨询列表
  const loadConsultations = async () => {
    setLoadingConsultations(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      if (filters.status) params.append('status', filters.status);
      if (filters.phone) params.append('phone', filters.phone);
      if (filters.keyword) params.append('keyword', filters.keyword);

      const response = await fetch(`/api/consultations?${params}`);
      const result = await response.json();

      if (result.success) {
        setConsultations(result.data);
        setTotal(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
      }
    } catch (error) {
      console.error('加载失败:', error);
    } finally {
      setLoadingConsultations(false);
    }
  };

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      const response = await fetch('/api/consultations/statistics');
      const result = await response.json();
      if (result.success) {
        setStatistics(result.data);
      }
    } catch (error) {
      console.error('加载统计失败:', error);
    }
  };

  // 加载网站内容
  const loadWebsiteSections = async () => {
    setLoadingSections(true);
    try {
      const response = await fetch('/api/website-sections');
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

  // 加载当前主题
  useEffect(() => {
    loadCurrentTheme();
  }, []);

  const loadCurrentTheme = async () => {
    try {
      const response = await fetch('/api/theme/current');
      const result = await response.json();
      if (result.success && result.data) {
        setCurrentThemeKey(result.data.themeKey || 'deep-space');
      }
    } catch (error) {
      console.error('加载主题失败:', error);
    }
  };

  const handleSwitchTheme = async (themeKey: string) => {
    try {
      setSwitchingTheme(true);
      const response = await fetch('/api/theme/switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ themeKey }),
      });
      const result = await response.json();
      if (result.success) {
        setCurrentThemeKey(themeKey);
        // 提示用户刷新页面查看效果
        alert(`主题已切换为${getThemeByKey(themeKey)?.name}！请刷新页面查看效果。`);
      } else {
        alert('切换主题失败：' + (result.error || '请稍后重试'));
      }
    } catch (error) {
      console.error('切换主题失败:', error);
      alert('切换主题失败，请稍后重试');
    } finally {
      setSwitchingTheme(false);
    }
  };

  useEffect(() => {
    loadConsultations();
    loadStatistics();
    loadWebsiteSections();
  }, [page, filters]);

  // 打开编辑窗口
  const openEditModal = (consultation: Consultation) => {
    setSelectedConsultation(consultation);
    setEditData({
      status: consultation.status,
      remark: consultation.remark || '',
    });
    setEditModalOpen(true);
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!selectedConsultation) return;

    setUpdating(true);
    try {
      const response = await fetch(`/api/consultations/${selectedConsultation.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editData),
      });

      const result = await response.json();

      if (result.success) {
        alert('更新成功');
        setEditModalOpen(false);
        loadConsultations();
        loadStatistics();
      } else {
        alert('更新失败：' + (result.error || '请稍后重试'));
      }
    } catch (error) {
      console.error('更新失败:', error);
      alert('更新失败，请稍后重试');
    } finally {
      setUpdating(false);
    }
  };

  // 删除咨询
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这条记录吗？')) return;

    try {
      const response = await fetch(`/api/consultations/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        alert('删除成功');
        loadConsultations();
        loadStatistics();
      } else {
        alert('删除失败：' + (result.error || '请稍后重试'));
      }
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请稍后重试');
    }
  };

  // 打开内容编辑窗口
  const openSectionModal = (section: WebsiteSection) => {
    setSelectedSection(section);
    setSectionEditData({
      sectionTitle: section.sectionTitle,
      sectionDescription: section.sectionDescription || '',
      items: JSON.stringify(section.items, null, 2),
      isActive: section.isActive,
    });
    setSectionModalOpen(true);
  };

  // 保存内容编辑
  const handleSaveSection = async () => {
    if (!selectedSection) return;

    setUpdatingSection(true);
    try {
      let parsedItems;
      try {
        parsedItems = JSON.parse(sectionEditData.items);
      } catch (error) {
        alert('JSON 格式错误，请检查语法');
        setUpdatingSection(false);
        return;
      }

      const response = await fetch(`/api/website-sections/${selectedSection.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sectionTitle: sectionEditData.sectionTitle,
          sectionDescription: sectionEditData.sectionDescription,
          items: parsedItems,
          isActive: sectionEditData.isActive,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert('更新成功');
        setSectionModalOpen(false);
        loadWebsiteSections();
      } else {
        alert('更新失败：' + (result.error || '请稍后重试'));
      }
    } catch (error) {
      console.error('更新失败:', error);
      alert('更新失败，请稍后重试');
    } finally {
      setUpdatingSection(false);
    }
  };

  // 搜索
  const handleSearch = () => {
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* 顶部装饰条 */}
      <div className="h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 标题 */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">管理平台</h1>
          </div>
          <p className="text-slate-200 font-medium">查看和管理咨询记录、网站内容</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-slate-900/90 border-2 border-slate-700 p-1">
            <TabsTrigger
              value="consultations"
              className="!text-slate-300 hover:!text-white data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 !font-medium"
            >
              <Edit className="w-4 h-4 mr-2" />
              咨询管理
            </TabsTrigger>
            <TabsTrigger
              value="content"
              className="!text-slate-300 hover:!text-white data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 !font-medium"
            >
              <Settings className="w-4 h-4 mr-2" />
              内容管理
            </TabsTrigger>
            <TabsTrigger
              value="theme"
              className="!text-slate-300 hover:!text-white data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 !font-medium"
            >
              <Settings className="w-4 h-4 mr-2" />
              主题管理
            </TabsTrigger>
          </TabsList>

          {/* 咨询管理标签页 */}
          <TabsContent value="consultations" className="space-y-6">
            {/* 统计卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-slate-900/90 border-2 border-slate-700 hover:border-cyan-500/60 transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-slate-200 font-semibold">总咨询数</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-white">{statistics.total}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-yellow-500/25 to-yellow-600/15 border-2 border-yellow-500/50 hover:border-yellow-500/70 transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-yellow-100 font-semibold flex items-center gap-2">
                    <Clock className="w-4 h-4" /> 待处理
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-yellow-400">{statistics.pending}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-blue-500/25 to-blue-600/15 border-2 border-blue-500/50 hover:border-blue-500/70 transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-blue-100 font-semibold">处理中</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-blue-400">{statistics.processing}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-500/25 to-green-600/15 border-2 border-green-500/50 hover:border-green-500/70 transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-green-100 font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> 已完成
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-green-400">{statistics.completed}</div>
                </CardContent>
              </Card>
            </div>

            {/* 筛选和搜索 */}
            <Card className="bg-slate-900/90 border-2 border-slate-700">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <Input
                        placeholder="搜索姓名、公司或需求..."
                        value={filters.keyword}
                        onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                        className="bg-slate-900 border-2 border-slate-700 pl-10 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      />
                    </div>
                  </div>
                  <div className="w-full md:w-48">
                    <Select
                      value={filters.status || "all"}
                      onValueChange={(value) => setFilters({ ...filters, status: value === "all" ? "" : value })}
                    >
                      <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white focus:border-cyan-500">
                        <SelectValue placeholder="选择状态" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-2 border-slate-700">
                        <SelectItem value="all">全部状态</SelectItem>
                        <SelectItem value="pending">待处理</SelectItem>
                        <SelectItem value="processing">处理中</SelectItem>
                        <SelectItem value="completed">已完成</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-full md:w-48">
                    <Input
                      placeholder="搜索电话..."
                      value={filters.phone}
                      onChange={(e) => setFilters({ ...filters, phone: e.target.value })}
                      className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                  <Button
                    onClick={handleSearch}
                    className="bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all !text-white !font-semibold"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    搜索
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 数据列表 */}
            <Card className="bg-slate-900/90 border-2 border-slate-700">
              <CardContent className="pt-6">
                {loadingConsultations ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                  </div>
                ) : consultations.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">暂无数据</div>
                ) : (
                  <div className="space-y-4">
                    {consultations.map((consultation) => (
                      <div
                        key={consultation.id}
                        className="bg-slate-900 border-2 border-slate-700 rounded-xl p-5 hover:border-cyan-500/70 hover:bg-slate-900/95 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <h3 className="text-lg font-semibold text-white">{consultation.name}</h3>
                              <Badge className={statusConfig[consultation.status as keyof typeof statusConfig]?.color + " border-2"}>
                                {statusConfig[consultation.status as keyof typeof statusConfig]?.label}
                              </Badge>
                            </div>
                            <div className="text-sm text-slate-200 space-y-2">
                              <p className="flex items-start gap-2">
                                <span className="text-slate-400 flex-shrink-0">📞</span>
                                <span className="text-white">{consultation.phone}</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="text-slate-400 flex-shrink-0">🏢</span>
                                <span className="text-white">{consultation.company}</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="text-slate-400 flex-shrink-0">📝</span>
                                <span className="text-white">{consultation.requirement}</span>
                              </p>
                              {consultation.remark && (
                                <p className="mt-3 pt-3 border-t border-slate-700 text-slate-200 flex items-start gap-2">
                                  <span className="text-slate-400 flex-shrink-0">💬</span>
                                  <span className="text-white">备注：{consultation.remark}</span>
                                </p>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-3">
                              提交时间：{new Date(consultation.createdAt).toLocaleString('zh-CN')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditModal(consultation)}
                              className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(consultation.id)}
                              className="!bg-red-100 border-2 border-red-300 !text-red-900 hover:!bg-red-200 hover:!border-red-600 hover:!text-red-900 !font-semibold transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 分页 */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      上一页
                    </Button>
                    <span className="text-slate-200 font-medium px-4">
                      第 {page} 页 / 共 {totalPages} 页
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                    >
                      下一页
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 内容管理标签页 */}
          <TabsContent value="content" className="space-y-6">
            <Card className="bg-slate-900/90 border-2 border-slate-700">
              <CardContent className="pt-6">
                {loadingSections ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {websiteSections.map((section) => (
                      <div
                        key={section.id}
                        className="bg-slate-900 border-2 border-slate-700 rounded-xl p-5 hover:border-cyan-500/70 hover:bg-slate-900/95 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3 flex-wrap">
                              <h3 className="text-lg font-semibold text-white">{section.sectionTitle}</h3>
                              <Badge variant={section.isActive ? "default" : "secondary"} className={section.isActive ? "bg-green-500/30 text-green-200 border-2 border-green-500/50" : "bg-slate-800 text-slate-300 border-2 border-slate-700"}>
                                {section.isActive ? '✓ 启用' : '✗ 禁用'}
                              </Badge>
                              <Badge variant="outline" className="border-2 border-cyan-500/50 text-cyan-200">
                                {sectionLabels[section.sectionKey as keyof typeof sectionLabels] || section.sectionKey}
                              </Badge>
                            </div>
                            {section.sectionDescription && (
                              <p className="text-slate-200 mb-2">{section.sectionDescription}</p>
                            )}
                            <p className="text-sm text-slate-300">
                              包含 <span className="font-semibold text-white">{Array.isArray(section.items) ? section.items.length : 0}</span> 项内容
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openSectionModal(section)}
                            className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            编辑内容
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 主题管理标签页 */}
          <TabsContent value="theme" className="space-y-6">
            <Card className="bg-slate-900/90 border-2 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Palette className="w-5 h-5 text-cyan-400" />
                  选择主题样式
                </CardTitle>
                <CardDescription className="text-slate-200">
                  从以下主题中选择，官网将自动应用对应样式
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {themes.map((theme) => {
                    const isActive = currentThemeKey === theme.key;
                    return (
                      <div
                        key={theme.id}
                        onClick={() => !switchingTheme && handleSwitchTheme(theme.key)}
                        className={`
                          cursor-pointer rounded-xl p-6 border-2 transition-all duration-300
                          hover:-translate-y-1 hover:shadow-lg
                          ${isActive ? 'border-cyan-500 shadow-xl shadow-cyan-500/20' : 'border-slate-700 hover:border-cyan-500/50'}
                          ${theme.colors.background}
                        `}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`
                                w-12 h-12 rounded-lg flex items-center justify-center
                                bg-gradient-to-r ${theme.colors.accent.from} ${theme.colors.accent.to}
                                shadow-lg
                              `}
                            >
                              <Palette className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className={`
                                font-semibold text-lg mb-1
                                ${theme.colors.text.primary}
                              `}>
                                {theme.name}
                              </h3>
                              {isActive && (
                                <Badge className="bg-green-500/30 text-green-200 border-2 border-green-500/50 text-xs">
                                  <Check className="w-3 h-3 mr-1" />
                                  当前使用
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <p className={`
                          text-sm mb-4
                          ${theme.colors.text.secondary}
                        `}>
                          {theme.description}
                        </p>
                        <div className="space-y-2">
                          <div className={`
                            h-2 rounded-full w-full
                            ${theme.colors.card}
                          `}></div>
                          <div className={`
                            h-2 rounded-full w-3/4
                            ${theme.colors.card}
                          `}></div>
                          <div className={`
                            h-2 rounded-full w-1/2
                            ${theme.colors.card}
                          `}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* 编辑模态窗 - 咨询 */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="bg-slate-900 border-2 border-slate-700 text-white max-w-md">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">更新咨询状态</DialogTitle>
            <DialogDescription className="text-slate-200">
              更新咨询的处理状态和备注信息
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label className="text-slate-200 font-medium">状态</Label>
              <Select value={editData.status} onValueChange={(value) => setEditData({ ...editData, status: value })}>
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white focus:border-cyan-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-2 border-slate-700">
                  <SelectItem value="pending">待处理</SelectItem>
                  <SelectItem value="processing">处理中</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-200 font-medium">备注</Label>
              <Textarea
                value={editData.remark}
                onChange={(e) => setEditData({ ...editData, remark: e.target.value })}
                placeholder="添加备注信息..."
                rows={4}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none transition-all"
              />
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Button
                variant="outline"
                onClick={() => setEditModalOpen(false)}
                className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
              >
                取消
              </Button>
              <Button
                onClick={handleSaveEdit}
                disabled={updating}
                className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold"
              >
                {updating ? '保存中...' : '保存'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 编辑模态窗 - 内容 */}
      <Dialog open={sectionModalOpen} onOpenChange={setSectionModalOpen}>
        <DialogContent className="bg-slate-900 border-2 border-slate-700 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">编辑网站内容</DialogTitle>
            <DialogDescription className="text-slate-200">
              修改板块标题、描述和内容项（JSON 格式）
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label className="text-slate-200 font-medium">板块标题</Label>
              <Input
                value={sectionEditData.sectionTitle}
                onChange={(e) => setSectionEditData({ ...sectionEditData, sectionTitle: e.target.value })}
                className="bg-slate-900 border-2 border-slate-700 text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-200 font-medium">板块描述</Label>
              <Textarea
                value={sectionEditData.sectionDescription}
                onChange={(e) => setSectionEditData({ ...sectionEditData, sectionDescription: e.target.value })}
                placeholder="板块描述..."
                rows={3}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-200 font-medium">内容项（JSON 格式）</Label>
              <Textarea
                value={sectionEditData.items}
                onChange={(e) => setSectionEditData({ ...sectionEditData, items: e.target.value })}
                placeholder='[{"title": "示例", "desc": "描述"}]'
                rows={15}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 font-mono text-sm focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none transition-all"
              />
              <p className="text-sm text-slate-300 mt-1">
                请输入有效的 JSON 数组格式，包含所有内容项的数据结构
              </p>
            </div>
            <div className="flex items-center gap-3 py-2">
              <input
                type="checkbox"
                id="isActive"
                checked={sectionEditData.isActive}
                onChange={(e) => setSectionEditData({ ...sectionEditData, isActive: e.target.checked })}
                className="w-5 h-5 rounded border-2 border-slate-600 text-cyan-500 focus:ring-cyan-500"
              />
              <Label htmlFor="isActive" className="cursor-pointer text-slate-200">启用此板块</Label>
            </div>
            <div className="flex gap-3 justify-end pt-4 border-t border-slate-800">
              <Button
                variant="outline"
                onClick={() => setSectionModalOpen(false)}
                className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
              >
                取消
              </Button>
              <Button
                onClick={handleSaveSection}
                disabled={updatingSection}
                className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold"
              >
                {updatingSection ? '保存中...' : '保存'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
