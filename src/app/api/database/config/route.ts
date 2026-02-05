import { NextRequest, NextResponse } from 'next/server';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

/**
 * GET /api/database/config
 * 获取数据库配置文件
 */
export async function GET(req: NextRequest) {
  try {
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

    // 隐藏密码
    const maskedConfig = JSON.parse(JSON.stringify(config));
    if (maskedConfig.connections) {
      for (const key in maskedConfig.connections) {
        if (maskedConfig.connections[key].数据库配置?.password) {
          maskedConfig.connections[key].数据库配置.password = '***HIDDEN***';
        }
      }
    }

    return NextResponse.json({
      success: true,
      config: maskedConfig,
      hasConfigFile: true,
    });
  } catch (error) {
    console.error('[Database Config GET Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `获取配置文件失败: ${error instanceof Error ? error.message : '未知错误'}`,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/database/config
 * 保存数据库配置文件
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { config, createIfNotExists } = body;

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

    // 如果配置文件不存在且不自动创建
    if (!existsSync(configPath) && !createIfNotExists) {
      return NextResponse.json(
        {
          success: false,
          message: '配置文件不存在',
          hasConfigFile: false,
        },
        { status: 404 }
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
      message: '配置文件保存成功',
    });
  } catch (error) {
    console.error('[Database Config POST Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `保存配置文件失败: ${error instanceof Error ? error.message : '未知错误'}`,
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/database/config
 * 删除数据库配置文件
 */
export async function DELETE(req: NextRequest) {
  try {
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

    // 备份配置文件
    const backupPath = resolve(process.cwd(), `database.config.backup.${Date.now()}.json`);
    const content = readFileSync(configPath, 'utf-8');
    writeFileSync(backupPath, content, 'utf-8');

    // 删除配置文件
    const { unlinkSync } = await import('fs');
    unlinkSync(configPath);

    return NextResponse.json({
      success: true,
      message: '配置文件已删除',
      backupPath: backupPath,
    });
  } catch (error) {
    console.error('[Database Config DELETE Error]', error);

    return NextResponse.json(
      {
        success: false,
        message: `删除配置文件失败: ${error instanceof Error ? error.message : '未知错误'}`,
      },
      { status: 500 }
    );
  }
}
