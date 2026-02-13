# Git 远程仓库配置指南

## 问题描述

如果遇到以下错误：
```
fatal: 'origin' does not appear to be a git repository
fatal: Could not read from remote repository.
```

说明项目没有配置 Git 远程仓库（remote）。

## 🚀 快速解决方案

### 方法 1：使用配置脚本（推荐）

```bash
bash scripts/setup-git-remote.sh
```

脚本会引导您：
1. ✅ 检查是否是 Git 仓库
2. ✅ 检查是否已配置远程仓库
3. ✅ 输入 GitHub 仓库地址
4. ✅ 自动添加远程仓库
5. ✅ 测试连接
6. ✅ 显示下一步操作

### 方法 2：手动配置

#### 步骤 1：获取 GitHub 仓库地址

在 GitHub 上：
1. 打开您的仓库
2. 点击绿色的 **Code** 按钮
3. 复制仓库地址（HTTPS 或 SSH）

#### 步骤 2：添加远程仓库

**使用 HTTPS（简单）：**
```bash
git remote add origin https://github.com/your-username/your-repo.git
```

**使用 SSH（推荐，更安全）：**
```bash
git remote add origin git@github.com:your-username/your-repo.git
```

#### 步骤 3：验证配置

```bash
git remote -v
```

应该看到类似输出：
```
origin  git@github.com:your-username/your-repo.git (fetch)
origin  git@github.com:your-username/your-repo.git (push)
```

## 📋 HTTPS vs SSH

| 特性 | HTTPS | SSH |
|------|-------|-----|
| 配置难度 | 简单 | 需要配置 SSH 密钥 |
| 每次推送 | 需要输入密码（或 Token） | 无需密码 |
| 安全性 | 好 | 更好 |
| 推荐场景 | 初学者、简单项目 | 日常开发、生产环境 |

## 🔧 配置 SSH 密钥（如果使用 SSH）

### 1. 生成 SSH 密钥

```bash
# 生成新的 SSH 密钥
ssh-keygen -t ed25519 -C "your_email@example.com"

# 或者使用 RSA（旧系统）
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"
```

### 2. 添加到 SSH 代理

```bash
# 启动 ssh-agent
eval "$(ssh-agent -s)"

# 添加私钥
ssh-add ~/.ssh/id_ed25519

# 或者使用 RSA
ssh-add ~/.ssh/id_rsa
```

### 3. 添加到 GitHub

1. 复制公钥：
```bash
cat ~/.ssh/id_ed25519.pub
```

2. 在 GitHub 上：
   - 进入 **Settings** → **SSH and GPG keys**
   - 点击 **New SSH key**
   - 粘贴公钥内容
   - 点击 **Add SSH key**

### 4. 测试连接

```bash
ssh -T git@github.com
```

成功会看到：
```
Hi your-username! You've successfully authenticated...
```

## 🔐 配置 HTTPS Token（如果使用 HTTPS）

### 1. 创建 Personal Access Token

1. 在 GitHub 上：
   - 进入 **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**
   - 点击 **Generate new token (classic)**
   - 选择权限：
     - `repo` - 完整仓库访问权限
     - `workflow` - GitHub Actions 权限
   - 点击 **Generate token**
   - **复制 Token**（只显示一次）

### 2. 配置 Git 使用 Token

```bash
# 配置用户名和邮箱
git config --global user.name "Your Name"
git config --global user.email "your_email@example.com"

# 推送时会提示输入用户名和密码
# 用户名：GitHub 用户名
# 密码：Personal Access Token（不是 GitHub 密码）
```

### 3. 使用 Git Credential Helper（可选）

```bash
# 保存凭据（HTTPS）
git config --global credential.helper store

# 或使用缓存（临时）
git config --global credential.helper 'cache --timeout=3600'
```

## 📤 推送到远程仓库

### 首次推送

```bash
# 推送 main 分支并设置上游
git push -u origin main
```

### 后续推送

```bash
# 推送当前分支
git push

# 或指定分支
git push origin main
```

### 拉取更新

```bash
# 拉取并合并
git pull origin main

# 或拉取但不合并
git fetch origin
```

## 🔄 更新远程仓库地址

如果需要修改远程仓库地址：

```bash
# 方式 1：使用 set-url
git remote set-url origin git@github.com:new-username/new-repo.git

# 方式 2：删除后重新添加
git remote remove origin
git remote add origin git@github.com:new-username/new-repo.git
```

## 🧪 测试远程仓库连接

```bash
# 测试连接
git ls-remote origin

# 查看远程分支
git branch -r

# 查看远程详细信息
git remote show origin
```

## 🚨 常见问题

### 问题 1：Permission denied (publickey)

**错误信息：**
```
Permission denied (publickey)
fatal: Could not read from remote repository
```

**解决方案：**
1. 检查 SSH 密钥是否配置
2. 添加 SSH 密钥到 GitHub
3. 测试连接：`ssh -T git@github.com`

### 问题 2：Authentication failed

**错误信息：**
```
remote: Invalid username or password
fatal: Authentication failed
```

**解决方案：**
1. 如果使用 HTTPS，检查是否使用 Personal Access Token
2. 如果使用 SSH，检查 SSH 密钥是否正确配置

### 问题 3：仓库不存在

**错误信息：**
```
fatal: repository 'xxx' not found
```

**解决方案：**
1. 检查仓库地址是否正确
2. 确认仓库已创建
3. 确认有访问权限

### 问题 4：分支不匹配

**错误信息：**
```
error: src refspec main does not match any
```

**解决方案：**
```bash
# 检查当前分支
git branch

# 切换到 main 分支
git checkout main

# 如果 main 不存在，创建并切换
git checkout -b main
```

## ✅ 验证配置

运行以下命令验证配置：

```bash
# 查看远程仓库
git remote -v

# 测试连接
git ls-remote origin

# 查看远程分支
git branch -r
```

## 📚 相关文档

- [GitHub 官方文档 - 远程仓库](https://docs.github.com/en/get-started/getting-started-with-git/managing-remote-repositories)
- [GitHub SSH 密钥配置](https://docs.github.com/en/authentication/connecting-to-github-with-ssh)
- [Git 官方文档 - 远程仓库](https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes)

## 🎯 快速检查清单

配置远程仓库前，确保：

- [ ] 已在 GitHub 上创建仓库
- [ ] 已配置 SSH 密钥（如果使用 SSH）
- [ ] 已创建 Personal Access Token（如果使用 HTTPS）
- [ ] 已设置 Git 用户名和邮箱
- [ ] 当前目录是 Git 仓库
- [ ] 已有需要推送的提交
