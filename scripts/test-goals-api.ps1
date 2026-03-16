# 目标管理 API 测试脚本 (PowerShell)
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
    Write-Host "     .\scripts\test-goals-api.ps1"
    exit 1
}

Write-Host "========================================" -ForegroundColor Blue
Write-Host "  目标管理 API 测试脚本" -ForegroundColor Blue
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

# 1. 创建目标
Test-API -Method "POST" -Endpoint "/goals" -Data '{
    "title": "学习 React",
    "description": "掌握 React 基础和高级特性",
    "category": "EDUCATION",
    "targetDate": "2026-12-31",
    "priority": "HIGH"
}' -Description "创建新目标"

# 2. 获取目标列表
Test-API -Method "GET" -Endpoint "/goals?page=1&limit=10" -Description "获取目标列表"

# 3. 获取目标统计
Test-API -Method "GET" -Endpoint "/goals/stats" -Description "获取目标统计"

# 4. 按分类获取目标
Test-API -Method "GET" -Endpoint "/goals/by-category" -Description "按分类获取目标"

# 5. 获取即将到期的目标
Test-API -Method "GET" -Endpoint "/goals/upcoming?limit=5" -Description "获取即将到期的目标"

# 注意: 下面的测试需要替换 GOAL_ID 为实际的目标 ID
# Write-Host "注意: 请将 GOAL_ID 替换为实际的目标 ID" -ForegroundColor Yellow
# Write-Host ""
#
# # 6. 获取目标详情
# Test-API -Method "GET" -Endpoint "/goals/GOAL_ID" -Description "获取目标详情"
#
# # 7. 更新目标
# Test-API -Method "PUT" -Endpoint "/goals/GOAL_ID" -Data '{
#     "status": "IN_PROGRESS",
#     "progress": 20
# }' -Description "更新目标"
#
# # 8. 创建里程碑
# Test-API -Method "POST" -Endpoint "/goals/GOAL_ID/milestones" -Data '{
#     "title": "完成基础教程",
#     "description": "学习 React 官方基础教程",
#     "order": 1
# }' -Description "创建里程碑"
#
# # 9. 获取目标的里程碑
# Test-API -Method "GET" -Endpoint "/goals/GOAL_ID/milestones" -Description "获取目标里程碑"
#
# # 10. 计算目标进度
# Test-API -Method "POST" -Endpoint "/goals/GOAL_ID/progress" -Description "计算目标进度"
#
# # 11. 完成目标
# Test-API -Method "POST" -Endpoint "/goals/GOAL_ID/complete" -Description "完成目标"

Write-Host "========================================" -ForegroundColor Green
Write-Host "  测试完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
