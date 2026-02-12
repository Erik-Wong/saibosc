#!/usr/bin/env python3
"""
简化版 Webhook 自动部署服务器
专为 1Panel 环境设计
收到 GitHub Webhook 后，自动拉取代码并重启服务
"""

import os
import sys
import json
import subprocess
import hashlib
import hmac
import logging
from http.server import HTTPServer, BaseHTTPRequestHandler
from datetime import datetime

# 配置
config = {
    'port': int(os.getenv('WEBHOOK_PORT', 8080)),
    'secret': os.getenv('WEBHOOK_SECRET', 'change-this-secret'),
    'project_path': os.getenv('PROJECT_PATH', '/www/wwwroot/saibosc'),
    'log_file': os.getenv('LOG_FILE', '/var/log/simple-webhook.log'),
    'allowed_branches': os.getenv('ALLOWED_BRANCHES', 'main,master').split(','),
}

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(config['log_file'])
    ]
)

logger = logging.getLogger(__name__)


def log(message):
    """记录日志"""
    logger.info(message)


def verify_signature(payload, signature):
    """验证 GitHub webhook 签名"""
    if not signature:
        return True  # 如果没有配置 secret，跳过验证

    expected_signature = 'sha256=' + hmac.new(
        config['secret'].encode(),
        payload,
        hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(signature, expected_signature)


def deploy(branch):
    """执行部署"""
    try:
        log(f'🚀 开始部署分支: {branch}')

        # 检查分支是否允许
        if branch not in config['allowed_branches']:
            log(f'⚠️  分支 {branch} 不在允许列表中，跳过部署')
            return {'success': False, 'message': f'分支 {branch} 不允许部署'}

        start_time = datetime.now()

        # 切换到项目目录
        os.chdir(config['project_path'])

        # 拉取最新代码
        log('📥 拉取最新代码...')
        subprocess.run(
            ['git', 'fetch', 'origin'],
            check=True,
            cwd=config['project_path'],
            capture_output=True
        )
        subprocess.run(
            ['git', 'reset', '--hard', f'origin/{branch}'],
            check=True,
            cwd=config['project_path'],
            capture_output=True
        )
        log('✅ 代码拉取成功')

        # 安装依赖（如果 package.json 有变化）
        log('📦 检查依赖...')
        try:
            subprocess.run(
                ['pnpm', 'install', '--frozen-lockfile'],
                check=True,
                cwd=config['project_path'],
                capture_output=True
            )
            log('✅ 依赖安装成功')
        except subprocess.CalledProcessError:
            log('⚠️  依赖安装失败，继续...')

        # 重启服务（1Panel 方式）
        log('🔄 重启服务...')
        try:
            # 方法1：使用 1Panel API
            subprocess.run(
                ['1panel', 'app', 'restart', 'saibosc'],
                check=True,
                capture_output=True
            )
            log('✅ 服务重启成功（1Panel）')
        except (subprocess.CalledProcessError, FileNotFoundError):
            try:
                # 方法2：使用 Docker Compose
                subprocess.run(
                    ['docker', 'compose', 'restart'],
                    check=True,
                    cwd=config['project_path'],
                    capture_output=True
                )
                log('✅ 服务重启成功（Docker Compose）')
            except (subprocess.CalledProcessError, FileNotFoundError):
                try:
                    # 方法3：使用 PM2
                    subprocess.run(
                        ['pm2', 'restart', 'all'],
                        check=True,
                        capture_output=True
                    )
                    log('✅ 服务重启成功（PM2）')
                except (subprocess.CalledProcessError, FileNotFoundError):
                    log('⚠️  服务重启失败，请手动重启')
                    return {'success': False, 'message': '服务重启失败，请手动重启'}

        duration = int((datetime.now() - start_time).total_seconds())
        log(f'🎉 部署完成！耗时: {duration}秒')

        return {'success': True, 'message': f'部署成功，耗时 {duration} 秒', 'duration': duration}
    except Exception as e:
        log(f'❌ 部署失败: {str(e)}')
        return {'success': False, 'message': str(e)}


class WebhookHandler(BaseHTTPRequestHandler):
    """Webhook 请求处理器"""

    def do_GET(self):
        """处理 GET 请求"""
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            response = {'status': 'ok'}
            self.wfile.write(json.dumps(response).encode())
            log('💚 健康检查请求')
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')

    def do_POST(self):
        """处理 POST 请求"""
        if self.path == '/webhook':
            try:
                # 获取请求体
                content_length = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_length)

                # 获取签名和事件类型
                signature = self.headers.get('X-Hub-Signature-256', '')
                event = self.headers.get('X-GitHub-Event', '')

                # 验证签名
                if signature and not verify_signature(body, signature):
                    log('⚠️  Webhook 签名验证失败')
                    self.send_response(403)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    response = {'error': 'Invalid signature'}
                    self.wfile.write(json.dumps(response).encode())
                    return

                log(f'📨 收到 GitHub webhook 事件: {event}')

                payload = json.loads(body.decode('utf-8'))

                # 只处理 push 事件
                if event == 'push':
                    branch = payload['ref'].replace('refs/heads/', '')
                    result = deploy(branch)

                    if result['success']:
                        self.send_response(200)
                    else:
                        self.send_response(500)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps(result).encode())
                else:
                    log(f'ℹ️  忽略事件: {event}')
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    response = {'message': f'Event {event} ignored'}
                    self.wfile.write(json.dumps(response).encode())
            except Exception as e:
                log(f'❌ 处理请求失败: {str(e)}')
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                response = {'error': str(e)}
                self.wfile.write(json.dumps(response).encode())
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')

    def log_message(self, format, *args):
        """禁用默认的请求日志"""
        pass


def main():
    """主函数"""
    log('========================================')
    log('  简化版 Webhook 部署服务器启动成功')
    log('========================================')
    log(f'📍 端口: {config["port"]}')
    log(f'📂 项目路径: {config["project_path"]}')
    log(f'🌐 健康检查: http://localhost:{config["port"]}/health')
    log(f'🪝 Webhook 端点: http://localhost:{config["port"]}/webhook')
    log(f'✅ 允许的分支: {", ".join(config["allowed_branches"])}')
    log('========================================')

    # 启动服务器
    server = HTTPServer(('0.0.0.0', config['port']), WebhookHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log('⚠️  收到中断信号，正在关闭服务器...')
        server.shutdown()
        log('✅ 服务器已关闭')


if __name__ == '__main__':
    main()
