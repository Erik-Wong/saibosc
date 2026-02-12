#!/usr/bin/env node

/**
 * Webhook 自动部署服务器
 * 用于接收 GitHub/GitLab webhook 事件并触发自动部署
 */

const http = require('http');
const crypto = require('crypto');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// 配置
const config = {
  port: process.env.WEBHOOK_PORT || 8080,
  secret: process.env.WEBHOOK_SECRET || 'your-secret-key',
  projectDir: process.env.PROJECT_DIR || '/root/saibosc',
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
function verifyGitHubSignature(payload, signature) {
  const hmac = crypto.createHmac('sha256', config.secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

// 验证 GitLab webhook token
function verifyGitLabToken(token) {
  return token === config.secret;
}

// 部署函数
async function deploy(branch) {
  try {
    log(`开始部署分支: ${branch}`);

    // 检查分支是否允许
    if (!config.allowedBranches.includes(branch)) {
      log(`分支 ${branch} 不在允许列表中，跳过部署`);
      return { success: false, message: `分支 ${branch} 不允许部署` };
    }

    const startTime = Date.now();

    // 切换到项目目录
    process.chdir(config.projectDir);

    // 停止旧容器
    log('停止旧容器...');
    try {
      execSync('docker compose down', { stdio: 'inherit' });
    } catch (error) {
      log('停止容器失败（可能已经停止）: ' + error.message);
    }

    // 拉取最新代码
    log('拉取最新代码...');
    execSync(`git fetch origin ${branch}`, { stdio: 'inherit' });
    execSync(`git reset --hard origin/${branch}`, { stdio: 'inherit' });

    // 构建新镜像
    log('构建新镜像...');
    execSync('docker build -t saibosc-app:latest .', { stdio: 'inherit' });

    // 启动服务
    log('启动服务...');
    execSync('docker compose up -d', { stdio: 'inherit' });

    // 等待服务启动
    log('等待服务启动...');
    await new Promise(resolve => setTimeout(resolve, 10000));

    // 检查服务状态
    log('检查服务状态...');
    const status = execSync('docker compose ps', { encoding: 'utf-8' });
    log(status);

    // 清理旧镜像
    log('清理旧镜像...');
    try {
      execSync('docker image prune -af --filter "until=72h"', { stdio: 'inherit' });
    } catch (error) {
      log('清理镜像失败: ' + error.message);
    }

    const duration = Math.round((Date.now() - startTime) / 1000);
    log(`✅ 部署完成！耗时: ${duration}秒`);

    return { success: true, message: `部署成功，耗时 ${duration} 秒`, duration, status };
  } catch (error) {
    log(`❌ 部署失败: ${error.message}`);
    return { success: false, message: error.message, error: error.stack };
  }
}

// HTTP 服务器
const server = http.createServer(async (req, res) => {
  const startTime = Date.now();

  // 处理健康检查
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', uptime: process.uptime() }));
    log('健康检查请求');
    return;
  }

  // 处理 webhook 请求
  if (req.url === '/webhook' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const signature = req.headers['x-hub-signature-256'];
        const gitlabToken = req.headers['x-gitlab-token'];
        const event = req.headers['x-github-event'];
        const gitlabEvent = req.headers['x-gitlab-event'];

        // GitHub webhook
        if (signature && event) {
          if (!verifyGitHubSignature(body, signature)) {
            log('GitHub webhook 签名验证失败');
            res.writeHead(403, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Invalid signature' }));
            return;
          }

          log(`收到 GitHub webhook 事件: ${event}`);

          const payload = JSON.parse(body);

          // 只处理 push 事件
          if (event === 'push') {
            const branch = payload.ref.replace('refs/heads/', '');
            const result = await deploy(branch);

            res.writeHead(result.success ? 200 : 500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          } else {
            log(`忽略 GitHub 事件: ${event}`);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: `Event ${event} ignored` }));
          }
        }
        // GitLab webhook
        else if (gitlabToken && gitlabEvent) {
          if (!verifyGitLabToken(gitlabToken)) {
            log('GitLab webhook token 验证失败');
            res.writeHead(403, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Invalid token' }));
            return;
          }

          log(`收到 GitLab webhook 事件: ${gitlabEvent}`);

          const payload = JSON.parse(body);

          // 只处理 push 事件
          if (gitlabEvent === 'Push Hook') {
            const branch = payload.ref.replace('refs/heads/', '');
            const result = await deploy(branch);

            res.writeHead(result.success ? 200 : 500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          } else {
            log(`忽略 GitLab 事件: ${gitlabEvent}`);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: `Event ${gitlabEvent} ignored` }));
          }
        }
        // 简单的 webhook（无签名验证）
        else {
          log('收到简单的 webhook 请求（无签名验证）');
          const payload = JSON.parse(body);
          const branch = payload.branch || 'main';
          const result = await deploy(branch);

          res.writeHead(result.success ? 200 : 500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        }
      } catch (error) {
        log(`处理 webhook 请求失败: ${error.message}`);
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
  log(`Webhook 服务器启动成功，端口: ${config.port}`);
  log(`健康检查: http://localhost:${config.port}/health`);
  log(`Webhook 端点: http://localhost:${config.port}/webhook`);
  log(`允许的分支: ${config.allowedBranches.join(', ')}`);
});

// 优雅关闭
process.on('SIGTERM', () => {
  log('收到 SIGTERM 信号，正在关闭服务器...');
  server.close(() => {
    log('服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  log('收到 SIGINT 信号，正在关闭服务器...');
  server.close(() => {
    log('服务器已关闭');
    process.exit(0);
  });
});
