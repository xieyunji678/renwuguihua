# 数据分析 API 测试脚本 (PowerShell)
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
    Write-Host "     .\scripts\test-analytics-api.ps1"
    exit 1
}

Write-Host "========================================" -ForegroundColor Blue
Write-Host "  数据分析 API 测试脚本" -ForegroundColor Blue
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

# 1. 获取总览统计
Test-API -Method "GET" -Endpoint "/analytics/overview" -Description "获取总览统计"

# 2. 获取目标进度分析
Test-API -Method "GET" -Endpoint "/analytics/goal-progress" -Description "获取目标进度分析"

# 3. 获取任务分布统计
Test-API -Method "GET" -Endpoint "/analytics/task-distribution" -Description "获取任务分布统计"

# 4. 获取本周时间统计
Test-API -Method "GET" -Endpoint "/analytics/time-stats?period=week" -Description "获取本周时间统计"

# 5. 获取本月时间统计
Test-API -Method "GET" -Endpoint "/analytics/time-stats?period=month" -Description "获取本月时间统计"

# 6. 获取完成率趋势（最近30天）
Test-API -Method "GET" -Endpoint "/analytics/completion-trend?days=30" -Description "获取完成率趋势（30天）"

# 7. 获取完成率趋势（最近7天）
Test-API -Method "GET" -Endpoint "/analytics/completion-trend?days=7" -Description "获取完成率趋势（7天）"

# 8. 获取生产力洞察
Test-API -Method "GET" -Endpoint "/analytics/productivity" -Description "获取生产力洞察"

# 9. 生成本周报告
Test-API -Method "GET" -Endpoint "/analytics/reports?type=weekly" -Description "生成本周报告"

# 10. 生成日报（今天）
$today = Get-Date -Format "yyyy-MM-dd"
Test-API -Method "GET" -Endpoint "/analytics/reports?type=daily&date=$today" -Description "生成今天日报"

# 11. 生成指定日期的报告
Test-API -Method "GET" -Endpoint "/analytics/reports?type=daily&date=2026-03-15" -Description "生成指定日期报告"

Write-Host "========================================" -ForegroundColor Green
Write-Host "  测试完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "提示:" -ForegroundColor Cyan
Write-Host "  1. 数据分析 API 已全部测试"
Write-Host "  2. 所有 46 个后端 API 已完成"
Write-Host "  3. 可以开始前端开发了"
Write-Host ""
Write-Host "后端 API 总结:" -ForegroundColor Yellow
Write-Host "  - 认证系统: 7 个端点"
Write-Host "  - 目标管理: 18 个端点"
Write-Host "  - 任务管理: 14 个端点"
Write-Host "  - 数据分析: 7 个端点"
