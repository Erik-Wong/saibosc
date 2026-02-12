'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RefreshCw, Trash2, AlertTriangle, CheckCircle, Copy, ExternalLink } from 'lucide-react';

interface UserData {
  id: string;
  username: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

interface CookieData {
  exists: boolean;
  value: string;
}

export default function CookieResetPage() {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [cookieData, setCookieData] = useState<CookieData | null>(null);
  const [isMatch, setIsMatch] = useState(false);
  const [serverCleared, setServerCleared] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      // 获取用户数据
      const userRes = await fetch('/api/debug/current-user');
      const userDataResult = await userRes.json();

      if (userDataResult.success) {
        setUserData(userDataResult.data);
      }

      // 获取 Cookie 数据
      const cookieRes = await fetch('/api/debug/cookie-tracker');
      const cookieDataResult = await cookieRes.json();

      if (cookieDataResult.success) {
        const serverSession = cookieDataResult.data.serverSide.hasAdminSession;
        const serverValue = cookieDataResult.data.serverSide.adminSessionValue;
        const requestSession = cookieDataResult.data.requestSide.hasAdminSession;
        const requestValue = cookieDataResult.data.requestSide.adminSessionValue;

        setCookieData({
          exists: serverSession || requestSession,
          value: requestValue || serverValue || '',
        });

        // 检查是否匹配
        if (userDataResult.data && (requestValue || serverValue)) {
          const match = userDataResult.data.id === (requestValue || serverValue);
          setIsMatch(match);
        }
      }
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearServerCookie = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/debug/cookie-tracker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear-all' }),
      });
      const data = await res.json();

      if (data.success) {
        setServerCleared(true);
        setTimeout(loadData, 500);
      } else {
        alert('清除失败: ' + JSON.stringify(data));
      }
    } catch (error) {
      alert('清除失败: ' + error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* 页面标题 */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">Cookie 重置工具</h1>
          <p className="text-slate-400">解决 Cookie 值不匹配问题</p>
        </div>

        {/* 状态提示 */}
        <Alert className={isMatch ? "bg-green-950/20 border-green-800" : "bg-red-950/20 border-red-800"}>
          {isMatch ? (
            <CheckCircle className="h-4 w-4 text-green-400" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-red-400" />
          )}
          <AlertDescription className={isMatch ? "text-green-200" : "text-red-200"}>
            {isMatch ? 'Cookie 匹配，会话正常！' : 'Cookie 值不匹配，需要重新登录'}
          </AlertDescription>
        </Alert>

        {/* 用户信息 */}
        <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Users className="h-5 w-5" />
              数据库中的管理员用户 ID
            </CardTitle>
            <CardDescription className="text-slate-400">
              这是登录后应该设置的 Cookie 值
            </CardDescription>
          </CardHeader>
          <CardContent>
            {userData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded">
                  <div className="flex-1">
                    <div className="text-slate-400 text-sm mb-1">用户 ID</div>
                    <code className="text-white font-mono text-sm break-all">
                      {userData.id}
                    </code>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(userData.id)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-slate-400">用户名</div>
                    <div className="text-white font-mono">{userData.username}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">邮箱</div>
                    <div className="text-white font-mono">{userData.email}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">状态</div>
                    <Badge variant={userData.isActive ? 'default' : 'secondary'}>
                      {userData.isActive ? '激活' : '禁用'}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-slate-400">创建时间</div>
                    <div className="text-white text-xs">{new Date(userData.createdAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-400">加载中...</div>
            )}
          </CardContent>
        </Card>

        {/* Cookie 信息 */}
        <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <ExternalLink className="h-5 w-5" />
              浏览器中的 Cookie 值
            </CardTitle>
            <CardDescription className="text-slate-400">
              当前浏览器中保存的 admin_session Cookie 值
            </CardDescription>
          </CardHeader>
          <CardContent>
            {cookieData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded">
                  <div className="flex-1">
                    <div className="text-slate-400 text-sm mb-1">Cookie 值</div>
                    {cookieData.exists ? (
                      <code className="text-white font-mono text-sm break-all">
                        {cookieData.value || '（空）'}
                      </code>
                    ) : (
                      <span className="text-slate-500 text-sm">不存在</span>
                    )}
                  </div>
                  {cookieData.exists && cookieData.value && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(cookieData.value!)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {cookieData.exists ? (
                    <Badge variant={isMatch ? 'default' : 'destructive'}>
                      {isMatch ? '✓ 匹配' : '✗ 不匹配'}
                    </Badge>
                  ) : (
                    <Badge variant="secondary">不存在</Badge>
                  )}
                  {isMatch && (
                    <span className="text-green-400 text-sm">Cookie 正常，无需重置</span>
                  )}
                  {!isMatch && cookieData.exists && (
                    <span className="text-red-400 text-sm">Cookie 值不匹配，需要重置</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-slate-400">加载中...</div>
            )}
          </CardContent>
        </Card>

        {/* 解决方案 */}
        {!isMatch && (
          <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">解决方案</CardTitle>
              <CardDescription className="text-slate-400">
                请按顺序执行以下步骤
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-slate-800/50 rounded">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    1
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-medium mb-1">清除浏览器 Cookie</div>
                    <div className="text-slate-400 text-sm mb-2">
                      按 F12 打开开发者工具，进入 Application → Cookies，删除所有 Cookie
                    </div>
                    <Button variant="outline" size="sm" onClick={() => window.open('https://support.google.com/chrome/answer/95647', '_blank')}>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      查看详细说明
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-slate-800/50 rounded">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    2
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-medium mb-1">关闭所有浏览器窗口</div>
                    <div className="text-slate-400 text-sm">
                      完全关闭，不要只关闭标签页
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-slate-800/50 rounded">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    3
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-medium mb-1">清除服务器端 Cookie</div>
                    <div className="text-slate-400 text-sm mb-2">
                      点击下方按钮清除服务器端的旧 Cookie
                    </div>
                    <Button
                      onClick={clearServerCookie}
                      disabled={loading || serverCleared}
                      variant={serverCleared ? "default" : "destructive"}
                    >
                      {serverCleared ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          已清除
                        </>
                      ) : (
                        <>
                          <Trash2 className="h-4 w-4 mr-2" />
                          清除服务器端 Cookie
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-slate-800/50 rounded">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    4
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-medium mb-1">重新打开浏览器并登录</div>
                    <div className="text-slate-400 text-sm mb-2">
                      访问登录页面，使用 admin / admin123 登录
                    </div>
                    <Button variant="outline" onClick={() => window.location.href = '/admin/login'}>
                      前往登录页面
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 刷新按钮 */}
        <div className="flex justify-center">
          <Button onClick={loadData} disabled={loading} variant="secondary">
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                刷新中...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                刷新状态
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

import { Users } from 'lucide-react';
