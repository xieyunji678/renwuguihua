#!/bin/bash

# 目标管理 API 测试脚本
# 使用前请先运行登录获取 ACCESS_TOKEN

BASE_URL="http://localhost:3001/api"

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  目标管理 API 测试脚本${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 检查是否提供了 ACCESS_TOKEN
if [ -z "$ACCESS_TOKEN" ]; then
    echo -e "${RED}错误: 请先设置 ACCESS_TOKEN 环境变量${NC}"
    echo -e "${BLUE}使用方法:${NC}"
    echo "  1. 先登录获取 token:"
    echo "     curl -X POST http://localhost:3001/api/auth/login \\"
    echo "       -H \"Content-Type: application/json\" \\"
    echo "       -d '{\"email\":\"test@example.com\",\"password\":\"Password123\"}'"
    echo ""
    echo "  2. 设置环境变量:"
    echo "     export ACCESS_TOKEN='your_access_token_here'"
    echo ""
    echo "  3. 运行测试:"
    echo "     ./scripts/test-goals-api.sh"
    exit 1
fi

echo -e "${GREEN}✓ ACCESS_TOKEN 已设置${NC}"
echo ""

# 测试函数
test_api() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4

    echo -e "${BLUE}测试: ${description}${NC}"
    echo -e "${BLUE}端点: ${method} ${endpoint}${NC}"

    if [ -z "$data" ]; then
        curl -X "${method}" "${BASE_URL}${endpoint}" \
            -H "Authorization: Bearer ${ACCESS_TOKEN}" \
            -H "Content-Type: application/json" \
            -s | jq '.'
    else
        curl -X "${method}" "${BASE_URL}${endpoint}" \
            -H "Authorization: Bearer ${ACCESS_TOKEN}" \
            -H "Content-Type: application/json" \
            -d "${data}" \
            -s | jq '.'
    fi

    echo ""
    echo -e "${GREEN}✓ 完成${NC}"
    echo "----------------------------------------"
    echo ""
}

# 1. 创建目标
test_api "POST" "/goals" '{
    "title": "学习 React",
    "description": "掌握 React 基础和高级特性",
    "category": "EDUCATION",
    "targetDate": "2026-12-31",
    "priority": "HIGH"
}' "创建新目标"

# 2. 获取目标列表
test_api "GET" "/goals?page=1&limit=10" "" "获取目标列表"

# 3. 获取目标统计
test_api "GET" "/goals/stats" "" "获取目标统计"

# 4. 按分类获取目标
test_api "GET" "/goals/by-category" "" "按分类获取目标"

# 5. 获取即将到期的目标
test_api "GET" "/goals/upcoming?limit=5" "" "获取即将到期的目标"

# 注意: 下面的测试需要替换 GOAL_ID 为实际的目标 ID
# 从第一个测试的响应中复制 id 字段

# echo -e "${BLUE}注意: 请将 GOAL_ID 替换为实际的目标 ID${NC}"
# echo ""

# # 6. 获取目标详情
# test_api "GET" "/goals/GOAL_ID" "" "获取目标详情"
#
# # 7. 更新目标
# test_api "PUT" "/goals/GOAL_ID" '{
#     "status": "IN_PROGRESS",
#     "progress": 20
# }' "更新目标"
#
# # 8. 创建里程碑
# test_api "POST" "/goals/GOAL_ID/milestones" '{
#     "title": "完成基础教程",
#     "description": "学习 React 官方基础教程",
#     "order": 1
# }' "创建里程碑"
#
# # 9. 获取目标的里程碑
# test_api "GET" "/goals/GOAL_ID/milestones" "" "获取目标里程碑"
#
# # 10. 计算目标进度
# test_api "POST" "/goals/GOAL_ID/progress" "" "计算目标进度"
#
# # 11. 完成目标
# test_api "POST" "/goals/GOAL_ID/complete" "" "完成目标"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  测试完成！${NC}"
echo -e "${GREEN}========================================${NC}"
