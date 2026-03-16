# 任务管理 API 测试脚本 (PowerShell)
# 使用前请先运行登录获取 ACCESS_TOKEN

$ErrorActionPreference = "Stop"

$BASE_URL = "http://localhost:3001/api"

# 检查是否设置了 ACCESS_TOKEN
if (-not $env:ACCESS_TOKEN) {
    Write-Host "错误: 请先设置 ACCESS_TOKEN 环境变量" -ForegroundColor Red
    Write-Host ""
    Write-Host "使用方法:" -ForegroundColor Cyan
    Write-Host "  1. 先登录获取 token:"
    Write-Host '     $response = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" -Method Post -ContentType "application/json" -Body "{\"email\":\"test@example.com\",\"password\":\"Password123\"}"'
    Write-Host '     $env:ACCESS_TOKEN = $response.data.accessToken'
    Write-Host ""
    Write-Host "  2. 运行测试:"
    Write-Host "     .\scripts\test-tasks-api.ps1"
    exit 1
}

Write-Host "========================================" -ForegroundColor Blue
Write-Host "  任务管理 API 测试脚本" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""
Write-Host "✓ ACCESS_TOKEN 已设置" -ForegroundColor Green
Write-Host ""

# 测试函数
function Test-API {
    param(
        [string]$Method,
        [string]$Endpoint,
        [string]$Data,
        [string]$Description
    )

    Write-Host "测试: $Description" -ForegroundColor Blue
    Write-Host "端点: $Method $Endpoint" -ForegroundColor Blue

    $headers = @{
        "Authorization" = "Bearer $env:ACCESS_TOKEN"
        "Content-Type" = "application/json"
    }

    try {
        if ($Data) {
            $body = $Data | ConvertFrom-Json | ConvertTo-Json -Depth 10
            $response = Invoke-RestMethod -Uri "$BASE_URL$Endpoint" -Method $Method -Headers $headers -Body $body
        } else {
            $response = Invoke-RestMethod -Uri "$BASE_URL$Endpoint" -Method $Method -Headers $headers
        }

        $response | ConvertTo-Json -Depth 10
        Write-Host ""
        Write-Host "✓ 完成" -ForegroundColor Green
    } catch {
        Write-Host "错误: $_" -ForegroundColor Red
    }

    Write-Host "----------------------------------------"
    Write-Host ""
}

# 1. 创建任务（假设你已经有目标ID，替换 GOAL_ID）
Test-API -Method "POST" -Endpoint "/tasks" -Data '{
    "title": "完成 React 教程",
    "description": "学习 React 官方教程的基础章节",
    "goalId": "GOAL_ID",
    "priority": "HIGH",
    "dueDate": "2026-03-20",
    "estimatedTime": 120,
    "tags": ["学习", "React", "前端"]
}' -Description "创建新任务（需要替换 GOAL_ID）"

# 2. 创建独立任务（不关联目标）
Test-API -Method "POST" -Endpoint "/tasks" -Data '{
    "title": "阅读技术文章",
    "description": "每周阅读两篇技术文章",
    "priority": "MEDIUM",
    "tags": ["阅读", "学习"]
}' -Description "创建独立任务"

# 3. 获取任务列表
Test-API -Method "GET" -Endpoint "/tasks?page=1&limit=10" -Description "获取任务列表"

# 4. 获取今日任务
Test-API -Method "GET" -Endpoint "/tasks/today" -Description "获取今日任务"

# 5. 获取即将到期的任务
Test-API -Method "GET" -Endpoint "/tasks/upcoming?days=7" -Description "获取即将到期任务"

# 6. 获取已逾期任务
Test-API -Method "GET" -Endpoint "/tasks/overdue" -Description "获取已逾期任务"

# 7. 获取任务统计
Test-API -Method "GET" -Endpoint "/tasks/stats" -Description "获取任务统计"

# 注意: 下面的测试需要替换 TASK_ID 为实际的任务 ID
# Write-Host "注意: 请将 TASK_ID 替换为实际的任务 ID" -ForegroundColor Yellow
# Write-Host ""
#
# # 8. 获取任务详情
# Test-API -Method "GET" -Endpoint "/tasks/TASK_ID" -Description "获取任务详情"
#
# # 9. 更新任务
# Test-API -Method "PUT" -Endpoint "/tasks/TASK_ID" -Data '{
#     "status": "IN_PROGRESS",
#     "priority": "URGENT"
# }' -Description "更新任务"
#
# # 10. 更新任务状态
# Test-API -Method "PATCH" -Endpoint "/tasks/TASK_ID/status" -Data '{
#     "status": "COMPLETED"
# }' -Description "更新任务状态"
#
# # 11. 更新任务优先级
# Test-API -Method "PATCH" -Endpoint "/tasks/TASK_ID/priority" -Data '{
#     "priority": "HIGH"
# }' -Description "更新任务优先级"
#
# # 12. 批量更新任务状态
# Test-API -Method "POST" -Endpoint "/tasks/bulk/status" -Data '{
#     "taskIds": ["TASK_ID_1", "TASK_ID_2"],
#     "status": "COMPLETED"
# }' -Description "批量更新任务状态"
#
# # 13. 删除任务
# Test-API -Method "DELETE" -Endpoint "/tasks/TASK_ID" -Description "删除任务"
#
# # 14. 批量删除任务
# Test-API -Method "POST" -Endpoint "/tasks/bulk/delete" -Data '{
#     "taskIds": ["TASK_ID_1", "TASK_ID_2"]
# }' -Description "批量删除任务"

Write-Host "========================================" -ForegroundColor Green
Write-Host "  测试完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "提示:" -ForegroundColor Cyan
Write-Host "  1. 要测试关联目标的任务，请先创建目标"
Write-Host "  2. 将 GOAL_ID 和 TASK_ID 替换为实际的 ID"
Write-Host "  3. 使用 Prisma Studio 查看数据库中的数据"
