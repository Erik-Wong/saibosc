# ================================
# 多阶段构建 Dockerfile
# 阶段 1: 依赖安装
# 阶段 2: 构建
# 阶段 3: 运行时
# ================================

# --------------------
# 阶段 1: 依赖安装
# --------------------
FROM node:20-slim AS deps

# 安装系统依赖
RUN apt-get update && apt-get install -y \
    openssl \
    && rm -rf /var/lib/apt/lists/*

# 设置工作目录
WORKDIR /app

# 复制包管理文件
COPY package.json pnpm-lock.yaml* ./

# 安装 pnpm
RUN npm install -g pnpm

# 安装依赖
RUN pnpm install --frozen-lockfile --prod=false

# --------------------
# 阶段 2: 构建
# --------------------
FROM node:20-slim AS builder

# 安装构建依赖
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# 安装 pnpm
RUN npm install -g pnpm

# 设置工作目录
WORKDIR /app

# 复制依赖
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 安装所有依赖（包括 devDependencies）
RUN pnpm install --frozen-lockfile

# 设置环境变量
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV NEXT_PUBLIC_SITE_URL=https://saibosc.com

# 构建应用
RUN pnpm run build

# --------------------
# 阶段 3: 运行时
# --------------------
FROM node:20-slim AS runner

# 安装运行时依赖
RUN apt-get update && apt-get install -y \
    openssl \
    dumb-init \
    wget \
    && rm -rf /var/lib/apt/lists/*

# 创建非 root 用户
RUN groupadd -r nodejs && useradd -r -g nodejs nodejs

# 设置工作目录
WORKDIR /app

# 复制必要的文件
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# 复制数据库配置和迁移文件
COPY --from=builder /app/src/db ./src/db
COPY --from=builder /app/drizzle.config.ts ./drizzle.config.ts

# 复制数据库配置文件（支持 example 作为后备）
COPY --from=builder /app/database.config*.json ./

# 复制依赖（只包含 production）
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# 设置环境变量
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV PORT 5000

# 创建日志目录
RUN mkdir -p /app/logs && chown -R nodejs:nodejs /app/logs

# 切换到非 root 用户
USER nodejs

# 暴露端口
EXPOSE 5000

# 使用 dumb-init 作为 PID 1
ENTRYPOINT ["dumb-init", "--"]

# 启动应用
CMD ["node", "server.js"]
