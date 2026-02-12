'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';

interface ContentItemEditorProps {
  open: boolean;
  onClose: () => void;
  onSave: (item: any) => void;
  sectionKey: string;
  item?: any;
  loading?: boolean;
}

const iconOptions = [
  'Zap', 'TrendingDown', 'Target', 'Layers',
  'Cpu', 'Bot', 'BarChart3', 'Sparkles',
  'CheckCircle2', 'Rocket', 'Shield', 'Star',
  'Globe', 'Users', 'Award', 'TrendingUp',
  'Settings', 'Layout', 'Image', 'Video',
];

const colorOptions = [
  { value: 'cyan', label: '青色', color: 'bg-cyan-500' },
  { value: 'green', label: '绿色', color: 'bg-green-500' },
  { value: 'purple', label: '紫色', color: 'bg-purple-500' },
  { value: 'orange', label: '橙色', color: 'bg-orange-500' },
  { value: 'blue', label: '蓝色', color: 'bg-blue-500' },
  { value: 'red', label: '红色', color: 'bg-red-500' },
  { value: 'pink', label: '粉色', color: 'bg-pink-500' },
  { value: 'yellow', label: '黄色', color: 'bg-yellow-500' },
];

export function ContentItemEditor({
  open,
  onClose,
  onSave,
  sectionKey,
  item,
  loading,
}: ContentItemEditorProps) {
  const [formData, setFormData] = useState<any>(item || {});
  const [subItems, setSubItems] = useState<string[]>(
    item?.items || ['']
  );

  // 当 item 变化时，更新表单数据
  useEffect(() => {
    setFormData(item || {});
    setSubItems(item?.items || ['']);
  }, [item]);

  const handleSave = () => {
    onSave({
      ...formData,
      // features 和 pricing 都需要保存 items（功能特性列表）
      items: (sectionKey === 'features' || sectionKey === 'pricing')
        ? subItems.filter(i => i.trim())
        : undefined,
    });
  };

  const addSubItem = () => {
    setSubItems([...subItems, '']);
  };

  const updateSubItem = (index: number, value: string) => {
    const newItems = [...subItems];
    newItems[index] = value;
    setSubItems(newItems);
  };

  const removeSubItem = (index: number) => {
    setSubItems(subItems.filter((_, i) => i !== index));
  };

  // 渲染不同板块类型的表单
  const renderForm = () => {
    switch (sectionKey) {
      case 'advantages':
        return (
          <>
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">图标</Label>
              <Select
                value={formData.icon || ''}
                onValueChange={(value) => setFormData({ ...formData, icon: value })}
              >
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white">
                  <SelectValue placeholder="选择图标" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-2 border-slate-700">
                  {iconOptions.map(icon => (
                    <SelectItem key={icon} value={icon} className="text-white">
                      {icon}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">标题</Label>
              <Input
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="输入标题"
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">描述</Label>
              <Textarea
                value={formData.desc || ''}
                onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                placeholder="输入描述"
                rows={3}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">主题颜色</Label>
              <div className="grid grid-cols-4 gap-2">
                {colorOptions.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: opt.value })}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      formData.color === opt.value
                        ? 'border-cyan-500 ring-2 ring-cyan-500/50'
                        : 'border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full ${opt.color} mx-auto mb-1`} />
                    <div className="text-xs text-white opacity-90">{opt.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </>
        );

      case 'features':
        return (
          <>
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">图标</Label>
              <Select
                value={formData.icon || ''}
                onValueChange={(value) => setFormData({ ...formData, icon: value })}
              >
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white">
                  <SelectValue placeholder="选择图标" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-2 border-slate-700">
                  {iconOptions.map(icon => (
                    <SelectItem key={icon} value={icon} className="text-white">
                      {icon}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">标题</Label>
              <Input
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="输入标题"
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">描述</Label>
              <Textarea
                value={formData.desc || ''}
                onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                placeholder="输入描述"
                rows={3}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">动画延迟 (毫秒)</Label>
              <Input
                type="number"
                value={formData.delay || 0}
                onChange={(e) => setFormData({ ...formData, delay: parseInt(e.target.value) || 0 })}
                placeholder="0"
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
              />
              <p className="text-xs text-white opacity-70">
                数值越大，动画延迟越久
              </p>
            </div>

            {/* 特殊情况：核心技术亮点 */}
            {formData.title === '核心技术亮点' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-white opacity-90 font-medium">技术特点列表</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addSubItem}
                    className="!bg-slate-800 border-2 border-slate-700 !text-white hover:!bg-slate-700"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    添加
                  </Button>
                </div>
                <div className="space-y-2">
                  {subItems.map((subItem, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={subItem}
                        onChange={(e) => updateSubItem(index, e.target.value)}
                        placeholder="输入技术特点"
                        className="flex-1 bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
                      />
                      {subItems.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeSubItem(index)}
                          className="!bg-red-900/30 border-2 border-red-700 !text-red-400 hover:!bg-red-900/50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        );

      case 'workflow':
        return (
          <>
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">步骤编号</Label>
              <Input
                value={formData.step || ''}
                onChange={(e) => setFormData({ ...formData, step: e.target.value })}
                placeholder="例如：01"
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
              />
              <p className="text-xs text-white opacity-70">
                例如：01、02、03...
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">标题</Label>
              <Input
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="输入步骤标题"
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">描述</Label>
              <Textarea
                value={formData.desc || ''}
                onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                placeholder="输入步骤描述"
                rows={3}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 resize-none"
              />
            </div>
          </>
        );

      case 'pricing':
        return (
          <>
            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">方案名称</Label>
              <Input
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="例如：基础版"
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">方案描述</Label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="例如：初创跨境品牌冷启动"
                rows={2}
                className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-white opacity-90 font-medium">价格</Label>
                <Input
                  type="number"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                  placeholder="9999"
                  className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white opacity-90 font-medium">单位</Label>
                <Input
                  value={formData.unit || ''}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="/月"
                  className="bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white opacity-90 font-medium">方案类型</Label>
              <Select
                value={formData.variant || 'secondary'}
                onValueChange={(value) => setFormData({ ...formData, variant: value })}
              >
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white">
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-2 border-slate-700">
                  <SelectItem value="secondary" className="text-white">标准方案</SelectItem>
                  <SelectItem value="primary" className="text-white">推荐方案</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3 py-2">
              <Switch
                id="isRecommended"
                checked={formData.isRecommended || false}
                onCheckedChange={(checked) => setFormData({ ...formData, isRecommended: checked })}
              />
              <Label htmlFor="isRecommended" className="cursor-pointer text-white opacity-90">
                标记为推荐方案
              </Label>
            </div>

            <div className="flex items-center gap-3 py-2">
              <Switch
                id="showPrice"
                checked={formData.showPrice !== false}
                onCheckedChange={(checked) => setFormData({ ...formData, showPrice: checked })}
              />
              <Label htmlFor="showPrice" className="cursor-pointer text-white opacity-90">
                显示价格
              </Label>
              <span className="text-xs text-slate-500">关闭后在前端不显示价格信息</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-white opacity-90 font-medium">功能特性列表</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSubItem}
                  className="!bg-slate-800 border-2 border-slate-700 !text-white hover:!bg-slate-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  添加
                </Button>
              </div>
              <div className="space-y-2">
                {subItems.map((feature, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={feature}
                      onChange={(e) => updateSubItem(index, e.target.value)}
                      placeholder="输入功能特性"
                      className="flex-1 bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeSubItem(index)}
                      className="!bg-red-900/30 border-2 border-red-700 !text-red-400 hover:!bg-red-900/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </>
        );

      default:
        return (
          <div className="text-white opacity-70 text-center py-8">
            暂不支持该板块类型的内容编辑
          </div>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-2 border-slate-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">
            {item ? '编辑内容项' : '添加内容项'}
          </DialogTitle>
          <DialogDescription className="text-white opacity-90">
            {item ? '修改内容项信息' : '添加新的内容项'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5 pt-4">
          {renderForm()}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-800">
            <Button
              variant="outline"
              onClick={onClose}
              className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 hover:!bg-slate-200 hover:!border-cyan-600 hover:!text-slate-900 !font-semibold transition-all"
            >
              取消
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading}
              className="!bg-gradient-to-r from-cyan-600 to-blue-700 hover:!from-cyan-500 hover:!to-blue-600 border-0 shadow-lg hover:!shadow-xl transition-all !text-white !font-semibold"
            >
              {loading ? '保存中...' : '保存'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
