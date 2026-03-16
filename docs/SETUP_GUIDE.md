# 项目设置指南

## 前置要求

在开始之前，请确保您的系统已安装以下软件：

1. **Node.js** (版本 >= 20.0.0)
   - 下载地址: https://nodejs.org/

2. **Docker Desktop** (用于运行 PostgreSQL 和 Redis)
   - 下载地址: https://www.docker.com/products/docker-desktop/

3. **Git** (可选，用于版本控制)
   - 下载地址: https://git-scm.com/

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd renwuguihua
```

### 2. 启动数据库服务

首先确保 Docker Desktop 正在运行，然后执行：

```bash
docker-compose up -d
```

这将在后台启动 PostgreSQL 和 Redis 服务。

验证服务状态：
```bash
docker-compose ps
```

查看日志（如果遇到问题）：
```bash
docker-compose logs
```

停止服务：
```bash
docker-compose down
```

### 3. 设置后端

#### Windows 用户：

**选项 A：使用 PowerShell 脚本**
```powershell
cd backend
.\scripts\setup.ps1
```

**选项 B：手动设置**

```powershell
cd backend

# 1. 创建环境变量文件
Copy-Item .env.example .env

# 2. 安装依赖
npm install

# 3. 生成 Prisma 客户端
npm run prisma:generate

# 4. 运行数据库迁移
npm run prisma:migrate

# 5. 启动开发服务器
npm run dev
```

#### Linux/Mac 用户：

```bash
cd backend

# 1. 创建环境变量文件
cp .env.example .env

# 2. 安装依赖
npm install

# 3. 生成 Prisma 客户端
npm run prisma:generate

# 4. 运行数据库迁移
npm run prisma:migrate

# 5. 启动开发服务器
npm run dev
```

后端服务器将在 http://localhost:3001 启动

### 4. 设置前端（新终端窗口）

#### Windows 用户：

**选项 A：使用 PowerShell 脚本**
```powershell
cd frontend
.\scripts\setup.ps1
```

**选项 B：手动设置**

```powershell
cd frontend

# 1. 创建环境变量文件
Copy-Item .env.example .env

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
```

#### Linux/Mac 用户：

```bash
cd frontend

# 1. 创建环境变量文件
cp .env.example .env

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
```

前端开发服务器将在 http://localhost:5173 启动

## 验证安装

### 检查数据库连接

1. 访问健康检查端点：
   ```bash
   curl http://localhost:3001/health
   ```

2. 或者打开浏览器访问：
   ```
   http://localhost:3001/health
   ```

应该看到类似以下的响应：
```json
{
  "status": "ok",
  "timestamp": "2026-03-15T...",
  "environment": "development"
}
```

### 检查 API 端点

访问 API 根路径：
```
http://localhost:3001/api
```

应该看到可用的 API 端点列表。

## 开发工具

### Prisma Studio（数据库可视化管理）

```bash
cd backend
npm run prisma:studio
```

这将打开一个 Web 界面，您可以查看和编辑数据库中的数据。

### 浏览 Redis

使用 Redis CLI：
```bash
docker exec -it renwuguihua-redis redis-cli
```

或者使用 GUI 工具如 RedisInsight。

## 常见问题

### Docker 无法启动

**问题**: `unable to get image` 或 `The system cannot find the file specified`

**解决方案**:
1. 确保 Docker Desktop 正在运行
2. 检查 Docker Desktop 设置中的资源分配
3. 尝试重启 Docker Desktop

### 端口冲突

**问题**: `Error: listen EADDRINUSE: address already in use`

**解决方案**:
1. 检查哪个程序占用了端口：
   ```bash
   # Windows
   netstat -ano | findstr :3001
   netstat -ano | findstr :5173

   # Linux/Mac
   lsof -i :3001
   lsof -i :5173
   ```

2. 终止占用端口的进程，或修改 .env 文件中的端口号

### Prisma 迁移失败

**问题**: 迁移时出现错误

**解决方案**:
1. 确保数据库服务正在运行
2. 检查 DATABASE_URL 配置是否正确
3. 尝试重置数据库：
   ```bash
   cd backend
   npm run prisma:migrate reset
   ```

### npm install 失败

**问题**: 安装依赖时出错

**解决方案**:
1. 清除 npm 缓存：
   ```bash
   npm cache clean --force
   ```

2. 删除 node_modules 和 package-lock.json：
   ```bash
   rm -rf node_modules package-lock.json
   ```

3. 重新安装：
   ```bash
   npm install
   ```

## 环境变量配置

### 后端 (.env)

```env
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL="postgresql://admin:password@localhost:5432/renwuguihua"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_ACCESS_SECRET=your-super-secret-access-token-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key-change-this-in-production
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Frontend
FRONTEND_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 前端 (.env)

```env
VITE_API_URL=http://localhost:3001/api

# App Configuration
VITE_APP_NAME=人生任务规划
```

## 生产环境部署

生产环境的设置有所不同。请参考 [DEPLOYMENT.md](./DEPLOYMENT.md) 获取详细信息。

## 下一步

设置完成后，您可以：

1. 查看 [API 文档](./API.md) 了解可用的 API 端点
2. 开始开发新功能
3. 运行测试：`npm test`
4. 查看项目 README 了解项目结构

## 获取帮助

如果遇到问题：

1. 查看本文档的"常见问题"部分
2. 检查项目 Issues
3. 提交新的 Issue 并附上错误日志
