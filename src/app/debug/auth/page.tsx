'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, RefreshCw, AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';

interface AuthDebugData {
  cookies: {
    sessionId: string;
    allCookies: Array<{ name: string; value: string }>;
    requestCookie: string;
  };
  users: {
    total: number;
    admins: Array<{ username: string; email: string; id: string; isActive: boolean }>;
  };
  session: {
    hasSessionId: boolean;
    matchedUser: any;
    isAuthenticated: boolean;
  };
  environment: {
    NODE_ENV: string;
    COOKIE_SECURE?: string;
    COOKIE_DOMAIN?: string;
  };
  request: {
    url: string;
    host: string;
    protocol: string;
    origin?: string;
    referer?: string;
  };
}

export default function AuthDebugPage() {
  const [loading, setLoading] = useState(false);
  const [debugData, setDebugData] = useState<AuthDebugData | null>(null);
  const [testUsername, setTestUsername] = useState('admin');
  const [testPassword, setTestPassword] = useState('admin123');

  const refreshDebug = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/debug/auth');
      const data = await res.json();
      if (data.success) {
        setDebugData(data.data);
      }
    } catch (error) {
      console.error('获取调试信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/debug/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test-login',
          username: testUsername,
          password: testPassword,
        }),
      });
      const data = await res.json();

      if (data.success) {
        alert('测试登录成功！');
        setTimeout(refreshDebug, 500);
      } else {
        alert(`测试登录失败: ${data.error}`);
      }
    } catch (error) {
      console.error('测试登录失败:', error);
      alert('测试登录失败');
    } finally {
      setLoading(false);
    }
  };

  const clearSession = async () => {
    if (!confirm('确定要清除会话吗？')) return;

    setLoading(true);
    try {
      const res = await fetch('/api/debug/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear-session' }),
      });
      const data = await res.json();

      if (data.success) {
        setTimeout(refreshDebug, 500);
      }
    } catch (error) {
      console.error('清除会话失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshDebug();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* 页面标题 */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">认证调试工具</h1>
          <p className="text-slate-400">用于诊断登录和会话相关问题</p>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-3 justify-center">
          <Button onClick={refreshDebug} disabled={loading} variant="default">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                刷新中...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                刷新诊断
              </>
            )}
          </Button>

          <Button onClick={testLogin} disabled={loading} variant="secondary">
            <CheckCircle className="mr-2 h-4 w-4" />
            测试登录
          </Button>

          <Button onClick={clearSession} disabled={loading} variant="destructive">
            <XCircle className="mr-2 h-4 w-4" />
            清除会话
          </Button>
        </div>

        {/* 测试登录表单 */}
        <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">测试登录</CardTitle>
            <CardDescription className="text-slate-400">使用此表单测试登录功能</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Input
                type="text"
                placeholder="用户名"
                value={testUsername}
                onChange={(e) => setTestUsername(e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-white"
              />
              <Input
                type="password"
                placeholder="密码"
                value={testPassword}
                onChange={(e) => setTestPassword(e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-white"
              />
              <Button onClick={testLogin} disabled={loading}>
                登录
              </Button>
            </div>
          </CardContent>
        </Card>

        {debugData && (
          <>
            {/* 认证状态 */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">认证状态</CardTitle>
                <CardDescription className="text-slate-400">当前会话和认证状态</CardDescription>
              </CardHeader>
              <CardContent>
                {debugData.session.isAuthenticated ? (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-5 w-5" />
                    <span>已登录 - {debugData.session.matchedUser?.username}</span>
                    <Badge variant="default" className="ml-2">
                      {debugData.session.matchedUser?.role}
                    </Badge>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-red-400">
                      <AlertTriangle className="h-5 w-5" />
                      <span>未登录</span>
                    </div>

                    {!debugData.session.hasSessionId && (
                      <Alert className="bg-red-950/20 border-red-800">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription className="text-red-200">
                          未找到 admin_session Cookie。请检查：
                          <ul className="list-disc list-inside mt-2 text-sm">
                            <li>浏览器是否允许 Cookie</li>
                            <li>Cookie 配置是否正确（Secure 和 Domain）</li>
                            <li>是否已成功登录</li>
                          </ul>
                        </AlertDescription>
                      </Alert>
                    )}

                    {debugData.session.hasSessionId && !debugData.session.isAuthenticated && (
                      <Alert className="bg-yellow-950/20 border-yellow-800">
                        <Info className="h-4 w-4" />
                        <AlertDescription className="text-yellow-200">
                          存在 admin_session Cookie，但不匹配任何用户。可能原因：
                          <ul className="list-disc list-inside mt-2 text-sm">
                            <li>用户 ID 已被删除或更改</li>
                            <li>Cookie 值被篡改</li>
                            <li>需要重新登录</li>
                          </ul>
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Cookie 信息 */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Cookie 信息</CardTitle>
                <CardDescription className="text-slate-400">服务器读取到的 Cookie</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="text-slate-400 text-sm mb-1">admin_session Cookie:</div>
                    <div className="text-white font-mono text-sm bg-slate-800/50 p-2 rounded">
                      {debugData.cookies.sessionId}
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-400 text-sm mb-1">所有 Cookie:</div>
                    {debugData.cookies.allCookies.length === 0 ? (
                      <div className="text-slate-500 text-sm">没有 Cookie</div>
                    ) : (
                      <div className="space-y-2">
                        {debugData.cookies.allCookies.map((cookie, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-2 bg-slate-800/50 rounded"
                          >
                            <span className="text-white font-mono text-sm">{cookie.name}</span>
                            <span className="text-slate-400 text-xs">{cookie.value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-slate-400 text-sm mb-1">请求头 Cookie:</div>
                    <div className="text-slate-400 text-sm bg-slate-800/50 p-2 rounded break-all">
                      {debugData.cookies.requestCookie || '（无）'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 用户信息 */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">用户信息</CardTitle>
                <CardDescription className="text-slate-400">数据库中的用户数据</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <span>总用户数:</span>
                    <span className="text-white font-bold">{debugData.users.total}</span>
                  </div>

                  <div>
                    <div className="text-slate-400 text-sm mb-2">管理员用户:</div>
                    {debugData.users.admins.length === 0 ? (
                      <Alert className="bg-red-950/20 border-red-800">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription className="text-red-200">
                          未找到管理员用户！请运行：bash scripts/create-admin.sh
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <div className="space-y-2">
                        {debugData.users.admins.map((user, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-slate-800/50 rounded"
                          >
                            <div>
                              <div className="text-white font-medium">{user.username}</div>
                              <div className="text-slate-400 text-sm">{user.email}</div>
                              <div className="text-slate-500 text-xs mt-1">ID: {user.id}</div>
                            </div>
                            <div className="flex gap-2">
                              <Badge variant={user.isActive ? 'default' : 'secondary'}>
                                {user.isActive ? '激活' : '禁用'}
                              </Badge>
                              <Badge variant="outline">管理员</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 环境配置 */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">环境配置</CardTitle>
                <CardDescription className="text-slate-400">服务器环境变量</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-slate-400">NODE_ENV:</div>
                  <div className="text-white font-mono">{debugData.environment.NODE_ENV}</div>

                  <div className="text-slate-400">COOKIE_SECURE:</div>
                  <div className="text-white font-mono">
                    {debugData.environment.COOKIE_SECURE || '未设置（使用默认值）'}
                  </div>

                  <div className="text-slate-400">COOKIE_DOMAIN:</div>
                  <div className="text-white font-mono">
                    {debugData.environment.COOKIE_DOMAIN || '未设置'}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 请求信息 */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">请求信息</CardTitle>
                <CardDescription className="text-slate-400">当前请求的详细信息</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-slate-400">URL:</div>
                    <div className="text-white font-mono text-xs break-all">{debugData.request.url}</div>

                    <div className="text-slate-400">Host:</div>
                    <div className="text-white font-mono">{debugData.request.host}</div>

                    <div className="text-slate-400">Protocol:</div>
                    <div className="text-white font-mono">{debugData.request.protocol.toUpperCase()}</div>

                    <div className="text-slate-400">Origin:</div>
                    <div className="text-white font-mono text-xs break-all">
                      {debugData.request.origin || '（无）'}
                    </div>

                    <div className="text-slate-400">Referer:</div>
                    <div className="text-white font-mono text-xs break-all">
                      {debugData.request.referer || '（无）'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
