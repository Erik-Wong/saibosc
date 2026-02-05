import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import { readdirSync } from 'fs';

/**
 * GET /api/database/config/export
 * 导出数据库配置文件
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const format = searchParams.get('format') || 'json';

    const configPath = resolve(process.cwd(), 'database.config.json');

    if (!existsSync(configPath)) {
      return NextResponse.json(
        {
          success: false,
          message: '配置文件不存在',
        },
        { status: 404 }
      );
    }

    const content = readFileSync(configPath, 'utf-8');
    const config = JSON.parse(content);

    if (format === 'json') {
      // 返回 JSON 格式
      return NextResponse.json({
        success: true,
        config: config,
        timestamp: new Date().toISOString(),
      });
    } else if (format === 'download') {
      // 返回文件下载
      const filename = `database.config.${Date.now()}.json`;

      return new NextResponse(content, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: '不支持的格式',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('[Database Config Export Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `导出配置失败: ${error instanceof Error ? error.message : '未知错误'}`,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/database/config/import
 * 导入数据库配置文件
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { config, overwrite } = body;

    if (!config) {
      return NextResponse.json(
        {
          success: false,
          message: '配置内容不能为空',
        },
        { status: 400 }
      );
    }

    const configPath = resolve(process.cwd(), 'database.config.json');

    // 如果配置文件已存在且不覆盖
    if (existsSync(configPath) && !overwrite) {
      // 备份现有配置
      const backupDir = resolve(process.cwd(), 'config-backups');
      if (!existsSync(backupDir)) {
        mkdirSync(backupDir, { recursive: true });
      }

      const backupPath = resolve(
        backupDir,
        `database.config.backup.${Date.now()}.json`
      );

      const existingContent = readFileSync(configPath, 'utf-8');
      writeFileSync(backupPath, existingContent, 'utf-8');

      return NextResponse.json(
        {
          success: false,
          message: '配置文件已存在',
          hasBackup: true,
          backupPath: backupPath,
          needsOverwrite: true,
        },
        { status: 409 }
      );
    }

    // 验证配置结构
    if (!config.connections || typeof config.connections !== 'object') {
      return NextResponse.json(
        {
          success: false,
          message: '配置格式错误：缺少 connections 字段',
        },
        { status: 400 }
      );
    }

    // 保存配置文件
    writeFileSync(
      configPath,
      JSON.stringify(config, null, 2),
      'utf-8'
    );

    return NextResponse.json({
      success: true,
      message: '配置文件导入成功',
    });
  } catch (error) {
    console.error('[Database Config Import Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `导入配置失败: ${error instanceof Error ? error.message : '未知错误'}`,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/database/config/backups
 * 获取配置备份列表
 */
export async function getBackups() {
  try {
    const backupDir = resolve(process.cwd(), 'config-backups');

    if (!existsSync(backupDir)) {
      return NextResponse.json({
        success: true,
        backups: [],
      });
    }

    const files = readdirSync(backupDir)
      .filter((file) => file.startsWith('database.config.backup.') && file.endsWith('.json'))
      .map((file) => {
        const filePath = resolve(backupDir, file);
        const { statSync } = require('fs');
        const stats = statSync(filePath);

        return {
          filename: file,
          path: filePath,
          size: stats.size,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime,
        };
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return NextResponse.json({
      success: true,
      backups: files,
    });
  } catch (error) {
    console.error('[Database Config Backups Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `获取备份列表失败: ${error instanceof Error ? error.message : '未知错误'}`,
      },
      { status: 500 }
    );
  }
}

// 处理 GET 请求中的 backups 路径
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const action = searchParams.get('action');

  if (action === 'backups') {
    return getBackups();
  }

  // 默认导出逻辑
  return await GET(req);
}
