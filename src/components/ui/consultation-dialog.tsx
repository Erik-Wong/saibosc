'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CyberButton } from '@/components/ui/cyber-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { X, Send, User, Phone, Building, MessageSquare } from 'lucide-react';

interface ConsultationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConsultationDialog({ open, onOpenChange }: ConsultationDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    company: '',
    requirement: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // 处理弹窗打开/关闭时的body滚动
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handleBodyOverflow = (isOpen: boolean) => {
      const body = document.body;
      const navigation = document.getElementById('main-navigation');

      if (isOpen) {
        // 计算滚动条宽度
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        if (scrollbarWidth > 0) {
          // 设置body的overflow为hidden
          body.style.overflow = 'hidden';

          // 添加padding-right补偿
          body.style.paddingRight = `${scrollbarWidth}px`;

          // 为导航栏添加相同的padding-right补偿
          if (navigation) {
            navigation.style.paddingRight = `${scrollbarWidth}px`;
          }
        }
      } else {
        // 延迟恢复原始状态，等待弹窗关闭动画完成
        timeoutId = setTimeout(() => {
          body.style.overflow = '';
          body.style.paddingRight = '';

          if (navigation) {
            navigation.style.paddingRight = '';
          }
        }, 150); // 150ms 延迟，与弹窗关闭动画匹配
      }
    };

    handleBodyOverflow(open);

    return () => {
      // 清理
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      const navigation = document.getElementById('main-navigation');
      if (navigation) {
        navigation.style.paddingRight = '';
      }
    };
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        alert('感谢您的咨询！我们会尽快与您联系。');
        onOpenChange(false);
        setFormData({ name: '', phone: '', company: '', requirement: '' });
      } else {
        alert('提交失败：' + (result.error || '请稍后重试'));
      }
    } catch (error) {
      console.error('提交失败:', error);
      alert('提交失败，请稍后重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBaseClass = "bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 " +
    "transition-all duration-300 focus:border-cyan-500 focus:bg-slate-900/95 " +
    "focus:shadow-[0_0_25px_rgba(6,182,212,0.4)] focus:ring-0";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md p-0 overflow-hidden">
        <div className="relative">
          {/* 装饰性背景 */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600" />
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl" />

          {/* 关闭按钮 */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700/80 hover:scale-110 transition-all duration-300 z-50"
          >
            <X className="w-5 h-5" />
          </button>

          <DialogHeader className="p-6 pb-2 pr-12">
            <DialogTitle className="text-2xl font-bold text-white">
              咨询服务
            </DialogTitle>
            <DialogDescription className="text-slate-300 mt-2">
              填写您的需求，我们将为您提供专业的推广方案
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="p-6 pt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-200 font-medium flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" />
                姓名 <span className="text-red-400">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="请输入您的姓名"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-slate-200 font-medium flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-400" />
                电话 <span className="text-red-400">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="请输入您的电话号码"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company" className="text-slate-200 font-medium flex items-center gap-2">
                <Building className="w-4 h-4 text-cyan-400" />
                公司名称 <span className="text-red-400">*</span>
              </Label>
              <Input
                id="company"
                type="text"
                placeholder="请输入您的公司名称"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                required
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requirement" className="text-slate-200 font-medium flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                简述需求 <span className="text-red-400">*</span>
              </Label>
              <Textarea
                id="requirement"
                placeholder="请简要描述您的推广需求..."
                value={formData.requirement}
                onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
                required
                rows={4}
                className={inputBaseClass + " resize-none"}
              />
            </div>

            <CyberButton type="submit" className="w-full mt-6" disabled={isSubmitting}>
              {isSubmitting ? '提交中...' : '提交咨询'}
            </CyberButton>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
