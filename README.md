# 人生任务规划网站

一个综合型的人生任务规划网站，帮助你管理长期目标、规划日常任务、追踪进度并进行数据分析。

## 项目简介

本项目采用现代化的技术栈，提供用户认证、目标管理、任务规划、数据可视化和社交分享等核心功能。设计风格极简清爽，专注于提升用户体验。

## 🚀 快速开始

**想要快速启动项目？** 查看 [快速启动指南](QUICKSTART.md)

**5分钟快速启动：**
1. 启动 Docker：`docker-compose up -d`
2. 初始化数据库：`cd backend && npm run prisma:generate && npm run prisma:migrate`
3. 启动后端：`npm run dev`
4. 启动前端（新终端）：`cd frontend && npm run dev`
5. 访问 http://localhost:5173

**详细文档：**
- 📖 [快速启动指南](QUICKSTART.md) - 5分钟快速开始
- 📘 [详细设置指南](docs/SETUP_GUIDE.md) - 完整的安装和配置说明
- 📕 [API 文档](docs/API.md) - 所有 API 端点说明
- 📗 [第二阶段总结](docs/PHASE_2_SUMMARY.md) - 已完成功能
- 🔒 [安全配置](frontend/SECURITY.md) - 安全最佳实践
- 🚀 [部署指南](frontend/DEPLOYMENT.md) - 生产环境部署

## 技术栈

### 前端
- **React 18** + **TypeScript** - 核心框架
- **Vite** - 构建工具
- **React Router v6** - 路由管理
- **Zustand** - 状态管理
- **React Query** - 服务器状态管理
- **Ant Design** - UI组件库
- **TailwindCSS** - CSS工具类
- **Recharts** - 数据可视化

### 后端
- **Node.js 20 LTS** + **Express.js** - Web框架
- **TypeScript** - 类型安全
- **PostgreSQL 15** - 主数据库
- **Redis** - 缓存和会话管理
- **Prisma ORM** - 数据库ORM
- **JWT** - 认证
- **bcrypt** - 密码加密

## 项目结构

```
renwuguihua/
├── frontend/          # 前端项目
│   ├── src/
│   │   ├── api/      # API调用层
│   │   ├── components/ # 组件库
│   │   ├── hooks/    # 自定义Hooks
│   │   ├── pages/    # 页面组件
│   │   ├── store/    # Zustand状态管理
│   │   ├── types/    # TypeScript类型
│   │   └── utils/    # 工具函数
│   └── package.json
├── backend/           # 后端项目
│   ├── src/
│   │   ├── config/   # 配置
│   │   ├── controllers/ # 控制器
│   │   ├── middleware/ # 中间件
│   │   ├── routes/   # 路由
│   │   ├── services/ # 业务逻辑
│   │   └── utils/    # 工具函数
│   ├── prisma/
│   │   └── schema.prisma # 数据库模型
│   └── package.json
└── docker-compose.yml # Docker编排
```

## 快速开始

### 前置要求

- Node.js >= 20.0.0
- Docker 和 Docker Compose（用于本地数据库）

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd renwuguihua
```

2. **启动数据库服务**
```bash
docker-compose up -d
```

3. **安装后端依赖**
```bash
cd backend
npm install
```

4. **配置后端环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，设置必要的环境变量
```

5. **初始化数据库**
```bash
npm run prisma:generate
npm run prisma:migrate
```

6. **启动后端服务**
```bash
npm run dev
```

7. **安装前端依赖**（新终端窗口）
```bash
cd frontend
npm install
```

8. **配置前端环境变量**
```bash
cp .env.example .env
# 默认配置已足够开发使用
```

9. **启动前端服务**
```bash
npm run dev
```

10. **访问应用**

打开浏览器访问：http://localhost:5173

## 核心功能

### 1. 用户认证
- 用户注册和登录
- JWT Token认证
- 密码加密存储
- 自动Token刷新

### 2. 目标管理
- 创建长期目标
- 目标分类（职业、健康、教育、财务等）
- 目标分解为里程碑
- 进度追踪（0-100%）
- 优先级管理

### 3. 任务管理
- 日常待办事项
- 任务与目标关联
- 任务状态管理
- 优先级排序
- 截止日期提醒
- 标签系统

### 4. 数据分析
- 目标完成度统计
- 任务分布分析
- 时间统计
- 完成率趋势
- 可视化图表展示

### 5. 社交分享
- 分享目标到社交媒体
- 分享进度和成就

## 开发命令

### 后端
```bash
npm run dev          # 开发模式
npm run build        # 构建项目
npm run start        # 生产模式
npm run prisma:generate # 生成Prisma客户端
npm run prisma:migrate  # 运行数据库迁移
npm run prisma:studio   # 打开Prisma Studio
npm run lint         # 代码检查
npm run format       # 代码格式化
npm run test         # 运行测试
```

### 前端
```bash
npm run dev          # 开发模式
npm run build        # 构建项目
npm run preview      # 预览构建结果
npm run lint         # 代码检查
npm run format       # 代码格式化
```

## API 端点

### 认证
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/me` - 获取当前用户信息

### 目标
- `GET /api/goals` - 获取所有目标
- `POST /api/goals` - 创建目标
- `PUT /api/goals/:id` - 更新目标
- `DELETE /api/goals/:id` - 删除目标

### 任务
- `GET /api/tasks` - 获取所有任务
- `POST /api/tasks` - 创建任务
- `PUT /api/tasks/:id` - 更新任务
- `DELETE /api/tasks/:id` - 删除任务

### 分析
- `GET /api/analytics/overview` - 总览数据
- `GET /api/analytics/goal-progress` - 目标进度
- `GET /api/analytics/task-distribution` - 任务分布

## 环境变量

### 后端 (.env)
```env
NODE_ENV=development
PORT=3001
DATABASE_URL="postgresql://admin:password@localhost:5432/renwuguihua"
REDIS_URL="redis://localhost:6379"
JWT_ACCESS_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
```

### 前端 (.env)
```env
VITE_API_URL=http://localhost:3001/api
```

## 部署

### 推荐方案

**前端：** Vercel 或 Netlify
**后端：** Railway 或 Render
**数据库：** Supabase 或 Railway Postgres
**Redis：** Upstash Redis

详细部署指南请参考项目文档。

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

## 联系方式

如有问题，请提交 Issue 或联系项目维护者。

---

**注意：** 本项目正在积极开发中，部分功能尚未完成。敬请期待！

---

## ✅ 开发进度

### 已完成阶段

#### ✅ Phase 1: 项目初始化
- 项目架构设计
- 技术栈选型
- 基础配置

#### ✅ Phase 2: 后端基础
- Express服务器配置
- Prisma + PostgreSQL连接
- JWT认证系统
- 中间件（认证、验证、错误处理）

#### ✅ Phase 3: 核心API开发
- 用户认证API（注册、登录、登出、Token刷新）
- 目标管理CRUD API
- 任务管理CRUD API
- 数据分析统计API

#### ✅ Phase 4: 前端基础架构
- React + Vite项目配置
- 路由和布局组件
- Axios配置和拦截器
- React Query配置
- Zustand状态管理

#### ✅ Phase 5: 前端页面开发
- 认证页面（登录/注册）
- Dashboard总览页面
- 目标管理页面
- 任务管理页面（看板视图）
- 数据分析页面（图表展示）
- 设置页面

#### ✅ Phase 6: 数据可视化
- Recharts集成
- 目标进度图表
- 任务分布图表
- 时间统计图表
- 完成率趋势图

#### ✅ Phase 7: 优化和测试
- 路由懒加载（React.lazy）
- 代码分割优化
- React Query缓存优化
- 错误边界处理
- 响应式设计适配
- 安全审计和文档

### 项目特性

✨ **已实现：**
- ✅ JWT认证 + 自动Token刷新
- ✅ 目标管理（CRUD + 进度追踪）
- ✅ 任务管理（看板视图 + 状态切换）
- ✅ 数据可视化（饼图、柱状图、折线图）
- ✅ 响应式设计（移动端友好）
- ✅ 路由懒加载（性能优化）
- ✅ 错误边界（错误处理）
- ✅ 代码分割（构建优化）

🔧 **开发中：**
- 🚲 移动端App
- 📧 邮件通知
- 🎯 AI智能推荐
- 💬 社交分享功能

---

**最后更新：** 2026-03-15
**版本：** v1.0.0 (Phase 8 完成) 🎉
