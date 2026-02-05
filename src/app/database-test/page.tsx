'use client';

import { useState, useEffect } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface TestResult {
  success: boolean;
  message: string;
  data?: any;
  config?: any;
  connection?: any;
  pool?: any;
  query?: any;
  databases?: any;
  tests?: any;
  environment?: any;
}

type TestAction = 'basic' | 'full' | 'config' | 'query';

export default function DatabaseTestPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('basic');
  const [lastTestTime, setLastTestTime] = useState<Date | null>(null);

  const testDatabase = async (action: TestAction) => {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch(`/api/database/test?action=${action}`);
      const data = await response.json();

      setResult(data);
      setLastTestTime(new Date());
      setActiveTab(action);
    } catch (error) {
      setResult({
        success: false,
        message: `请求失败: ${error instanceof Error ? error.message : '未知错误'}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const runBasicTest = () => testDatabase('basic');
  const runFullTest = () => testDatabase('full');
  const runConfigTest = () => testDatabase('config');
  const runQueryTest = () => testDatabase('query');

  useEffect(() => {
    // 页面加载时自动运行配置测试
    runConfigTest();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 头部 */}
        <div className="text-center space-y-2 py-8">
          <h1 className="text-4xl font-bold text-white tracking-tight">数据库连接测试</h1>
          <p className="text-slate-400">
            测试与 PostgreSQL 服务器的连接状态和配置
          </p>
          {lastTestTime && (
            <p className="text-sm text-slate-500">
              最后测试时间: {lastTestTime.toLocaleString('zh-CN')}
            </p>
          )}
        </div>

        {/* 测试按钮 */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Button
            onClick={runConfigTest}
            disabled={isLoading}
            variant="outline"
          >
            {isLoading && activeTab === 'config' ? '测试中...' : '配置测试'}
          </Button>
          <Button
            onClick={runBasicTest}
            disabled={isLoading}
            variant="outline"
          >
            {isLoading && activeTab === 'basic' ? '测试中...' : '基础连接测试'}
          </Button>
          <Button
            onClick={runFullTest}
            disabled={isLoading}
            variant="outline"
          >
            {isLoading && activeTab === 'full' ? '测试中...' : '完整测试'}
          </Button>
          <Button
            onClick={runQueryTest}
            disabled={isLoading}
            variant="outline"
          >
            {isLoading && activeTab === 'query' ? '测试中...' : '查询测试'}
          </Button>
        </div>

        {/* 测试结果 */}
        {result && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="config">配置</TabsTrigger>
              <TabsTrigger value="basic">基础</TabsTrigger>
              <TabsTrigger value="full">完整</TabsTrigger>
              <TabsTrigger value="query">查询</TabsTrigger>
            </TabsList>

            {/* 配置测试结果 */}
            <TabsContent value="config" className="space-y-4">
              <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white">配置信息</CardTitle>
                    <Badge variant={result.success ? 'default' : 'destructive'}>
                      {result.success ? '有效' : '无效'}
                    </Badge>
                  </div>
                  <CardDescription className="text-slate-400">
                    数据库配置和环境变量检查
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.config && (
                    <>
                      <Alert>
                        <AlertTitle>配置验证</AlertTitle>
                        <AlertDescription>
                          {result.config.valid ? '✓ 所有配置项均有效' : '✗ 配置存在问题'}
                        </AlertDescription>
                      </Alert>

                      {result.config.errors && result.config.errors.length > 0 && (
                        <Alert variant="destructive">
                          <AlertTitle>配置错误</AlertTitle>
                          <AlertDescription>
                            <ul className="list-disc list-inside space-y-1">
                              {result.config.errors.map((error: string, index: number) => (
                                <li key={index}>{error}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}

                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-white">连接信息</h4>
                        <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                          {JSON.stringify(result.config.info, null, 2)}
                        </pre>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-white">连接 URL（密码已隐藏）</h4>
                        <code className="block bg-slate-950 p-3 rounded-lg text-xs text-slate-300 break-all">
                          {result.config.url}
                        </code>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-white">环境变量</h4>
                        <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                          {JSON.stringify(result.environment, null, 2)}
                        </pre>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* 基础测试结果 */}
            <TabsContent value="basic" className="space-y-4">
              <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white">基础连接测试</CardTitle>
                    <Badge variant={result.success ? 'default' : 'destructive'}>
                      {result.success ? '成功' : '失败'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert variant={result.success ? 'default' : 'destructive'}>
                    <AlertTitle>测试结果</AlertTitle>
                    <AlertDescription>{result.message}</AlertDescription>
                  </Alert>

                  {result.data && (
                    <>
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-white">PostgreSQL 版本</h4>
                        <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                          {result.data.version}
                        </pre>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-white">连接延迟</h4>
                        <Badge variant="outline" className="text-lg">
                          {result.data.latency} ms
                        </Badge>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* 完整测试结果 */}
            <TabsContent value="full" className="space-y-4">
              <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white">完整测试报告</CardTitle>
                    <Badge variant={result.success ? 'default' : 'destructive'}>
                      {result.success ? '成功' : '失败'}
                    </Badge>
                  </div>
                  <CardDescription className="text-slate-400">
                    包含配置、连接、连接池、查询和数据库列表的完整测试
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert variant={result.connection?.success ? 'default' : 'destructive'}>
                    <AlertTitle>连接状态</AlertTitle>
                    <AlertDescription>{result.connection?.message}</AlertDescription>
                  </Alert>

                  {result.config && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-white">配置信息</h4>
                      <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                        {JSON.stringify(result.config, null, 2)}
                      </pre>
                    </div>
                  )}

                  {result.connection && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-white">连接详情</h4>
                      <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                        {JSON.stringify(result.connection, null, 2)}
                      </pre>
                    </div>
                  )}

                  {result.pool && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-white">连接池状态</h4>
                      <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                        {JSON.stringify(result.pool, null, 2)}
                      </pre>
                    </div>
                  )}

                  {result.query && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-white">查询测试</h4>
                      <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                        {JSON.stringify(result.query, null, 2)}
                      </pre>
                    </div>
                  )}

                  {result.databases && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-white">数据库列表</h4>
                      <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-xs text-slate-300">
                        {JSON.stringify(result.databases, null, 2)}
                      </pre>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* 查询测试结果 */}
            <TabsContent value="query" className="space-y-4">
              <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white">查询测试</CardTitle>
                    <Badge variant={result.success ? 'default' : 'destructive'}>
                      {result.success ? '成功' : '失败'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert variant={result.success ? 'default' : 'destructive'}>
                    <AlertTitle>测试结果</AlertTitle>
                    <AlertDescription>{result.message}</AlertDescription>
                  </Alert>

                  {result.tests && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-white">查询测试列表</h4>
                      <div className="space-y-3">
                        {result.tests.map((test: any, index: number) => (
                          <div
                            key={index}
                            className={`p-3 rounded-lg ${
                              test.success ? 'bg-green-950/30' : 'bg-red-950/30'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant={test.success ? 'default' : 'destructive'}>
                                {test.success ? '成功' : '失败'}
                              </Badge>
                              <span className="text-sm text-white font-medium">
                                {test.name}
                              </span>
                            </div>
                            {test.success ? (
                              <pre className="bg-slate-950 p-2 rounded text-xs text-slate-300 overflow-x-auto">
                                {JSON.stringify(test.result, null, 2)}
                              </pre>
                            ) : (
                              <p className="text-sm text-red-400">{test.error}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
