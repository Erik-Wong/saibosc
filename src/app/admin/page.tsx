'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, ChevronRight, Search, Edit, Trash2, Clock, CheckCircle2, Loader2, Plus, Settings, Palette, ArrowLeft, Upload, X, LogOut, Users, User } from 'lucide-react';
import { ContentItemEditor } from '@/components/content-item-editor';
import UsersManagement from '@/components/users-management';
import { useAuth } from '@/contexts/auth-context';
import { toast } from 'sonner';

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

interface Partner {
  id: string;
  name: string;
  logo: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Statistics {
  total: number;
  pending: number;
  processing: number;
  completed: number;
}

const statusConfig = {
  pending: { label: '待处理', color: 'bg-yellow-500/40 text-yellow-200 border-yellow-500/60' },
  processing: { label: '处理中', color: 'bg-blue-500/40 text-blue-200 border-blue-500/60' },
  completed: { label: '已完成', color: 'bg-green-500/40 text-green-200 border-green-500/60' },
};

const sectionLabels = {
  advantages: '核心优势',
  features: '核心功能',
  workflow: '使用流程',
  pricing: '订阅方案',
};

export default function AdminPage() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    if (!confirm('确定要退出登录吗？')) {
      return;
    }

    await logout();
    toast.success('已退出登录');
    window.location.href = '/admin/login';
  };

  const [activeTab, setActiveTab] = useState('consultations');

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
    isActive: true,
  });
  const [updatingSection, setUpdatingSection] = useState(false);

  // 内容项编辑状态
  const [selectedSectionForItems, setSelectedSectionForItems] = useState<WebsiteSection | null>(null);
  const [selectedContentItem, setSelectedContentItem] = useState<any | null>(null);
  const [contentItemModalOpen, setContentItemModalOpen] = useState(false);
  const [updatingContentItem, setUpdatingContentItem] = useState(false);

  // 合作品牌数据状态
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loadingPartners, setLoadingPartners] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerEditData, setPartnerEditData] = useState({
    name: '',
    logo: '',
    displayOrder: 0,
    isActive: true,
  });
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [updatingPartner, setUpdatingPartner] = useState(false);

  // 主题管理状态
  const [homepageTheme, setHomepageTheme] = useState<'dark' | 'light'>('dark');
  const [loadingTheme, setLoadingTheme] = useState(false);

  // 通知管理状态
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // 加载咨询列表
  const loadConsultations = useCallback(async () => {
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
        setConsultations(result.data || []);
        setTotal(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
      } else {
        console.error('加载失败:', result.error);
        setConsultations([]);
      }
    } catch (error) {
      console.error('加载失败:', error);
      setConsultations([]);
    } finally {
      setLoadingConsultations(false);
    }
  }, [page, filters.status, filters.phone, filters.keyword]);

  // 加载统计数据
  const loadStatistics = useCallback(async () => {
    try {
      const response = await fetch('/api/consultations/statistics');
      const result = await response.json();
      if (result.success) {
        setStatistics(result.data);
      }
    } catch (error) {
      console.error('加载统计失败:', error);
    }
  }, []);

  // 加载网站内容
  const loadWebsiteSections = useCallback(async () => {
    setLoadingSections(true);
    try {
      const response = await fetch('/api/website-sections');
      const result = await response.json();
      if (result.success) {
        setWebsiteSections(result.data || []);
      } else {
        console.error('加载网站内容失败:', result.error);
        setWebsiteSections([]);
      }
    } catch (error) {
      console.error('加载网站内容失败:', error);
      setWebsiteSections([]);
    } finally {
      setLoadingSections(false);
    }
  }, []);

  // 加载咨询和统计数据（依赖于 page 和 filters）
  useEffect(() => {
    loadConsultations();
    loadStatistics();
  }, [loadConsultations, loadStatistics]);

  // 加载网站内容（只在组件挂载时加载一次）
  useEffect(() => {
    loadWebsiteSections();
  }, [loadWebsiteSections]);

  // 加载主题设置
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const response = await fetch('/api/theme-settings');
        if (response.ok) {
          const result = await response.json();
          setHomepageTheme(result.data.theme || 'dark');
        }
      } catch (error) {
        console.error('加载主题设置失败:', error);
      }
    };
    loadTheme();

    // 检查并初始化数据库
    const checkAndInitDatabase = async () => {
      try {
        const response = await fetch('/api/database/init');
        const result = await response.json();
        if (result.success && !result.data.initialized) {
          console.log('数据库未初始化，开始初始化...');
          // 自动初始化数据库
          const initResponse = await fetch('/api/database/init', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          });
          const initResult = await initResponse.json();
          if (initResult.success) {
            console.log('数据库自动初始化成功');
          } else {
            console.error('数据库自动初始化失败:', initResult.error);
          }
        } else if (result.success && result.data.initialized) {
          console.log('数据库已初始化');
        }
      } catch (error) {
        console.error('检查数据库状态失败:', error);
      }
    };
    checkAndInitDatabase();
  }, []);

  // 加载合作品牌（只在组件挂载时加载一次）
  useEffect(() => {
    loadPartners();
  }, []);

  // 加载未读通知数量
  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const response = await fetch('/api/notifications/unread-count');
        if (response.ok) {
          const result = await response.json();
          setUnreadCount(result.data || 0);
        }
      } catch (error) {
        console.error('加载未读通知数量失败:', error);
      }
    };
    loadUnreadCount();

    // 每30秒刷新一次未读通知数量
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // 加载通知列表
  const loadNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const response = await fetch('/api/notifications?limit=50');
      const result = await response.json();
      if (result.success) {
        setNotifications(result.data || []);
      }
    } catch (error) {
      console.error('加载通知列表失败:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // 标记通知为已读
  const markNotificationAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}/read`, {
        method: 'POST',
      });
      if (response.ok) {
        setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
        setUnreadCount(Math.max(0, unreadCount - 1));
      }
    } catch (error) {
      console.error('标记通知失败:', error);
    }
  };

  // 标记所有通知为已读
  const markAllNotificationsAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/mark-all-read', {
        method: 'POST',
      });
      if (response.ok) {
        setNotifications(notifications.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('标记所有通知失败:', error);
    }
  };

  // 删除通知
  const deleteNotification = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setNotifications(notifications.filter(n => n.id !== id));
        // 如果删除的是未读通知，减少未读数量
        const notification = notifications.find(n => n.id === id);
        if (notification && !notification.isRead) {
          setUnreadCount(Math.max(0, unreadCount - 1));
        }
      }
    } catch (error) {
      console.error('删除通知失败:', error);
    }
  };

  // 切换主页主题
  const handleThemeChange = async (newTheme: 'dark' | 'light') => {
    setLoadingTheme(true);
    try {
      const response = await fetch('/api/theme-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ theme: newTheme }),
      });

      if (response.ok) {
        const result = await response.json();
        setHomepageTheme(result.data.theme);
        // 同时更新 localStorage，使主页能够立即使用新主题
        localStorage.setItem('theme', newTheme);
        // 触发自定义事件，通知主页主题已变化
        window.dispatchEvent(new CustomEvent('theme-change', { detail: { theme: newTheme } }));
      }
    } catch (error) {
      console.error('设置主题失败:', error);
    } finally {
      setLoadingTheme(false);
    }
  };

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
      isActive: section.isActive,
    });
    setSectionModalOpen(true);
  };

  // 保存内容编辑
  const handleSaveSection = async () => {
    if (!selectedSection) return;

    setUpdatingSection(true);
    try {
      const response = await fetch(`/api/website-sections/${selectedSection.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sectionTitle: sectionEditData.sectionTitle,
          sectionDescription: sectionEditData.sectionDescription,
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

  // 打开板块内容项管理
  const openSectionItems = (section: WebsiteSection) => {
    setSelectedSectionForItems(section);
  };

  // 返回板块列表
  const closeSectionItems = () => {
    setSelectedSectionForItems(null);
  };

  // 打开内容项编辑器
  const openContentItemEditor = (item: any | null = null) => {
    setSelectedContentItem(item);
    setContentItemModalOpen(true);
  };

  // 保存内容项
  const handleSaveContentItem = async (itemData: any) => {
    if (!selectedSectionForItems) return;

    setUpdatingContentItem(true);
    try {
      const items = selectedSectionForItems.items || [];

      if (selectedContentItem) {
        // 更新现有内容项
        const index = items.findIndex(i => i === selectedContentItem);
        if (index !== -1) {
          items[index] = itemData;
        }
      } else {
        // 添加新内容项
        items.push(itemData);
      }

      const response = await fetch(`/api/website-sections/${selectedSectionForItems.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert(selectedContentItem ? '更新成功' : '添加成功');
        setContentItemModalOpen(false);
        loadWebsiteSections();
        // 更新选中的板块
        const updatedSection = result.data;
        setSelectedSectionForItems(updatedSection);
      } else {
        alert(result.error || '操作失败，请稍后重试');
      }
    } catch (error) {
      console.error('操作失败:', error);
      alert('操作失败，请稍后重试');
    } finally {
      setUpdatingContentItem(false);
    }
  };

  // 删除内容项
  const handleDeleteContentItem = async (item: any) => {
    if (!selectedSectionForItems) return;
    if (!confirm('确定要删除这个内容项吗？')) return;

    try {
      const items = selectedSectionForItems.items || [];
      const newItems = items.filter(i => i !== item);

      const response = await fetch(`/api/website-sections/${selectedSectionForItems.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: newItems,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert('删除成功');
        loadWebsiteSections();
        // 更新选中的板块
        const updatedSection = result.data;
        setSelectedSectionForItems(updatedSection);
      } else {
        alert('删除失败：' + (result.error || '请稍后重试'));
      }
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请稍后重试');
    }
  };

  // 搜索
  const handleSearch = () => {
    setPage(1);
  };

  // 加载合作品牌
  const loadPartners = async () => {
    setLoadingPartners(true);
    try {
      const response = await fetch('/api/partners');
      const result = await response.json();
      if (result.success) {
        setPartners(result.data || []);
      } else {
        console.error('加载合作品牌失败:', result.error);
        setPartners([]);
      }
    } catch (error) {
      console.error('加载合作品牌失败:', error);
      setPartners([]);
    } finally {
      setLoadingPartners(false);
    }
  };

  // 打开品牌编辑窗口
  const openPartnerModal = (partner: Partner | null = null) => {
    setSelectedPartner(partner);
    if (partner) {
      setPartnerEditData({
        name: partner.name,
        logo: partner.logo || '',
        displayOrder: partner.displayOrder,
        isActive: partner.isActive,
      });
      setLogoPreview(partner.logo || '');
    } else {
      setPartnerEditData({
        name: '',
        logo: '',
        displayOrder: 0,
        isActive: true,
      });
      setLogoPreview('');
    }
    setPartnerModalOpen(true);
  };

  // 保存品牌
  const handleSavePartner = async () => {
    setUpdatingPartner(true);
    try {
      const url = selectedPartner
        ? `/api/partners/${selectedPartner.id}`
        : '/api/partners';
      const method = selectedPartner ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(partnerEditData),
      });

      const result = await response.json();

      if (result.success) {
        alert(selectedPartner ? '更新成功' : '添加成功');
        setPartnerModalOpen(false);
        loadPartners();
      } else {
        alert(result.error || '操作失败，请稍后重试');
      }
    } catch (error) {
      console.error('操作失败:', error);
      alert('操作失败，请稍后重试');
    } finally {
      setUpdatingPartner(false);
    }
  };

  // 上传logo
  const handleLogoUpload = async (file: File) => {
    if (!file) return;

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      alert('只支持 JPG、PNG、WebP、GIF 格式的图片');
      return;
    }

    // 验证文件大小（最大 2MB）
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('图片大小不能超过 2MB');
      return;
    }

    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload/partner-logo', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setPartnerEditData({ ...partnerEditData, logo: result.data.url });
        setLogoPreview(result.data.url);
      } else {
        alert(result.error || '上传失败，请稍后重试');
      }
    } catch (error) {
      console.error('上传logo失败:', error);
      alert('上传失败，请稍后重试');
    } finally {
      setUploadingLogo(false);
    }
  };

  // 删除logo
  const handleLogoRemove = () => {
    setPartnerEditData({ ...partnerEditData, logo: '' });
    setLogoPreview('');
  };

  // 删除品牌
  const handleDeletePartner = async (id: string) => {
    if (!confirm('确定要删除这个合作品牌吗？')) return;
    try {
      const response = await fetch(`/api/partners/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (result.success) {
        alert('删除成功');
        loadPartners();
      } else {
        alert('删除失败：' + (result.error || '请稍后重试'));
      }
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请稍后重试');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* 顶部装饰条 */}
      <div className="h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 标题 */}
        <div className="mb-8 flex justify-between items-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">管理平台</h1>
          </div>
          <div className="flex items-center gap-4">
            {/* 通知图标 */}
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setNotificationPanelOpen(!notificationPanelOpen);
                  if (!notificationPanelOpen) {
                    loadNotifications();
                  }
                }}
                className="bg-slate-800/50 border-2 border-slate-700 text-slate-300 hover:bg-slate-700/50 hover:text-slate-200 relative"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Button>

              {/* 通知面板 */}
              {notificationPanelOpen && (
                <div className="absolute right-0 top-full mt-2 w-96 bg-slate-900 border-2 border-slate-700 rounded-xl shadow-2xl z-50 max-h-96 overflow-hidden">
                  <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-white font-semibold">通知</h3>
                    <div className="flex gap-2">
                      {unreadCount > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={markAllNotificationsAsRead}
                          className="!text-xs !bg-slate-800 !border-slate-600 !text-slate-300 hover:!bg-slate-700"
                        >
                          全部已读
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNotificationPanelOpen(false)}
                        className="!text-xs !bg-slate-800 !border-slate-600 !text-slate-300 hover:!bg-slate-700"
                      >
                        关闭
                      </Button>
                    </div>
                  </div>
                  <div className="overflow-y-auto max-h-72 scrollbar-gutter">
                    {loadingNotifications ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-cyan-500" />
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-sm">
                        暂无通知
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-700">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 hover:bg-slate-800/50 cursor-pointer transition-colors ${
                              !notification.isRead ? 'bg-slate-800/30' : ''
                            }`}
                            onClick={() => markNotificationAsRead(notification.id)}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  {!notification.isRead && (
                                    <span className="w-2 h-2 bg-cyan-500 rounded-full" />
                                  )}
                                  <h4 className={`text-sm font-medium ${!notification.isRead ? 'text-white' : 'text-slate-300'}`}>
                                    {notification.title}
                                  </h4>
                                </div>
                                <p className="text-xs text-slate-400 whitespace-pre-line">{notification.content}</p>
                                <p className="text-xs text-slate-500 mt-2">
                                  {new Date(notification.createdAt).toLocaleString('zh-CN')}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
                                className="!h-6 !w-6 !p-0 !text-slate-500 hover:!text-red-400 hover:!bg-red-600/10"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-slate-400">
              <User className="w-4 h-4" />
              <span className="text-sm">{user?.username}</span>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="bg-red-600/20 border-red-600/60 text-red-400 hover:bg-red-600/30 hover:text-red-300"
            >
              <LogOut className="w-4 h-4 mr-2" />
              退出登录
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-slate-900 border-2 border-slate-700 p-1 shadow-lg">
            <TabsTrigger
              value="consultations"
              className="!text-white opacity-80 hover:!opacity-100 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:opacity-100 transition-all duration-300 !font-semibold"
            >
              <Edit className="w-4 h-4 mr-2" />
              咨询管理
            </TabsTrigger>
            <TabsTrigger
              value="content"
              className="!text-white opacity-80 hover:!opacity-100 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:opacity-100 transition-all duration-300 !font-semibold"
            >
              <Settings className="w-4 h-4 mr-2" />
              内容管理
            </TabsTrigger>
            <TabsTrigger
              value="theme"
              className="!text-white opacity-80 hover:!opacity-100 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:opacity-100 transition-all duration-300 !font-semibold"
            >
              <Palette className="w-4 h-4 mr-2" />
              主题管理
            </TabsTrigger>
            <TabsTrigger
              value="partners"
              className="!text-white opacity-80 hover:!opacity-100 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:opacity-100 transition-all duration-300 !font-semibold"
            >
              <Settings className="w-4 h-4 mr-2" />
              合作品牌
            </TabsTrigger>
            <TabsTrigger
              value="database"
              className="!text-white opacity-80 hover:!opacity-100 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:opacity-100 transition-all duration-300 !font-semibold"
            >
              <Settings className="w-4 h-4 mr-2" />
              数据管理
            </TabsTrigger>
            <TabsTrigger
              value="users"
              className="!text-white opacity-80 hover:!opacity-100 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:opacity-100 transition-all duration-300 !font-semibold"
            >
              <Users className="w-4 h-4 mr-2" />
              用户管理
            </TabsTrigger>
          </TabsList>

          {/* 咨询管理标签页 */}
          <TabsContent value="consultations" className="space-y-6">
            {/* 统计卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-slate-900 border-2 border-slate-700 hover:border-cyan-500 transition-all duration-300 hover:-translate-y-1 shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-white font-semibold opacity-90">总咨询数</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-white">{statistics.total}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-yellow-600/30 to-yellow-700/20 border-2 border-yellow-500/70 hover:border-yellow-500 transition-all duration-300 hover:-translate-y-1 shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-yellow-100 font-semibold flex items-center gap-2">
                    <Clock className="w-4 h-4" /> 待处理
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-yellow-400">{statistics.pending}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-blue-600/30 to-blue-700/20 border-2 border-blue-500/70 hover:border-blue-500 transition-all duration-300 hover:-translate-y-1 shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-blue-100 font-semibold">处理中</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-blue-400">{statistics.processing}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-600/30 to-green-700/20 border-2 border-green-500/70 hover:border-green-500 transition-all duration-300 hover:-translate-y-1 shadow-xl">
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
            <Card className="bg-slate-900 border-2 border-slate-700 shadow-xl">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white opacity-50 w-4 h-4" />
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
            <Card className="bg-slate-900 border-2 border-slate-700 shadow-xl">
              <CardContent className="pt-6">
                {loadingConsultations ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                  </div>
                ) : consultations.length === 0 ? (
                  <div className="text-center py-12 text-white opacity-70 font-medium">暂无数据</div>
                ) : (
                  <div className="space-y-4">
                    {consultations.map((consultation) => (
                      <div
                        key={consultation.id}
                        className="bg-slate-900 border-2 border-slate-700 rounded-xl p-5 hover:border-cyan-500 hover:bg-slate-900/95 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <h3 className="text-lg font-semibold text-white">{consultation.name}</h3>
                              <Badge className={statusConfig[consultation.status as keyof typeof statusConfig]?.color + " border-2 !font-medium"}>
                                {statusConfig[consultation.status as keyof typeof statusConfig]?.label}
                              </Badge>
                            </div>
                            <div className="text-sm space-y-2">
                              <p className="flex items-start gap-2">
                                <span className="text-white opacity-50 flex-shrink-0">📞</span>
                                <span className="text-white">{consultation.phone}</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="text-white opacity-50 flex-shrink-0">🏢</span>
                                <span className="text-white">{consultation.company}</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="text-white opacity-50 flex-shrink-0">📝</span>
                                <span className="text-white">{consultation.requirement}</span>
                              </p>
                              {consultation.remark && (
                                <p className="mt-3 pt-3 border-t border-slate-700 text-white opacity-90 flex items-start gap-2">
                                  <span className="text-white opacity-50 flex-shrink-0">💬</span>
                                  <span className="text-white">备注：{consultation.remark}</span>
                                </p>
                              )}
                            </div>
                            <p className="text-xs text-white opacity-60 mt-3 font-medium">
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
                    <span className="text-white opacity-90 font-medium px-4">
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
            {!selectedSectionForItems ? (
              // 板块列表视图
              <Card className="bg-slate-900 border-2 border-slate-700 shadow-xl">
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
                          className="bg-slate-900 border-2 border-slate-700 rounded-xl p-5 hover:border-cyan-500 hover:bg-slate-900/95 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                        >
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3 flex-wrap">
                                <h3 className="text-lg font-semibold text-white">{section.sectionTitle}</h3>
                                <Badge variant={section.isActive ? "default" : "secondary"} className={section.isActive ? "bg-green-500/40 text-green-100 border-2 border-green-500/70 !font-medium" : "bg-slate-900 text-white opacity-70 border-2 border-slate-700 !font-medium"}>
                                  {section.isActive ? '✓ 启用' : '✗ 禁用'}
                                </Badge>
                                <Badge variant="outline" className="border-2 border-cyan-500/70 text-cyan-100 !font-medium">
                                  {sectionLabels[section.sectionKey as keyof typeof sectionLabels] || section.sectionKey}
                                </Badge>
                              </div>
                              {section.sectionDescription && (
                                <p className="text-white opacity-90 mb-2">{section.sectionDescription}</p>
                              )}
                              <p className="text-sm text-white opacity-80">
                                包含 <span className="font-semibold text-white">{Array.isArray(section.items) ? section.items.length : 0}</span> 项内容
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openSectionModal(section)}
                                className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                编辑板块
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openSectionItems(section)}
                                className="!bg-gradient-to-r from-cyan-600 to-blue-700 border-0 hover:from-cyan-500 hover:to-blue-600 !text-white !font-semibold transition-all"
                              >
                                <Settings className="w-4 h-4 mr-2" />
                                管理内容
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              // 内容项列表视图
              <div className="space-y-6">
                {/* 返回按钮和标题 */}
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={closeSectionItems}
                    className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    返回列表
                  </Button>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedSectionForItems.sectionTitle}</h2>
                    <p className="text-slate-400 mt-1">{selectedSectionForItems.sectionDescription}</p>
                  </div>
                  <Button
                    onClick={() => openContentItemEditor()}
                    className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold ml-auto"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    添加内容项
                  </Button>
                </div>

                {/* 内容项列表 */}
                {selectedSectionForItems.items && selectedSectionForItems.items.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {selectedSectionForItems.items.map((item: any, index: number) => (
                      <div
                        key={index}
                        className="bg-slate-900 border-2 border-slate-700 rounded-xl p-5 hover:border-cyan-500 hover:bg-slate-900/95 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-white mb-2">
                              {item.title || item.step || `项目 ${index + 1}`}
                            </h4>
                            {item.desc && (
                              <p className="text-white opacity-80 text-sm">{item.desc}</p>
                            )}
                            {item.description && (
                              <p className="text-white opacity-80 text-sm">{item.description}</p>
                            )}
                          </div>
                          <div className="flex gap-2 ml-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openContentItemEditor(item)}
                              className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteContentItem(item)}
                              className="!bg-red-100 border-2 border-red-300 !text-red-900 hover:!bg-red-200 hover:!border-red-600 hover:!text-red-900 !font-semibold transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        {/* 显示额外信息 */}
                        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-800">
                          {item.icon && (
                            <Badge variant="outline" className="border-2 border-slate-700 text-slate-300 text-xs">
                              图标: {item.icon}
                            </Badge>
                          )}
                          {item.color && (
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full bg-${item.color}-500`} style={{ backgroundColor: item.color }} />
                              <span className="text-xs text-slate-400">{item.color}</span>
                            </div>
                          )}
                          {item.price && (
                            <Badge variant="outline" className="border-2 border-cyan-500/70 text-cyan-100 text-xs">
                              ¥{item.price}{item.unit}
                            </Badge>
                          )}
                          {item.step && (
                            <Badge variant="outline" className="border-2 border-purple-500/70 text-purple-100 text-xs">
                              步骤 {item.step}
                            </Badge>
                          )}
                          {item.isRecommended && (
                            <Badge className="bg-gradient-to-r from-cyan-600 to-blue-700 text-white text-xs !font-semibold">
                              推荐
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Card className="bg-slate-900 border-2 border-slate-700 shadow-xl">
                    <CardContent className="pt-12 pb-12">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Settings className="w-8 h-8 text-slate-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">暂无内容项</h3>
                        <p className="text-slate-400 mb-6">点击上方按钮添加第一个内容项</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          {/* 主题管理标签页 */}
          <TabsContent value="theme" className="space-y-6">
            <Card className="bg-slate-900 border-2 border-slate-700 shadow-xl">
              <CardHeader>
                <CardTitle className="text-white text-xl font-bold">官网主题设置</CardTitle>
                <CardDescription className="text-slate-300">
                  控制官网（首页）的亮色/暗色主题显示，不影响管理平台
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  {/* 主题预览和选择 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 深色主题卡片 */}
                    <div
                      className={`relative p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                        homepageTheme === 'dark'
                          ? 'border-cyan-500 bg-slate-900 shadow-[0_0_20px_rgba(6,182,212,0.3)] scale-105'
                          : 'border-slate-700 bg-slate-900/50 hover:border-cyan-500/50'
                      }`}
                      onClick={() => !loadingTheme && handleThemeChange('dark')}
                    >
                      {homepageTheme === 'dark' && (
                        <div className="absolute top-4 right-4 bg-cyan-500 text-white rounded-full p-1">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      )}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-moon text-white">
                            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-white text-lg font-semibold">深色主题</h3>
                          <p className="text-slate-400 text-sm">默认主题，科技感强</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-slate-950 border border-slate-700"></div>
                          <span className="text-slate-300 text-sm">深色背景 (slate-950)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-white"></div>
                          <span className="text-slate-300 text-sm">白色文字</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"></div>
                          <span className="text-slate-300 text-sm">青蓝渐变</span>
                        </div>
                      </div>
                    </div>

                    {/* 亮色主题卡片 */}
                    <div
                      className={`relative p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                        homepageTheme === 'light'
                          ? 'border-cyan-500 bg-slate-50 shadow-[0_0_20px_rgba(6,182,212,0.3)] scale-105'
                          : 'border-slate-700 bg-slate-50/50 hover:border-cyan-500/50'
                      }`}
                      onClick={() => !loadingTheme && handleThemeChange('light')}
                    >
                      {homepageTheme === 'light' && (
                        <div className="absolute top-4 right-4 bg-cyan-500 text-white rounded-full p-1">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      )}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sun text-white">
                            <circle cx="12" cy="12" r="4"></circle>
                            <path d="M12 2v2"></path>
                            <path d="M12 20v2"></path>
                            <path d="m4.93 4.93 1.41 1.41"></path>
                            <path d="m17.66 17.66 1.41 1.41"></path>
                            <path d="M2 12h2"></path>
                            <path d="M20 12h2"></path>
                            <path d="m6.34 17.66-1.41 1.41"></path>
                            <path d="m19.07 4.93-1.41 1.41"></path>
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-slate-900 text-lg font-semibold">亮色主题</h3>
                          <p className="text-slate-600 text-sm">明亮清晰，易读性强</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-slate-50 border border-slate-300"></div>
                          <span className="text-slate-700 text-sm">浅色背景 (slate-50)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-slate-900"></div>
                          <span className="text-slate-700 text-sm">深色文字</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600"></div>
                          <span className="text-slate-700 text-sm">蓝青渐变</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 当前状态说明 */}
                  <div className={`p-4 rounded-xl border ${
                    homepageTheme === 'dark'
                      ? 'bg-slate-900 border-slate-700'
                      : 'bg-slate-100 border-slate-300'
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        homepageTheme === 'dark'
                          ? 'bg-cyan-500/20'
                          : 'bg-blue-500/20'
                      }`}>
                        {homepageTheme === 'dark' ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-moon text-cyan-400">
                            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sun text-blue-600">
                            <circle cx="12" cy="12" r="4"></circle>
                            <path d="M12 2v2"></path>
                            <path d="M12 20v2"></path>
                            <path d="m4.93 4.93 1.41 1.41"></path>
                            <path d="m17.66 17.66 1.41 1.41"></path>
                            <path d="M2 12h2"></path>
                            <path d="M20 12h2"></path>
                            <path d="m6.34 17.66-1.41 1.41"></path>
                            <path d="m19.07 4.93-1.41 1.41"></path>
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-semibold mb-1 ${
                          homepageTheme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}>
                          当前官网主题：{homepageTheme === 'dark' ? '深色主题' : '亮色主题'}
                        </h4>
                        <p className={`text-sm ${
                          homepageTheme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                        }`}>
                          {homepageTheme === 'dark'
                            ? '官网当前显示为深色主题，具有科技感和现代感的视觉效果。'
                            : '官网当前显示为亮色主题，提供明亮清晰的阅读体验。'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 快速切换按钮 */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Clock className="w-4 h-4" />
                      <span>最后更新：实时</span>
                    </div>
                    <Button
                      onClick={() => handleThemeChange(homepageTheme === 'dark' ? 'light' : 'dark')}
                      disabled={loadingTheme}
                      className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold"
                    >
                      {loadingTheme ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          切换中...
                        </>
                      ) : (
                        <>
                          {homepageTheme === 'dark' ? (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sun mr-2">
                                <circle cx="12" cy="12" r="4"></circle>
                                <path d="M12 2v2"></path>
                                <path d="M12 20v2"></path>
                                <path d="m4.93 4.93 1.41 1.41"></path>
                                <path d="m17.66 17.66 1.41 1.41"></path>
                                <path d="M2 12h2"></path>
                                <path d="M20 12h2"></path>
                                <path d="m6.34 17.66-1.41 1.41"></path>
                                <path d="m19.07 4.93-1.41 1.41"></path>
                              </svg>
                              切换到亮色
                            </>
                          ) : (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-moon mr-2">
                                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
                              </svg>
                              切换到深色
                            </>
                          )}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 合作品牌标签页 */}
          <TabsContent value="partners" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">合作品牌管理</h2>
                <p className="text-slate-400 mt-1">管理官网展示的合作品牌信息</p>
              </div>
              <Button
                onClick={() => setPartnerModalOpen(true)}
                className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold"
              >
                <Plus className="w-4 h-4 mr-2" />
                添加品牌
              </Button>
            </div>

            <Card className="bg-slate-900 border-2 border-slate-700 shadow-xl">
              <CardContent className="pt-6">
                {loadingPartners ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                  </div>
                ) : partners.length === 0 ? (
                  <div className="text-center py-12 text-white opacity-70 font-medium">
                    暂无合作品牌，点击上方按钮添加
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {partners.map((partner) => (
                      <div
                        key={partner.id}
                        className={`bg-slate-900 border-2 rounded-xl p-6 hover:bg-slate-900/95 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                          partner.isActive
                            ? 'border-slate-700 hover:border-cyan-500'
                            : 'border-slate-800 opacity-60 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-4">
                          {partner.logo ? (
                            // 显示logo图片
                            <img
                              src={partner.logo}
                              alt={partner.name}
                              className="w-16 h-16 object-contain rounded-xl p-1 bg-slate-800 border-2 border-slate-700"
                            />
                          ) : (
                            // 无logo显示占位符
                            <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center border-2 border-slate-700">
                              <span className="text-2xl font-bold text-slate-500">
                                {partner.name.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openPartnerModal(partner)}
                              className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeletePartner(partner.id)}
                              className="!bg-red-100 border-2 border-red-300 !text-red-900 hover:!bg-red-200 hover:!border-red-600 hover:!text-red-900 !font-semibold transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{partner.name}</h3>
                        <div className="flex items-center gap-2 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            partner.isActive
                              ? 'bg-green-500/20 text-green-400 border border-green-500/60'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {partner.isActive ? '已启用' : '已禁用'}
                          </span>
                          <span className="text-slate-400">排序: {partner.displayOrder}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 数据管理标签页 */}
          <TabsContent value="database" className="space-y-6">
            <Card className="bg-slate-900 border-2 border-slate-700 shadow-xl">
              <CardHeader>
                <CardTitle className="text-white text-xl font-bold">数据库管理</CardTitle>
                <CardDescription className="text-slate-300">
                  初始化、备份和恢复数据库数据
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  {/* 数据库状态 */}
                  <div className="p-6 rounded-xl bg-slate-900 border-2 border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-cyan-400" />
                      数据库状态
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-slate-800 rounded-lg p-4">
                        <div className="text-slate-400 text-sm mb-1">网站板块</div>
                        <div className="text-2xl font-bold text-white">{websiteSections.length}</div>
                      </div>
                      <div className="bg-slate-800 rounded-lg p-4">
                        <div className="text-slate-400 text-sm mb-1">咨询记录</div>
                        <div className="text-2xl font-bold text-white">{total}</div>
                      </div>
                      <div className="bg-slate-800 rounded-lg p-4">
                        <div className="text-slate-400 text-sm mb-1">主题设置</div>
                        <div className="text-2xl font-bold text-white">{homepageTheme}</div>
                      </div>
                    </div>
                  </div>

                  {/* 数据库操作 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 初始化数据库 */}
                    <Card className="bg-slate-800 border-2 border-slate-700 hover:border-cyan-500 transition-all duration-300">
                      <CardHeader>
                        <CardTitle className="text-white text-lg font-bold">初始化数据库</CardTitle>
                        <CardDescription className="text-slate-400">
                          创建默认的网站板块和主题设置
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-300 text-sm mb-4">
                          如果数据库为空或数据丢失，可以执行初始化操作来恢复默认数据。
                        </p>
                        <Button
                          onClick={async () => {
                            if (!confirm('确定要初始化数据库吗？这会创建默认数据。')) return;
                            try {
                              const response = await fetch('/api/database/init', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({}),
                              });
                              const result = await response.json();
                              if (result.success) {
                                alert('数据库初始化成功！');
                                loadWebsiteSections();
                                window.location.reload();
                              } else {
                                alert('初始化失败：' + result.error);
                              }
                            } catch (error) {
                              alert('初始化失败，请稍后重试');
                            }
                          }}
                          className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold w-full"
                        >
                          初始化数据库
                        </Button>
                      </CardContent>
                    </Card>

                    {/* 修复 partners 表 */}
                    <Card className="bg-slate-800 border-2 border-slate-700 hover:border-purple-500 transition-all duration-300">
                      <CardHeader>
                        <CardTitle className="text-white text-lg font-bold">修复 partners 表</CardTitle>
                        <CardDescription className="text-slate-400">
                          创建缺失的 partners 表并添加示例数据
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-300 text-sm mb-4">
                          如果遇到 "relation \"partners\" does not exist" 错误，请点击此按钮修复。
                        </p>
                        <Button
                          onClick={async () => {
                            if (!confirm('确定要修复 partners 表吗？这会创建表并添加示例数据。')) return;
                            try {
                              const response = await fetch('/api/database/create-partners-table', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                              });
                              const result = await response.json();
                              if (result.success) {
                                alert(`修复成功！partners 表已创建，包含 ${result.data.count} 条数据`);
                                loadPartners();
                              } else {
                                alert('修复失败：' + result.error);
                              }
                            } catch (error) {
                              alert('修复失败，请稍后重试');
                            }
                          }}
                          className="!bg-gradient-to-r from-purple-600 to-pink-700 hover:!from-purple-500 hover:!to-pink-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold w-full"
                        >
                          修复 partners 表
                        </Button>
                      </CardContent>
                    </Card>

                    {/* 导出数据 */}
                    <Card className="bg-slate-800 border-2 border-slate-700 hover:border-cyan-500 transition-all duration-300">
                      <CardHeader>
                        <CardTitle className="text-white text-lg font-bold">导出数据</CardTitle>
                        <CardDescription className="text-slate-400">
                          备份所有数据库数据到 JSON 文件
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-300 text-sm mb-4">
                          导出所有网站板块、咨询记录和主题设置，用于备份或迁移。
                        </p>
                        <Button
                          onClick={async () => {
                            try {
                              const response = await fetch('/api/database/export');
                              const result = await response.json();
                              if (result.success) {
                                const dataStr = JSON.stringify(result.data, null, 2);
                                const blob = new Blob([dataStr], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `database-backup-${new Date().toISOString().split('T')[0]}.json`;
                                a.click();
                                URL.revokeObjectURL(url);
                              } else {
                                alert('导出失败：' + result.error);
                              }
                            } catch (error) {
                              alert('导出失败，请稍后重试');
                            }
                          }}
                          className="!bg-gradient-to-r from-green-600 to-emerald-700 hover:!from-green-500 hover:!to-emerald-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold w-full"
                        >
                          导出数据
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  {/* 导入数据 */}
                  <Card className="bg-slate-800 border-2 border-slate-700 hover:border-cyan-500 transition-all duration-300">
                    <CardHeader>
                      <CardTitle className="text-white text-lg font-bold">导入数据</CardTitle>
                      <CardDescription className="text-slate-400">
                        从 JSON 文件恢复数据库数据
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-300 text-sm mb-4">
                        上传之前导出的 JSON 文件，恢复数据库内容。注意：导入会更新已存在的数据。
                      </p>
                      <input
                        type="file"
                        accept=".json"
                        id="importFile"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          try {
                            const text = await file.text();
                            const data = JSON.parse(text);
                            const response = await fetch('/api/database/import', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(data),
                            });
                            const result = await response.json();
                            if (result.success) {
                              alert(result.message);
                              loadWebsiteSections();
                              loadConsultations();
                            } else {
                              alert('导入失败：' + result.error);
                            }
                          } catch (error) {
                            alert('导入失败，请检查文件格式');
                          }
                          e.target.value = '';
                        }}
                      />
                      <Button
                        onClick={() => document.getElementById('importFile')?.click()}
                        className="!bg-gradient-to-r from-blue-600 to-indigo-700 hover:!from-blue-500 hover:!to-indigo-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold w-full"
                      >
                        选择文件并导入
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 用户管理标签页 */}
          <TabsContent value="users" className="space-y-6">
            <UsersManagement />
          </TabsContent>
        </Tabs>
      </div>

      {/* 编辑模态窗 - 咨询 */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="bg-slate-900 border-2 border-slate-700 text-white max-w-md shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">更新咨询状态</DialogTitle>
            <DialogDescription className="text-white opacity-90">
              更新咨询的处理状态和备注信息
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">状态</Label>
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
              <Label className="text-white opacity-90 font-medium">备注</Label>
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
        <DialogContent className="bg-slate-900 border-2 border-slate-700 text-white max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">编辑板块信息</DialogTitle>
            <DialogDescription className="text-white opacity-90">
              修改板块标题、描述和启用状态。内容项请在"管理内容"中编辑。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">板块标题</Label>
              <Input
                value={sectionEditData.sectionTitle}
                onChange={(e) => setSectionEditData({ ...sectionEditData, sectionTitle: e.target.value })}
                className="bg-slate-900 border-2 border-slate-700 text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">板块描述</Label>
              <Textarea
                value={sectionEditData.sectionDescription}
                onChange={(e) => setSectionEditData({ ...sectionEditData, sectionDescription: e.target.value })}
                placeholder="板块描述..."
                rows={3}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none transition-all"
              />
            </div>
            <div className="flex items-center gap-3 py-2">
              <input
                type="checkbox"
                id="isActive"
                checked={sectionEditData.isActive}
                onChange={(e) => setSectionEditData({ ...sectionEditData, isActive: e.target.checked })}
                className="w-5 h-5 rounded border-2 border-slate-600 text-cyan-500 focus:ring-cyan-500"
              />
              <Label htmlFor="isActive" className="cursor-pointer text-white opacity-90">启用此板块</Label>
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

      {/* 内容项编辑器 */}
      <ContentItemEditor
        open={contentItemModalOpen}
        onClose={() => setContentItemModalOpen(false)}
        onSave={handleSaveContentItem}
        sectionKey={selectedSectionForItems?.sectionKey || ''}
        item={selectedContentItem}
        loading={updatingContentItem}
      />

      {/* 编辑模态窗 - 合作品牌 */}
      <Dialog open={partnerModalOpen} onOpenChange={setPartnerModalOpen}>
        <DialogContent className="bg-slate-900 border-2 border-slate-700 text-white max-w-md shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">
              {selectedPartner ? '编辑品牌' : '添加品牌'}
            </DialogTitle>
            <DialogDescription className="text-white opacity-90">
              {selectedPartner ? '修改合作品牌信息' : '添加新的合作品牌'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">品牌名称</Label>
              <Input
                value={partnerEditData.name}
                onChange={(e) => setPartnerEditData({ ...partnerEditData, name: e.target.value })}
                placeholder="输入品牌名称"
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">品牌Logo图片 <span className="text-red-400">*</span></Label>
              <div className="space-y-3">
                {/* Logo预览 */}
                {(logoPreview || partnerEditData.logo) && (
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-slate-600 bg-slate-800 flex items-center justify-center">
                    <img
                      src={logoPreview || partnerEditData.logo}
                      alt="Logo预览"
                      className="w-full h-full object-contain p-1"
                    />
                    <button
                      type="button"
                      onClick={handleLogoRemove}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
                      title="删除Logo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* 上传按钮 */}
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="partnerLogo"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleLogoUpload(file);
                    }}
                    className="hidden"
                    disabled={uploadingLogo}
                  />
                  <Button
                    type="button"
                    onClick={() => document.getElementById('partnerLogo')?.click()}
                    disabled={uploadingLogo}
                    variant="outline"
                    className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
                  >
                    {uploadingLogo ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        上传中...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        上传Logo
                      </>
                    )}
                  </Button>
                  {partnerEditData.logo && (
                    <Button
                      type="button"
                      onClick={handleLogoRemove}
                      variant="outline"
                      className="!bg-red-100 border-2 border-red-300 !text-red-900 hover:!bg-red-200 hover:!border-red-600 hover:!text-red-900 !font-semibold transition-all"
                    >
                      <X className="w-4 h-4 mr-2" />
                      删除
                    </Button>
                  )}
                </div>

                {/* URL输入（备用） */}
                <div className="relative">
                  <Input
                    value={partnerEditData.logo || ''}
                    onChange={(e) => {
                      setPartnerEditData({ ...partnerEditData, logo: e.target.value });
                      setLogoPreview(e.target.value);
                    }}
                    placeholder="或输入Logo图片URL"
                    className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all pr-20"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500">URL</span>
                </div>
              </div>
              <p className="text-xs text-white opacity-80 mt-1 font-medium">
                请上传品牌Logo图片（支持JPG、PNG、WebP、GIF，最大2MB）
              </p>
            </div>
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">显示顺序</Label>
              <Input
                type="number"
                value={partnerEditData.displayOrder}
                onChange={(e) => setPartnerEditData({ ...partnerEditData, displayOrder: parseInt(e.target.value) || 0 })}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              />
              <p className="text-xs text-white opacity-80 mt-1 font-medium">
                数字越小越靠前显示
              </p>
            </div>
            <div className="flex items-center gap-3 py-2">
              <input
                type="checkbox"
                id="partnerIsActive"
                checked={partnerEditData.isActive}
                onChange={(e) => setPartnerEditData({ ...partnerEditData, isActive: e.target.checked })}
                className="w-5 h-5 rounded border-2 border-slate-600 text-cyan-500 focus:ring-cyan-500"
              />
              <Label htmlFor="partnerIsActive" className="cursor-pointer text-white opacity-90">启用此品牌</Label>
            </div>
            <div className="flex gap-3 justify-end pt-4 border-t border-slate-800">
              <Button
                variant="outline"
                onClick={() => setPartnerModalOpen(false)}
                className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
              >
                取消
              </Button>
              <Button
                onClick={handleSavePartner}
                disabled={updatingPartner}
                className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold"
              >
                {updatingPartner ? '保存中...' : '保存'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
