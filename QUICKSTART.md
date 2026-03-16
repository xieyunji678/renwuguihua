# 快速启动指南

## 🚀 5分钟快速开始

### 第一步：启动 Docker 服务

1. 确保 **Docker Desktop** 已启动
2. 在项目根目录运行：
```bash
docker-compose up -d
```

等待服务启动完成（可能需要1-2分钟）。

### 第二步：初始化数据库

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

### 第三步：启动后端服务

```bash
npm run dev
```

后端将在 http://localhost:3001 启动

### 第四步：启动前端服务（新终端窗口）

```bash
cd frontend
npm run dev
```

前端将在 http://localhost:5173 启动

### 第五步：测试应用

打开浏览器访问：http://localhost:5173

## 📋 可用的 npm 脚本

### 后端
```bash
npm run dev          # 开发模式（热重载）
npm run build        # 构建生产版本
npm run start        # 运行生产版本
npm run prisma:generate  # 生成 Prisma 客户端
npm run prisma:migrate   # 运行数据库迁移
npm run prisma:studio    # 打开 Prisma Studio（数据库可视化管理）
npm run lint         # 代码检查
npm run format       # 代码格式化
```

### 前端
```bash
npm run dev          # 开发模式（热重载）
npm run build        # 构建生产版本
npm run preview      # 预览生产构建
npm run lint         # 代码检查
npm run format       # 代码格式化
```

## 🧪 快速测试 API

### 使用 cURL

**1. 注册用户：**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"username\":\"testuser\",\"password\":\"Password123\"}"
```

**2. 登录：**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"Password123\"}"
```

**3. 获取用户信息（需要先登录获取 token）：**
```bash
curl -X GET http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 使用 Prisma Studio 管理数据库

```bash
cd backend
npm run prisma:studio
```

然后在浏览器打开：http://localhost:5555

## 🐛 故障排除

### 问题：Docker 服务无法启动

**解决方案：**
1. 打开 Docker Desktop
2. 等待 Docker 引擎启动完成
3. 重新运行 `docker-compose up -d`

### 问题：数据库连接失败

**解决方案：**
```bash
# 检查服务状态
docker-compose ps

# 查看日志
docker-compose logs postgres

# 重启服务
docker-compose restart
```

### 问题：端口被占用

**错误信息**: `Error: listen EADDRINUSE: address already in use`

**解决方案：**
```bash
# 查找占用端口的进程
# Windows
netstat -ano | findstr :3001
netstat -ano | findstr :5173

# 终止进程或修改 .env 中的端口号
```

### 问题：Prisma 迁移失败

**解决方案：**
```bash
# 重置数据库（⚠️ 这会删除所有数据）
cd backend
npm run prisma:migrate reset

# 或者手动创建迁移
npx prisma migrate dev --name init
```

### 问题：npm install 失败

**解决方案：**
```bash
# 清除缓存
npm cache clean --force

# 删除 node_modules 和 lock 文件
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

## 📁 项目结构速览

```
renwuguihua/
├── backend/              # 后端 API
│   ├── src/
│   │   ├── config/      # 配置文件
│   │   ├── controllers/ # 控制器
│   │   ├── middleware/  # 中间件
│   │   ├── routes/      # 路由
│   │   ├── services/    # 业务逻辑
│   │   └── utils/       # 工具函数
│   ├── prisma/
│   │   └── schema.prisma  # 数据库模型
│   └── package.json
├── frontend/             # 前端应用
│   ├── src/
│   │   ├── api/         # API 调用
│   │   ├── components/  # React 组件
│   │   ├── hooks/       # 自定义 Hooks
│   │   ├── pages/       # 页面组件
│   │   ├── store/       # 状态管理
│   │   └── types/       # TypeScript 类型
│   └── package.json
├── docs/                 # 项目文档
│   ├── SETUP_GUIDE.md   # 详细设置指南
│   ├── API.md           # API 文档
│   └── PHASE_2_SUMMARY.md  # 第二阶段总结
└── docker-compose.yml    # Docker 配置
```

## 🔑 默认账户

目前还没有预置账户，你需要：

1. 先注册一个新用户
2. 或使用 API 注册测试账户

## 📚 更多文档

- [详细设置指南](docs/SETUP_GUIDE.md) - 完整的安装和配置说明
- [API 文档](docs/API.md) - 所有 API 端点的详细说明
- [第二阶段总结](docs/PHASE_2_SUMMARY.md) - 已完成功能总结

## 🎯 下一步

启动成功后，你可以：

1. 访问 http://localhost:5173 查看前端应用
2. 访问 http://localhost:3001/health 检查后端健康状态
3. 使用 Prisma Studio 管理数据库
4. 开始开发新功能

## 💡 提示

- 开发模式下，修改代码后会自动重新加载
- 查看控制台输出了解应用状态
- 遇到问题先查看 Docker 服务是否正常运行
- 使用 `npm run lint` 检查代码质量

---

**祝开发愉快！** 🚀
