'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, Trash2, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface CookieData {
  name: string;
  value: string;
  domain?: string;
  path?: string;
  expires?: string;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: string;
}

interface DiagnosticResult {
  adminSession: CookieData | null;
  envInfo: {
    NODE_ENV: string;
    PORT: string;
    COOKIE_SECURE?: string;
    COOKIE_DOMAIN?: string;
  };
  requestInfo: {
    url: string;
    host: string;
    protocol: string;
    userAgent: string;
    cookieHeader?: string;
  };
  suggestions: Array<{
    level: string;
    message: string;
    fix?: string;
    note?: string;
  }>;
}

export default function CookieDebugPage() {
  const [loading, setLoading] = useState(false);
  const [diagnostic, setDiagnostic] = useState<DiagnosticResult | null>(null);
  const [cookies, setCookies] = useState<CookieData[]>([]);

  const refreshDiagnostics = async () => {
    setLoading(true);
    try {
      // 获取诊断信息
      const diagnosticRes = await fetch('/api/debug/cookies');
      const diagnosticData = await diagnosticRes.json();

      if (diagnosticData.success) {
        setDiagnostic(diagnosticData.data);
      }

      // 获取浏览器 Cookie
      const browserCookies = document.cookie.split('; ').reduce((acc: Record<string, string>, cookie) => {
        const [name, value] = cookie.split('=');
        acc[name] = value;
        return acc;
      }, {});

      setCookies(
        Object.entries(browserCookies).map(([name, value]) => ({
          name,
          value: value.substring(0, 30) + (value.length > 30 ? '...' : ''),
        }))
      );
    } catch (error) {
      console.error('获取诊断信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const testCookie = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/debug/cookies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test' }),
      });
      const data = await res.json();

      if (data.success) {
        setTimeout(refreshDiagnostics, 500); // 等待 Cookie 设置后刷新
        alert('测试 Cookie 已设置，1 分钟后过期');
      }
    } catch (error) {
      console.error('设置测试 Cookie 失败:', error);
      alert('设置测试 Cookie 失败');
    } finally {
      setLoading(false);
    }
  };

  const clearCookies = async () => {
    if (!confirm('确定要清除所有 Cookie 吗？')) return;

    setLoading(true);
    try {
      const res = await fetch('/api/debug/cookies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear' }),
      });
      const data = await res.json();

      if (data.success) {
        // 清除浏览器 Cookie
        document.cookie.split(';').forEach((c) => {
          document.cookie = c
            .replace(/^ +/, '')
            .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
        });
        setTimeout(refreshDiagnostics, 500);
        alert('Cookie 已清除');
      }
    } catch (error) {
      console.error('清除 Cookie 失败:', error);
      alert('清除 Cookie 失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshDiagnostics();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* 页面标题 */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">Cookie 诊断工具</h1>
          <p className="text-slate-400">用于诊断和管理登录相关的 Cookie 设置问题</p>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-3 justify-center">
          <Button onClick={refreshDiagnostics} disabled={loading} variant="default">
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

          <Button onClick={testCookie} disabled={loading} variant="secondary">
            <CheckCircle className="mr-2 h-4 w-4" />
            测试设置 Cookie
          </Button>

          <Button onClick={clearCookies} disabled={loading} variant="destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            清除所有 Cookie
          </Button>
        </div>

        {/* 诊断结果 */}
        {diagnostic && (
          <>
            {/* 环境信息 */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">环境配置</CardTitle>
                <CardDescription className="text-slate-400">服务器环境变量和配置</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-slate-400">NODE_ENV:</div>
                    <div className="text-white font-mono">{diagnostic.envInfo.NODE_ENV}</div>

                    <div className="text-slate-400">PORT:</div>
                    <div className="text-white font-mono">{diagnostic.envInfo.PORT}</div>

                    <div className="text-slate-400">COOKIE_SECURE:</div>
                    <div className="text-white font-mono">
                      {diagnostic.envInfo.COOKIE_SECURE || '未设置（使用默认值）'}
                    </div>

                    <div className="text-slate-400">COOKIE_DOMAIN:</div>
                    <div className="text-white font-mono">
                      {diagnostic.envInfo.COOKIE_DOMAIN || '未设置'}
                    </div>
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
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-slate-400">URL:</div>
                    <div className="text-white font-mono text-xs break-all">
                      {diagnostic.requestInfo.url}
                    </div>

                    <div className="text-slate-400">Host:</div>
                    <div className="text-white font-mono">{diagnostic.requestInfo.host}</div>

                    <div className="text-slate-400">Protocol:</div>
                    <div className="text-white font-mono">
                      {diagnostic.requestInfo.protocol.toUpperCase()}
                    </div>

                    <div className="text-slate-400">Cookie Header:</div>
                    <div className="text-white font-mono text-xs break-all">
                      {diagnostic.requestInfo.cookieHeader || '无'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 诊断建议 */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">诊断建议</CardTitle>
                <CardDescription className="text-slate-400">根据当前配置的建议</CardDescription>
              </CardHeader>
              <CardContent>
                {diagnostic.suggestions.length === 0 ? (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-5 w-5" />
                    <span>配置正常，没有发现明显问题</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {diagnostic.suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border ${
                          suggestion.level === 'error'
                            ? 'bg-red-950/20 border-red-800'
                            : suggestion.level === 'warning'
                            ? 'bg-yellow-950/20 border-yellow-800'
                            : 'bg-blue-950/20 border-blue-800'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {suggestion.level === 'error' && (
                            <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                          )}
                          {suggestion.level === 'warning' && (
                            <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                          )}
                          {suggestion.level === 'info' && (
                            <Info className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                          )}
                          <div className="flex-1 space-y-2">
                            <div className="text-white">{suggestion.message}</div>
                            {suggestion.fix && (
                              <div className="text-slate-300 text-sm mt-2">
                                <strong>修复方法：</strong>
                                <code className="ml-2 bg-slate-800 px-2 py-1 rounded">
                                  {suggestion.fix}
                                </code>
                              </div>
                            )}
                            {suggestion.note && (
                              <div className="text-slate-400 text-sm">
                                <strong>注意：</strong>
                                {suggestion.note}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 服务器端 Cookie */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">服务器端 Cookie</CardTitle>
                <CardDescription className="text-slate-400">服务器读取到的 Cookie</CardDescription>
              </CardHeader>
              <CardContent>
                {diagnostic.adminSession ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-slate-400">Name:</div>
                      <div className="text-white font-mono">{diagnostic.adminSession.name}</div>

                      <div className="text-slate-400">Value:</div>
                      <div className="text-white font-mono">{diagnostic.adminSession.value}</div>
                    </div>
                    <Badge variant="default" className="mt-2">
                      ✓ Cookie 存在
                    </Badge>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-red-400">
                    <AlertTriangle className="h-5 w-5" />
                    <span>未找到 admin_session Cookie</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 浏览器端 Cookie */}
            <Card className="bg-slate-900/80 backdrop-blur-sm border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">浏览器端 Cookie</CardTitle>
                <CardDescription className="text-slate-400">
                  浏览器中存储的所有 Cookie（可通过开发者工具查看更详细信息）
                </CardDescription>
              </CardHeader>
              <CardContent>
                {cookies.length === 0 ? (
                  <div className="text-slate-400 text-sm">浏览器中没有 Cookie</div>
                ) : (
                  <div className="space-y-2">
                    {cookies.map((cookie, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg"
                      >
                        <div className="flex-1">
                          <div className="text-white font-mono text-sm">{cookie.name}</div>
                          <div className="text-slate-400 text-xs mt-1">{cookie.value}</div>
                        </div>
                        {cookie.name === 'admin_session' && (
                          <Badge variant="default">登录会话</Badge>
                        )}
                        {cookie.name === 'test_cookie' && (
                          <Badge variant="secondary">测试</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4 text-sm text-slate-400">
                  提示：可以通过浏览器开发者工具（F12）→ Application → Cookies 查看完整的 Cookie
                  信息（包括 Domain、Path、Expires、HttpOnly、Secure 等属性）
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
