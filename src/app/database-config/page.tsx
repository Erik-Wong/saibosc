'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DatabaseConfigFile {
  description: string;
  version: string;
  connections: Record<string, any>;
}

export default function DatabaseConfigPage() {
  const [config, setConfig] = useState<DatabaseConfigFile | null>(null);
  const [jsonContent, setJsonContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [hasConfigFile, setHasConfigFile] = useState(false);

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/database/config');
      const data = await response.json();

      if (data.success && data.config) {
        setConfig(data.config);
        setJsonContent(JSON.stringify(data.config, null, 2));
        setHasConfigFile(data.hasConfigFile || true);
      } else {
        setHasConfigFile(false);
        setConfig(null);
        setJsonContent('');
      }
    } catch (error) {
      showMessage('error', `加载配置失败: ${error instanceof Error ? error.message : '未知错误'}`);
      setHasConfigFile(false);
    } finally {
      setIsLoading(false);
    }
  };

  const saveConfig = async () => {
    setIsLoading(true);
    try {
      const parsedConfig = JSON.parse(jsonContent);

      const response = await fetch('/api/database/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: parsedConfig,
          createIfNotExists: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        showMessage('success', '配置保存成功');
        await loadConfig();
      } else {
        showMessage('error', data.message || '保存失败');
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        showMessage('error', 'JSON 格式错误，请检查语法');
      } else {
        showMessage('error', `保存失败: ${error instanceof Error ? error.message : '未知错误'}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const deleteConfig = async () => {
    if (!confirm('确定要删除配置文件吗？这将备份当前配置。')) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/database/config', {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showMessage('success', `配置已删除，备份文件: ${data.backupPath}`);
        setConfig(null);
        setJsonContent('');
        setHasConfigFile(false);
      } else {
        showMessage('error', data.message || '删除失败');
      }
    } catch (error) {
      showMessage('error', `删除失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const createNewConfig = () => {
    const newConfig: DatabaseConfigFile = {
      description: '数据库配置文件',
      version: '1.0.0',
      connections: {
        default: {
          name: '默认数据库连接',
          enabled: true,
          数据库配置: {
            host: 'your-server-ip',
            port: 5432,
            database: 'saibosc',
            user: 'saibosc_user',
            password: 'your_secure_password',
          },
          连接选项: {
            ssl: false,
            sslmode: 'prefer',
            connectionTimeoutMillis: 10000,
          },
          连接池配置: {
            max: 10,
            min: 2,
            idleTimeoutMillis: 10000,
            connectionTimeoutMillis: 2000,
          },
        },
      },
    };

    setConfig(newConfig);
    setJsonContent(JSON.stringify(newConfig, null, 2));
  };

  useEffect(() => {
    loadConfig();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* 头部 */}
        <div className="text-center space-y-2 py-8">
          <h1 className="text-4xl font-bold text-white tracking-tight">数据库配置管理</h1>
          <p className="text-slate-400">
            管理外部 PostgreSQL 数据库连接配置
          </p>
          {hasConfigFile && (
            <Badge variant="default" className="mt-2">
              已加载配置文件
            </Badge>
          )}
        </div>

        {/* 消息提示 */}
        {message && (
          <Alert variant={message.type === 'success' ? 'default' : 'destructive'}>
            <AlertTitle>{message.type === 'success' ? '成功' : '错误'}</AlertTitle>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        {/* 配置状态 */}
        <Card className="border-slate-800 bg-slate-900/50">
          <CardHeader>
            <CardTitle className="text-white">配置状态</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  {hasConfigFile ? '当前使用配置文件：database.config.json' : '当前使用环境变量配置'}
                </p>
              </div>
              <div className="flex gap-2">
                {!hasConfigFile && (
                  <Button onClick={createNewConfig} variant="outline" disabled={isLoading}>
                    创建新配置文件
                  </Button>
                )}
                {hasConfigFile && (
                  <Button onClick={deleteConfig} variant="destructive" disabled={isLoading}>
                    删除配置文件
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 配置编辑器 */}
        {config && (
          <Tabs defaultValue="form" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="form">表单编辑</TabsTrigger>
              <TabsTrigger value="json">JSON 编辑</TabsTrigger>
            </TabsList>

            {/* 表单编辑 */}
            <TabsContent value="form">
              <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader>
                  <CardTitle className="text-white">连接配置</CardTitle>
                  <CardDescription className="text-slate-400">
                    配置数据库连接参数
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {config.connections && Object.keys(config.connections).map((key) => (
                    <div key={key} className="space-y-4 p-4 border border-slate-700 rounded-lg">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-white">{key}</h3>
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`enabled-${key}`} className="text-sm text-slate-400">
                            启用
                          </Label>
                          <Switch
                            id={`enabled-${key}`}
                            checked={config.connections[key].enabled}
                            onCheckedChange={(checked) => {
                              const newConfig = { ...config };
                              newConfig.connections[key].enabled = checked;
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>主机地址</Label>
                          <Input
                            value={config.connections[key].数据库配置?.host || ''}
                            onChange={(e) => {
                              const newConfig = { ...config };
                              newConfig.connections[key].数据库配置.host = e.target.value;
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                            placeholder="localhost"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>端口</Label>
                          <Input
                            type="number"
                            value={config.connections[key].数据库配置?.port || 5432}
                            onChange={(e) => {
                              const newConfig = { ...config };
                              newConfig.connections[key].数据库配置.port = parseInt(e.target.value);
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                            placeholder="5432"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>数据库名称</Label>
                          <Input
                            value={config.connections[key].数据库配置?.database || ''}
                            onChange={(e) => {
                              const newConfig = { ...config };
                              newConfig.connections[key].数据库配置.database = e.target.value;
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                            placeholder="saibosc"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>用户名</Label>
                          <Input
                            value={config.connections[key].数据库配置?.user || ''}
                            onChange={(e) => {
                              const newConfig = { ...config };
                              newConfig.connections[key].数据库配置.user = e.target.value;
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                            placeholder="postgres"
                          />
                        </div>

                        <div className="col-span-2 space-y-2">
                          <Label>密码</Label>
                          <Input
                            type="password"
                            value={config.connections[key].数据库配置?.password || ''}
                            onChange={(e) => {
                              const newConfig = { ...config };
                              newConfig.connections[key].数据库配置.password = e.target.value;
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                            placeholder="your_secure_password"
                          />
                        </div>

                        <div className="col-span-2 space-y-2">
                          <div className="flex items-center gap-2">
                            <Switch
                              id={`ssl-${key}`}
                              checked={config.connections[key].连接选项?.ssl || false}
                              onCheckedChange={(checked) => {
                                const newConfig = { ...config };
                                if (!newConfig.connections[key].连接选项) {
                                  newConfig.connections[key].连接选项 = {};
                                }
                                newConfig.connections[key].连接选项.ssl = checked;
                                setConfig(newConfig);
                                setJsonContent(JSON.stringify(newConfig, null, 2));
                              }}
                            />
                            <Label htmlFor={`ssl-${key}`}>启用 SSL</Label>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>最大连接数</Label>
                          <Input
                            type="number"
                            value={config.connections[key].连接池配置?.max || 10}
                            onChange={(e) => {
                              const newConfig = { ...config };
                              if (!newConfig.connections[key].连接池配置) {
                                newConfig.connections[key].连接池配置 = {};
                              }
                              newConfig.connections[key].连接池配置.max = parseInt(e.target.value);
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                            placeholder="10"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>最小连接数</Label>
                          <Input
                            type="number"
                            value={config.connections[key].连接池配置?.min || 2}
                            onChange={(e) => {
                              const newConfig = { ...config };
                              if (!newConfig.connections[key].连接池配置) {
                                newConfig.connections[key].连接池配置 = {};
                              }
                              newConfig.connections[key].连接池配置.min = parseInt(e.target.value);
                              setConfig(newConfig);
                              setJsonContent(JSON.stringify(newConfig, null, 2));
                            }}
                            placeholder="2"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-end gap-2 pt-4">
                    <Button onClick={saveConfig} disabled={isLoading}>
                      {isLoading ? '保存中...' : '保存配置'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* JSON 编辑 */}
            <TabsContent value="json">
              <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader>
                  <CardTitle className="text-white">JSON 编辑</CardTitle>
                  <CardDescription className="text-slate-400">
                    直接编辑 JSON 配置文件
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>配置内容</Label>
                    <Textarea
                      value={jsonContent}
                      onChange={(e) => setJsonContent(e.target.value)}
                      placeholder="{ ... }"
                      className="font-mono text-sm min-h-[500px]"
                    />
                  </div>

                  <div className="flex justify-between">
                    <Button
                      onClick={() => {
                        try {
                          const parsed = JSON.parse(jsonContent);
                          setConfig(parsed);
                          showMessage('success', 'JSON 格式正确');
                        } catch (error) {
                          showMessage('error', 'JSON 格式错误');
                        }
                      }}
                      variant="outline"
                    >
                      验证格式
                    </Button>
                    <Button onClick={saveConfig} disabled={isLoading}>
                      {isLoading ? '保存中...' : '保存配置'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
