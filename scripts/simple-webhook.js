#!/usr/bin/env node

/**
 * 简化版 Webhook 自动部署服务器
 * 专为 1Panel 环境设计
 * 收到 GitHub Webhook 后，自动拉取代码并重启服务
 */

const http = require('http');
const crypto = require('crypto');
const { execSync } = require('child_process');
const fs = require('fs');

// 配置
const config = {
  port: process.env.WEBHOOK_PORT || 8080,
  secret: process.env.WEBHOOK_SECRET || 'change-this-secret',
  projectPath: process.env.PROJECT_PATH || '/www/wwwroot/saibosc',
  logFile: process.env.LOG_FILE || '/var/log/webhook-deploy.log',
  allowedBranches: (process.env.ALLOWED_BRANCHES || 'main,master').split(','),
};

// 日志函数
function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  console.log(logMessage);
  fs.appendFileSync(config.logFile, logMessage, { flag: 'a' });
}

// 验证 GitHub webhook 签名
function verifySignature(payload, signature) {
  const hmac = crypto.createHmac('sha256', config.secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

// 部署函数
async function deploy(branch) {
  try {
    log(`🚀 开始部署分支: ${branch}`);

    // 检查分支是否允许
    if (!config.allowedBranches.includes(branch)) {
      log(`⚠️  分支 ${branch} 不在允许列表中，跳过部署`);
      return { success: false, message: `分支 ${branch} 不允许部署` };
    }

    const startTime = Date.now();

    // 切换到项目目录
    process.chdir(config.projectPath);

    // 拉取最新代码
    log('📥 拉取最新代码...');
    const output = execSync('git fetch origin && git reset --hard origin/' + branch, {
      encoding: 'utf-8',
      cwd: config.projectPath
    });
    log('✅ 代码拉取成功');

    // 安装依赖（如果 package.json 有变化）
    log('📦 检查依赖...');
    try {
      execSync('pnpm install --frozen-lockfile', {
        encoding: 'utf-8',
        cwd: config.projectPath
      });
      log('✅ 依赖安装成功');
    } catch (error) {
      log('⚠️  依赖安装失败，继续...');
    }

    // 重启服务（1Panel 方式）
    log('🔄 重启服务...');
    try {
      // 方法1：使用 1Panel API
      execSync('1panel app restart saibosc', { encoding: 'utf-8' });
      log('✅ 服务重启成功');
    } catch (error) {
      // 方法2：使用 Docker Compose
      try {
        execSync('docker compose restart', { encoding: 'utf-8', cwd: config.projectPath });
        log('✅ 服务重启成功（Docker Compose）');
      } catch (error2) {
        // 方法3：使用 PM2
        try {
          execSync('pm2 restart all', { encoding: 'utf-8' });
          log('✅ 服务重启成功（PM2）');
        } catch (error3) {
          log('⚠️  服务重启失败，请手动重启');
          return { success: false, message: '服务重启失败，请手动重启' };
        }
      }
    }

    const duration = Math.round((Date.now() - startTime) / 1000);
    log(`🎉 部署完成！耗时: ${duration}秒`);

    return { success: true, message: `部署成功，耗时 ${duration} 秒`, duration };
  } catch (error) {
    log(`❌ 部署失败: ${error.message}`);
    return { success: false, message: error.message, error: error.stack };
  }
}

// HTTP 服务器
const server = http.createServer(async (req, res) => {
  // 健康检查
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', uptime: process.uptime() }));
    log('💚 健康检查请求');
    return;
  }

  // Webhook 请求
  if (req.url === '/webhook' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const signature = req.headers['x-hub-signature-256'];
        const event = req.headers['x-github-event'];

        // 验证签名（可选，如果不使用 secret 可以跳过）
        if (signature && !verifySignature(body, signature)) {
          log('⚠️  Webhook 签名验证失败');
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid signature' }));
          return;
        }

        log(`📨 收到 GitHub webhook 事件: ${event}`);

        const payload = JSON.parse(body);

        // 只处理 push 事件
        if (event === 'push') {
          const branch = payload.ref.replace('refs/heads/', '');
          const result = await deploy(branch);

          res.writeHead(result.success ? 200 : 500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } else {
          log(`ℹ️  忽略事件: ${event}`);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: `Event ${event} ignored` }));
        }
      } catch (error) {
        log(`❌ 处理请求失败: ${error.message}`);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: error.message }));
      }
    });

    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

// 启动服务器
server.listen(config.port, () => {
  log('========================================');
  log('  简化版 Webhook 部署服务器启动成功');
  log('========================================');
  log(`📍 端口: ${config.port}`);
  log(`📂 项目路径: ${config.projectPath}`);
  log(`🌐 健康检查: http://localhost:${config.port}/health`);
  log(`🪝 Webhook 端点: http://localhost:${config.port}/webhook`);
  log(`✅ 允许的分支: ${config.allowedBranches.join(', ')}`);
  log('========================================');
});

// 优雅关闭
process.on('SIGTERM', () => {
  log('⚠️  收到 SIGTERM 信号，正在关闭服务器...');
  server.close(() => {
    log('✅ 服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  log('⚠️  收到 SIGINT 信号，正在关闭服务器...');
  server.close(() => {
    log('✅ 服务器已关闭');
    process.exit(0);
  });
});
