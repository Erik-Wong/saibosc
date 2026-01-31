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
import { ChevronLeft, ChevronRight, Search, Edit, Trash2, Clock, CheckCircle2, Loader2 } from 'lucide-react';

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

interface Statistics {
  total: number;
  pending: number;
  processing: number;
  completed: number;
}

const statusConfig = {
  pending: { label: '待处理', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  processing: { label: '处理中', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  completed: { label: '已完成', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
};

export default function AdminPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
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

  // 加载咨询列表
  const loadConsultations = async () => {
    setLoading(true);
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
      setLoading(false);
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

  useEffect(() => {
    loadConsultations();
    loadStatistics();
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

  // 搜索
  const handleSearch = () => {
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* 标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">咨询管理平台</h1>
          <p className="text-slate-400">查看和管理所有客户咨询记录</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-slate-900/60 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400 font-medium">总咨询数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{statistics.total}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/60 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400 font-medium flex items-center gap-2">
                <Clock className="w-4 h-4" /> 待处理
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-400">{statistics.pending}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/60 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400 font-medium">处理中</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-400">{statistics.processing}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/60 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400 font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> 已完成
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{statistics.completed}</div>
            </CardContent>
          </Card>
        </div>

        {/* 筛选和搜索 */}
        <Card className="bg-slate-900/60 border-slate-700 mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    placeholder="搜索姓名、公司或需求..."
                    value={filters.keyword}
                    onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                    className="bg-slate-800/60 border-slate-700 pl-10 text-white placeholder:text-slate-500"
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
              </div>
              <div className="w-full md:w-48">
                <Select
                  value={filters.status || "all"}
                  onValueChange={(value) => setFilters({ ...filters, status: value === "all" ? "" : value })}
                >
                  <SelectTrigger className="bg-slate-800/60 border-slate-700 text-white">
                    <SelectValue placeholder="选择状态" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700">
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
                  className="bg-slate-800/60 border-slate-700 text-white placeholder:text-slate-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch} className="bg-cyan-600 hover:bg-cyan-700">
                搜索
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 数据列表 */}
        <Card className="bg-slate-900/60 border-slate-700">
          <CardContent className="pt-6">
            {loading ? (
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
                    className="bg-slate-800/40 border border-slate-700 rounded-lg p-4 hover:border-cyan-500/50 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-white">{consultation.name}</h3>
                          <Badge className={statusConfig[consultation.status as keyof typeof statusConfig]?.color}>
                            {statusConfig[consultation.status as keyof typeof statusConfig]?.label}
                          </Badge>
                        </div>
                        <div className="text-sm text-slate-300 space-y-1">
                          <p>📞 {consultation.phone}</p>
                          <p>🏢 {consultation.company}</p>
                          <p>📝 {consultation.requirement}</p>
                          {consultation.remark && (
                            <p className="mt-2 pt-2 border-t border-slate-700 text-slate-400">
                              💬 备注：{consultation.remark}
                            </p>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                          提交时间：{new Date(consultation.createdAt).toLocaleString('zh-CN')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(consultation)}
                          className="border-slate-600 text-white hover:bg-slate-700"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(consultation.id)}
                          className="border-red-900/50 text-red-400 hover:bg-red-950/50"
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
              <div className="flex items-center justify-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="border-slate-600 text-white hover:bg-slate-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-slate-400 text-sm">
                  第 {page} 页 / 共 {totalPages} 页
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="border-slate-600 text-white hover:bg-slate-700"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 编辑模态窗 */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>更新咨询状态</DialogTitle>
            <DialogDescription className="text-slate-400">
              更新咨询的处理状态和备注信息
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={editData.status} onValueChange={(value) => setEditData({ ...editData, status: value })}>
                <SelectTrigger className="bg-slate-800/60 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="pending">待处理</SelectItem>
                  <SelectItem value="processing">处理中</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <Textarea
                value={editData.remark}
                onChange={(e) => setEditData({ ...editData, remark: e.target.value })}
                placeholder="添加备注信息..."
                rows={4}
                className="bg-slate-800/60 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setEditModalOpen(false)}
                className="border-slate-600 text-white hover:bg-slate-700"
              >
                取消
              </Button>
              <Button
                onClick={handleSaveEdit}
                disabled={updating}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                {updating ? '保存中...' : '保存'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
