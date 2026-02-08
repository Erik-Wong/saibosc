'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit, Trash2, Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: string;
  username: string;
  email: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // 对话框状态
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userData, setUserData] = useState({
    username: '',
    password: '',
    email: '',
    role: 'admin',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // 修改密码对话框
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [changePasswordUser, setChangePasswordUser] = useState<User | null>(null);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // 加载用户列表
  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      if (keyword) params.append('keyword', keyword);

      const response = await fetch(`/api/users?${params}`);
      const result = await response.json();

      if (result.success) {
        setUsers(result.data || []);
        setTotal(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
      } else {
        console.error('加载用户失败:', result.error);
        setUsers([]);
      }
    } catch (error) {
      console.error('加载用户失败:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // 打开新增用户对话框
  const handleAddUser = () => {
    setSelectedUser(null);
    setUserData({
      username: '',
      password: '',
      email: '',
      role: 'admin',
      isActive: true,
    });
    setUserModalOpen(true);
  };

  // 打开编辑用户对话框
  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setUserData({
      username: user.username,
      password: '',
      email: user.email || '',
      role: user.role,
      isActive: user.isActive,
    });
    setUserModalOpen(true);
  };

  // 保存用户
  const handleSaveUser = async () => {
    if (!userData.username) {
      toast.error('用户名不能为空');
      return;
    }

    if (!selectedUser && !userData.password) {
      toast.error('密码不能为空');
      return;
    }

    if (userData.password && userData.password.length < 6) {
      toast.error('密码至少6位');
      return;
    }

    setSaving(true);

    try {
      const url = selectedUser ? `/api/users/${selectedUser.id}` : '/api/users';
      const method = selectedUser ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(selectedUser ? '用户更新成功' : '用户创建成功');
        setUserModalOpen(false);
        loadUsers();
      } else {
        toast.error(result.error || '操作失败');
      }
    } catch (error) {
      console.error('保存用户失败:', error);
      toast.error('保存用户失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  // 删除用户
  const handleDeleteUser = async (user: User) => {
    if (!confirm(`确定要删除用户 "${user.username}" 吗？`)) {
      return;
    }

    setDeleting(true);

    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        toast.success('用户删除成功');
        loadUsers();
      } else {
        toast.error(result.error || '删除失败');
      }
    } catch (error) {
      console.error('删除用户失败:', error);
      toast.error('删除用户失败，请稍后重试');
    } finally {
      setDeleting(false);
    }
  };

  // 打开修改密码对话框
  const handleChangePassword = (user: User) => {
    setChangePasswordUser(user);
    setPasswordData({
      currentPassword: '',
      newPassword: '',
    });
    setPasswordModalOpen(true);
  };

  // 修改密码
  const handleChangePasswordSubmit = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error('请输入当前密码和新密码');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('新密码至少6位');
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(passwordData),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('密码修改成功');
        setPasswordModalOpen(false);
      } else {
        toast.error(result.error || '修改密码失败');
      }
    } catch (error) {
      console.error('修改密码失败:', error);
      toast.error('修改密码失败，请稍后重试');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 头部操作栏 */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="搜索用户名或邮箱..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            className="pl-10 bg-slate-800/50 border-slate-700 text-white"
          />
        </div>
        <Button
          onClick={handleAddUser}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          新增用户
        </Button>
      </div>

      {/* 用户列表 */}
      <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">用户列表</CardTitle>
          <CardDescription className="text-slate-400">
            共 {total} 个用户
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              暂无用户数据
            </div>
          ) : (
            <div className="space-y-2">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-white font-medium">
                        {user.username}
                      </span>
                      <Badge
                        variant={user.isActive ? 'default' : 'secondary'}
                        className={
                          user.isActive
                            ? 'bg-green-600/20 text-green-400 border-green-600/60'
                            : 'bg-slate-600/20 text-slate-400 border-slate-600/60'
                        }
                      >
                        {user.isActive ? '正常' : '禁用'}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={
                          user.role === 'admin'
                            ? 'bg-blue-600/20 text-blue-400 border-blue-600/60'
                            : 'bg-purple-600/20 text-purple-400 border-purple-600/60'
                        }
                      >
                        {user.role === 'admin' ? '管理员' : '编辑'}
                      </Badge>
                    </div>
                    {user.email && (
                      <div className="text-sm text-slate-400 mt-1">
                        {user.email}
                      </div>
                    )}
                    <div className="text-xs text-slate-500 mt-1">
                      创建于 {new Date(user.createdAt).toLocaleString('zh-CN')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleChangePassword(user)}
                      className="text-slate-400 hover:text-white"
                    >
                      <Lock className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditUser(user)}
                      className="text-slate-400 hover:text-white"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteUser(user)}
                      className="text-red-400 hover:text-red-300"
                      disabled={deleting}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="bg-slate-800/50 border-slate-700 text-white"
              >
                上一页
              </Button>
              <span className="text-slate-400">
                第 {page} / {totalPages} 页
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="bg-slate-800/50 border-slate-700 text-white"
              >
                下一页
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 用户编辑对话框 */}
      <Dialog open={userModalOpen} onOpenChange={setUserModalOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? '编辑用户' : '新增用户'}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {selectedUser ? '修改用户信息' : '创建新用户账号'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>用户名</Label>
              <Input
                value={userData.username}
                onChange={(e) =>
                  setUserData({ ...userData, username: e.target.value })
                }
                disabled={!!selectedUser}
                className="bg-slate-800/50 border-slate-700 text-white"
              />
            </div>

            {!selectedUser && (
              <div className="space-y-2">
                <Label>密码 *</Label>
                <Input
                  type="password"
                  value={userData.password}
                  onChange={(e) =>
                    setUserData({ ...userData, password: e.target.value })
                  }
                  placeholder="至少6位"
                  className="bg-slate-800/50 border-slate-700 text-white"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>邮箱</Label>
              <Input
                type="email"
                value={userData.email}
                onChange={(e) =>
                  setUserData({ ...userData, email: e.target.value })
                }
                className="bg-slate-800/50 border-slate-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label>角色</Label>
              <Select
                value={userData.role}
                onValueChange={(value) =>
                  setUserData({ ...userData, role: value })
                }
              >
                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="admin">管理员</SelectItem>
                  <SelectItem value="editor">编辑</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={userData.isActive}
                onChange={(e) =>
                  setUserData({ ...userData, isActive: e.target.checked })
                }
                className="rounded bg-slate-800 border-slate-700"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                启用账号
              </Label>
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setUserModalOpen(false)}
                className="bg-slate-800/50 border-slate-700 text-white"
              >
                取消
              </Button>
              <Button
                onClick={handleSaveUser}
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    保存中...
                  </>
                ) : (
                  '保存'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 修改密码对话框 */}
      <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>修改密码</DialogTitle>
            <DialogDescription className="text-slate-400">
              修改用户 "{changePasswordUser?.username}" 的密码
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>当前密码 *</Label>
              <Input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    currentPassword: e.target.value,
                  })
                }
                placeholder="请输入当前密码"
                className="bg-slate-800/50 border-slate-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label>新密码 *</Label>
              <Input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    newPassword: e.target.value,
                  })
                }
                placeholder="至少6位"
                className="bg-slate-800/50 border-slate-700 text-white"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setPasswordModalOpen(false)}
                className="bg-slate-800/50 border-slate-700 text-white"
              >
                取消
              </Button>
              <Button
                onClick={handleChangePasswordSubmit}
                disabled={changingPassword}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {changingPassword ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    修改中...
                  </>
                ) : (
                  '修改'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
