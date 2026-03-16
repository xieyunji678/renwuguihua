# API 文档

## 基本信息

- **Base URL**: `http://localhost:3001/api`
- **认证方式**: JWT Bearer Token
- **响应格式**: JSON

## 认证端点

### 1. 用户注册

注册新用户账户。

**端点**: `POST /auth/register`

**请求体**:
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "Password123"
}
```

**验证规则**:
- `email`: 有效的邮箱地址
- `username`: 3-30个字符，只能包含字母和数字
- `password`: 至少8个字符，必须包含大小写字母和数字

**成功响应** (201):
```json
{
  "success": true,
  "message": "注册成功",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "username": "johndoe",
      "avatar": null,
      "bio": null,
      "createdAt": "2026-03-15T..."
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

**错误响应** (409):
```json
{
  "success": false,
  "message": "该邮箱已被注册"
}
```

### 2. 用户登录

使用邮箱和密码登录。

**端点**: `POST /auth/login`

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**成功响应** (200):
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "username": "johndoe",
      "avatar": null,
      "bio": null
    },
    "accessToken": "eyJhbGc..."
  }
}
```

**Cookie**: 同时设置 `refreshToken` HTTP-only cookie

**错误响应** (401):
```json
{
  "success": false,
  "message": "邮箱或密码错误"
}
```

### 3. 刷新访问令牌

使用刷新令牌获取新的访问令牌。

**端点**: `POST /auth/refresh`

**请求体**:
```json
{
  "refreshToken": "eyJhbGc..."
}
```

或从 HTTP-only cookie 中自动获取

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc..."
  }
}
```

### 4. 登出

登出当前用户并使令牌失效。

**端点**: `POST /auth/logout`

**需要认证**: 是

**成功响应** (200):
```json
{
  "success": true,
  "message": "登出成功"
}
```

### 5. 获取当前用户信息

获取当前认证用户的信息。

**端点**: `GET /auth/me`

**需要认证**: 是

**请求头**:
```
Authorization: Bearer <accessToken>
```

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "avatar": null,
    "bio": null,
    "createdAt": "2026-03-15T...",
    "updatedAt": "2026-03-15T..."
  }
}
```

### 6. 更新个人资料

更新当前用户的资料。

**端点**: `PUT /auth/profile`

**需要认证**: 是

**请求头**:
```
Authorization: Bearer <accessToken>
```

**请求体**:
```json
{
  "username": "newusername",
  "avatar": "https://example.com/avatar.jpg",
  "bio": "这是我的个人简介"
}
```

**成功响应** (200):
```json
{
  "success": true,
  "message": "个人资料更新成功",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "newusername",
    "avatar": "https://example.com/avatar.jpg",
    "bio": "这是我的个人简介"
  }
}
```

### 7. 修改密码

修改当前用户的密码。

**端点**: `PUT /auth/password`

**需要认证**: 是

**请求头**:
```
Authorization: Bearer <accessToken>
```

**请求体**:
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword456"
}
```

**成功响应** (200):
```json
{
  "success": true,
  "message": "密码修改成功，请重新登录"
}
```

## 目标端点

### 1. 获取所有目标

获取当前用户的所有目标（支持分页和筛选）。

**端点**: `GET /goals`

**需要认证**: 是

**查询参数**:
- `page`: 页码（默认: 1）
- `limit`: 每页数量（默认: 10）
- `category`: 目标分类
- `status`: 目标状态
- `priority`: 优先级

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": "uuid",
        "title": "学习新技能",
        "description": "学习 React 和 TypeScript",
        "category": "EDUCATION",
        "status": "IN_PROGRESS",
        "progress": 60,
        "priority": "HIGH",
        "targetDate": "2026-12-31T00:00:00.000Z",
        "createdAt": "2026-03-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

### 2. 创建目标

创建新目标。

**端点**: `POST /goals`

**需要认证**: 是

**请求体**:
```json
{
  "title": "学习新技能",
  "description": "学习 React 和 TypeScript",
  "category": "EDUCATION",
  "targetDate": "2026-12-31",
  "priority": "HIGH"
}
```

**验证规则**:
- `title`: 1-200个字符，必填
- `description`: 最多1000个字符，可选
- `category`: CAREER, HEALTH, EDUCATION, FINANCE, RELATIONSHIP, PERSONAL, OTHER
- `targetDate`: ISO 8601日期格式，可选
- `priority`: LOW, MEDIUM, HIGH, URGENT（默认: MEDIUM）

**成功响应** (201):
```json
{
  "success": true,
  "message": "目标创建成功",
  "data": {
    "id": "uuid",
    "title": "学习新技能",
    "description": "学习 React 和 TypeScript",
    "category": "EDUCATION",
    "status": "PLANNING",
    "progress": 0,
    "priority": "HIGH",
    "userId": "uuid",
    "createdAt": "2026-03-15T..."
  }
}
```

### 3. 获取目标详情

获取特定目标的详细信息。

**端点**: `GET /goals/:id`

**需要认证**: 是

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "学习新技能",
    "description": "学习 React 和 TypeScript",
    "category": "EDUCATION",
    "status": "IN_PROGRESS",
    "progress": 60,
    "priority": "HIGH",
    "targetDate": "2026-12-31T00:00:00.000Z",
    "startDate": "2026-03-01T00:00:00.000Z",
    "tasks": [...],
    "milestones": [...]
  }
}
```

### 4. 更新目标

更新目标信息。

**端点**: `PUT /goals/:id`

**需要认证**: 是

**请求体**: 所有字段都是可选的
```json
{
  "title": "更新后的标题",
  "description": "更新后的描述",
  "status": "IN_PROGRESS",
  "progress": 70,
  "priority": "URGENT"
}
```

**成功响应** (200):
```json
{
  "success": true,
  "message": "目标更新成功",
  "data": {...}
}
```

### 5. 删除目标

删除指定目标。

**端点**: `DELETE /goals/:id`

**需要认证**: 是

**成功响应** (200):
```json
{
  "success": true,
  "message": "目标删除成功"
}
```

### 6. 标记目标完成

将目标标记为已完成。

**端点**: `POST /goals/:id/complete`

**需要认证**: 是

**成功响应** (200):
```json
{
  "success": true,
  "message": "目标已完成",
  "data": {...}
}
```

## 任务端点

### 1. 获取所有任务

获取当前用户的所有任务。

**端点**: `GET /tasks`

**需要认证**: 是

**查询参数**:
- `page`: 页码
- `limit`: 每页数量
- `status`: 任务状态
- `priority`: 优先级
- `goalId`: 关联的目标ID

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "title": "完成 React 教程",
        "description": "完成官方教程的前三章",
        "status": "IN_PROGRESS",
        "priority": "HIGH",
        "dueDate": "2026-03-20T00:00:00.000Z",
        "goalId": "uuid",
        "tags": ["学习", "React"],
        "createdAt": "2026-03-15T..."
      }
    ],
    "pagination": {...}
  }
}
```

### 2. 创建任务

创建新任务。

**端点**: `POST /tasks`

**需要认证**: 是

**请求体**:
```json
{
  "title": "完成 React 教程",
  "description": "完成官方教程的前三章",
  "goalId": "uuid",
  "priority": "HIGH",
  "dueDate": "2026-03-20",
  "estimatedTime": 120,
  "tags": ["学习", "React"]
}
```

**验证规则**:
- `title`: 1-200个字符，必填
- `description`: 最多1000个字符，可选
- `goalId`: UUID格式，可选
- `priority`: LOW, MEDIUM, HIGH, URGENT
- `dueDate`: ISO 8601日期格式，可选
- `estimatedTime`: 正整数（分钟），可选
- `tags`: 字符串数组，可选

**成功响应** (201):
```json
{
  "success": true,
  "message": "任务创建成功",
  "data": {...}
}
```

### 3. 更新任务状态

更新任务的完成状态。

**端点**: `PATCH /tasks/:id/status`

**需要认证**: 是

**请求体**:
```json
{
  "status": "COMPLETED"
}
```

**状态值**: TODO, IN_PROGRESS, COMPLETED, CANCELLED

**成功响应** (200):
```json
{
  "success": true,
  "message": "任务状态更新成功",
  "data": {...}
}
```

### 4. 更新任务优先级

更新任务的优先级。

**端点**: `PATCH /tasks/:id/priority`

**需要认证**: 是

**请求体**:
```json
{
  "priority": "URGENT"
}
```

**成功响应** (200):
```json
{
  "success": true,
  "message": "任务优先级更新成功",
  "data": {...}
}
```

### 5. 删除任务

删除指定任务。

**端点**: `DELETE /tasks/:id`

**需要认证**: 是

**成功响应** (200):
```json
{
  "success": true,
  "message": "任务删除成功"
}
```

## 数据分析端点

### 1. 获取总览数据

获取用户的总览统计数据。

**端点**: `GET /analytics/overview`

**需要认证**: 是

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "totalGoals": 10,
    "activeGoals": 5,
    "completedGoals": 3,
    "totalTasks": 50,
    "completedTasks": 35,
    "pendingTasks": 15,
    "completionRate": 70
  }
}
```

### 2. 获取目标进度统计

获取所有目标的完成度统计。

**端点**: `GET /analytics/goal-progress`

**需要认证**: 是

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": "uuid",
        "title": "学习新技能",
        "progress": 60,
        "status": "IN_PROGRESS"
      }
    ]
  }
}
```

### 3. 获取任务分布统计

获取按分类、状态或优先级统计的任务分布。

**端点**: `GET /analytics/task-distribution`

**需要认证**: 是

**查询参数**:
- `by`: 分类依据 (category, status, priority)

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "TODO": 5,
    "IN_PROGRESS": 3,
    "COMPLETED": 10,
    "CANCELLED": 2
  }
}
```

## 错误响应

所有错误响应都遵循以下格式：

```json
{
  "success": false,
  "message": "错误描述"
}
```

### 常见 HTTP 状态码

- `200` - 成功
- `201` - 创建成功
- `400` - 请求参数错误
- `401` - 未认证
- `403` - 无权限
- `404` - 资源不存在
- `409` - 资源冲突
- `422` - 验证失败
- `429` - 请求过于频繁
- `500` - 服务器内部错误

## 速率限制

- 默认限制：每15分钟100个请求
- 认证端点有更严格的限制：每15分钟5次登录尝试

## 使用示例

### cURL 示例

```bash
# 注册用户
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"testuser","password":"Password123"}'

# 登录
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123"}'

# 获取用户信息（需要替换TOKEN）
curl -X GET http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer TOKEN"

# 创建目标（需要替换TOKEN）
curl -X POST http://localhost:3001/api/goals \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"学习React","category":"EDUCATION","priority":"HIGH"}'
```

### JavaScript/Fetch 示例

```javascript
// 登录
const login = async () => {
  const response = await fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'test@example.com',
      password: 'Password123',
    }),
  });

  const data = await response.json();
  return data.data.accessToken;
};

// 获取目标列表
const getGoals = async (token) => {
  const response = await fetch('http://localhost:3001/api/goals', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  const data = await response.json();
  return data.data.goals;
};
```
