# 一键修复数据库问题

## 遇到数据库问题？

只需运行一个命令：

```bash
bash scripts/fix-database.sh
```

## 这个命令能解决什么问题？

- ✅ `partners` 表不存在
- ✅ 其他表缺失
- ✅ 数据库连接失败
- ✅ 数据初始化问题
- ✅ 数据丢失

## 工作原理

1. 停止所有服务
2. 启动数据库
3. 检查所有必需的表是否存在
4. 自动创建缺失的表
5. 自动添加示例数据
6. 重启应用服务

## 示例输出

```
================================
  检查数据表状态
================================

[✓] consultations 表已存在
[!] partners 表不存在

发现 1 个缺失的表，开始初始化...
缺失的表: partners

[→] 执行数据库初始化脚本...
[✓] 数据库表初始化成功

已创建的表：
  ✓ partners

================================
  修复完成
================================
```

## 验证结果

修复完成后，访问管理后台：
- 主站: http://localhost
- 管理平台: http://localhost/admin

或者查看表列表：

```bash
docker compose exec -T db psql -U saibosc_user -d website_sbsc -c "\dt"
```

## 其他命令

| 命令 | 功能 |
|------|------|
| `bash scripts/deploy.sh status` | 查看服务状态 |
| `bash scripts/deploy.sh logs` | 查看日志 |
| `bash scripts/deploy.sh restart` | 重启服务 |
| `bash scripts/verify.sh` | 验证配置 |

## 详细文档

- [完整修复指南](./FIX_PARTNERS_TABLE.md)
- [部署与故障排除](./DEPLOYMENT_TROUBLESHOOTING.md)
- [快速开始指南](./QUICK_START.md)
