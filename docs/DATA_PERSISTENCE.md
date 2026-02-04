# 数据持久化与备份指南

## 问题说明

重新部署后，数据库内容记录不一致的问题通常是由于以下原因导致的：

1. **数据库临时性**：`coze-coding-dev-sdk` 的 `getDb()` 可能使用的是临时数据库
2. **缺少持久化机制**：没有自动化的数据初始化和备份机制
3. **部署时数据丢失**：每次部署时数据库被清空或重新创建

## 解决方案

为了解决部署后数据不一致的问题，我们实现了以下功能：

### 1. 数据库初始化 API

**端点**：`GET / POST /api/database/init`

**功能**：
- `GET`：检查数据库是否已初始化
- `POST`：初始化数据库默认数据（包括网站板块和主题设置）

**使用方法**：

```bash
# 检查数据库状态
curl http://localhost:5000/api/database/init

# 初始化数据库
curl -X POST http://localhost:5000/api/database/init \
  -H "Content-Type: application/json" \
  -d '{"force": false}'
```

### 2. 数据导出 API

**端点**：`GET /api/database/export`

**功能**：导出所有数据库数据到 JSON 格式

**使用方法**：

```bash
curl http://localhost:5000/api/database/export -o backup.json
```

**导出数据结构**：

```json
{
  "version": "1.0",
  "exportedAt": "2026-02-04T09:24:48.539Z",
  "data": {
    "sections": [...],      // 网站板块数据
    "consultations": [...], // 咨询记录数据
    "theme": {...}          // 主题设置
  }
}
```

### 3. 数据导入 API

**端点**：`POST /api/database/import`

**功能**：从 JSON 文件导入数据

**使用方法**：

```bash
curl -X POST http://localhost:5000/api/database/import \
  -H "Content-Type: application/json" \
  -d @backup.json
```

### 4. 管理平台数据管理功能

在管理平台中，我们添加了"数据管理"标签页，提供可视化操作界面：

- **数据库状态**：查看当前数据库中的数据统计
- **初始化数据库**：一键初始化默认数据
- **导出数据**：下载备份 JSON 文件
- **导入数据**：上传备份文件恢复数据

## 部署后数据恢复流程

### 方案一：使用管理平台（推荐）

1. 访问管理平台：`https://saibosc.com/admin`
2. 切换到"数据管理"标签页
3. 点击"导出数据"下载备份文件（可选，用于安全备份）
4. 如果数据为空，点击"初始化数据库"恢复默认数据
5. 如需恢复特定数据，点击"选择文件并导入"上传备份文件

### 方案二：使用 API 脚本

```bash
# 1. 检查数据库状态
curl http://localhost:5000/api/database/init

# 2. 如果数据为空，初始化数据库
curl -X POST http://localhost:5000/api/database/init

# 3. 导出当前数据（用于备份）
curl http://localhost:5000/api/database/export -o backup-$(date +%Y%m%d).json

# 4. 导入备份数据（如需恢复）
curl -X POST http://localhost:5000/api/database/import \
  -H "Content-Type: application/json" \
  -d @backup-20260204.json
```

### 方案三：自动初始化（最简单）

管理平台在加载时会自动检查数据库状态，如果发现数据为空，会自动调用初始化 API。因此，您只需要：

1. 访问管理平台：`https://saibosc.com/admin`
2. 等待页面加载完成
3. 数据库会自动初始化

## 定期备份建议

为了避免数据丢失，建议定期备份数据库：

### 1. 手动备份

```bash
# 每周备份一次
curl http://localhost:5000/api/database/export -o backup-weekly.json
```

### 2. 使用管理平台

1. 访问管理平台 → 数据管理
2. 点击"导出数据"
3. 保存备份文件

### 3. 定时备份（可选）

可以设置 cron 任务定期备份数据：

```bash
# 每天凌晨 2 点备份
0 2 * * * curl http://localhost:5000/api/database/export -o /backups/database-$(date +\%Y\%m\%d).json
```

## 数据迁移流程

如果您需要将数据从一个环境迁移到另一个环境：

1. **源环境导出数据**：
   ```bash
   curl http://source-env.com/api/database/export -o backup.json
   ```

2. **目标环境导入数据**：
   ```bash
   curl -X POST http://target-env.com/api/database/import \
     -H "Content-Type: application/json" \
     -d @backup.json
   ```

3. **验证数据完整性**：
   ```bash
   curl http://target-env.com/api/website-sections
   curl http://target-env.com/api/consultations
   curl http://target-env.com/api/theme-settings
   ```

## 注意事项

1. **导入会覆盖数据**：导入操作会更新已存在的记录，请谨慎操作
2. **备份重要数据**：在进行任何操作前，建议先导出当前数据作为备份
3. **数据格式**：导入的 JSON 文件必须是导出 API 生成的格式
4. **权限要求**：管理平台需要登录权限才能访问数据管理功能

## 故障排除

### 问题 1：初始化后数据仍然为空

**解决方案**：
1. 检查 API 端点是否正常：`curl http://localhost:5000/api/database/init`
2. 查看浏览器控制台是否有错误信息
3. 手动调用初始化 API

### 问题 2：导入失败

**解决方案**：
1. 检查 JSON 文件格式是否正确
2. 确认文件大小不超过限制
3. 查看服务器日志了解详细错误信息

### 问题 3：管理平台无法加载数据

**解决方案**：
1. 检查网络连接
2. 清除浏览器缓存
3. 检查 API 端点是否可访问

## 技术实现

### 数据库连接

项目使用 `coze-coding-dev-sdk` 的 `getDb()` 方法获取数据库连接：

```typescript
import { getDb } from "coze-coding-dev-sdk";

const db = await getDb();
```

### 数据初始化

`websiteSectionManager.initializeDefaultData()` 方法会检查数据库中是否已有数据，如果没有则插入默认数据：

```typescript
async initializeDefaultData(): Promise<void> {
  const db = await getDb();
  const existing = await db
    .select()
    .from(websiteSections)
    .where(eq(websiteSections.sectionKey, "advantages"));

  if (existing.length > 0) {
    return; // 已有数据，不重复初始化
  }

  // 插入默认数据
  await db.insert(websiteSections).values(defaultData);
}
```

### 数据持久化

所有数据操作都通过 API 端点进行，确保数据的一致性和可追溯性。每个管理器类都提供了完整的 CRUD 操作：

- `createSection()` / `createConsultation()`
- `getSectionById()` / `getConsultationById()`
- `updateSection()` / `updateConsultation()`
- `deleteSection()` / `deleteConsultation()`

## 总结

通过实现数据库初始化、导出和导入功能，我们解决了部署后数据不一致的问题。现在您可以：

1. ✅ 自动初始化数据库默认数据
2. ✅ 随时导出数据备份
3. ✅ 快速恢复数据
4. ✅ 在不同环境之间迁移数据
5. ✅ 通过管理平台可视化操作

建议在每次部署后，访问管理平台的"数据管理"页面，确保数据已正确初始化。
