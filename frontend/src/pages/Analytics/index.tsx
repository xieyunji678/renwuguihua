import { useState } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  Select,
  Spin,
} from 'antd';
import {
  TrophyOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  FireOutlined,
} from '@ant-design/icons';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import dayjs from 'dayjs';
import { useOverview, useTaskDistribution, useCompletionRateTrend, useProductivityInsights } from '../../hooks';

const { Title } = Typography;

const COLORS = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2', '#eb2f96'];

const AnalyticsPage = () => {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');

  const { data: overview, isLoading: overviewLoading } = useOverview();
  const { data: distribution, isLoading: distributionLoading } = useTaskDistribution();
  const { data: trend, isLoading: trendLoading } = useCompletionRateTrend(30);
  const { data: productivity, isLoading: productivityLoading } = useProductivityInsights();

  if (overviewLoading || distributionLoading || trendLoading || productivityLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  const overviewData = overview?.data;
  const distributionData = distribution?.data;
  const trendData = trend?.data;
  const productivityData = productivity?.data;

  // Prepare chart data
  const statusData = Object.entries(distributionData?.byStatus || {}).map(([name, value]) => ({
    name: name === 'TODO' ? '待办' : name === 'IN_PROGRESS' ? '进行中' : name === 'COMPLETED' ? '已完成' : '已取消',
    value,
  }));

  const priorityData = Object.entries(distributionData?.byPriority || {}).map(([name, value]) => ({
    name: name === 'LOW' ? '低' : name === 'MEDIUM' ? '中' : name === 'HIGH' ? '高' : '紧急',
    value,
  }));

  const dailyData = trendData?.daily || [];

  return (
    <div>
      <Title level={2} style={{ marginBottom: 24 }}>数据分析</Title>

      {/* Statistics Overview */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="目标完成率"
              value={overviewData?.goals?.completionRate || 0}
              suffix="%"
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="任务完成率"
              value={overviewData?.tasks?.completionRate || 0}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="平均进度"
              value={overviewData?.goals?.avgProgress || 0}
              suffix="%"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="连续天数"
              value={productivityData?.streak?.current || 0}
              suffix="天"
              prefix={<FireOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* Task Status Distribution */}
        <Col xs={24} lg={12}>
          <Card title="任务状态分布">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  dataKey="value"
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {statusData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Task Priority Distribution */}
        <Col xs={24} lg={12}>
          <Card title="任务优先级分布">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#1890ff" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Completion Rate Trend */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card
            title="完成率趋势（最近30天）"
            extra={
              <Select
                value={period}
                onChange={(value) => setPeriod(value)}
                style={{ width: 120 }}
              >
                <Select.Option value="week">本周</Select.Option>
                <Select.Option value="month">本月</Select.Option>
                <Select.Option value="year">今年</Select.Option>
              </Select>
            }
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(value) => dayjs(value).format('MM/DD')} />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === 'cumulativeRate') return [`${value}%`];
                    return value;
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="completed" stroke="#52c41a" name="完成任务" strokeWidth={2} />
                <Line type="monotone" dataKey="created" stroke="#1890ff" name="创建任务" strokeWidth={2} />
                <Line
                  type="monotone"
                  dataKey="cumulativeRate"
                  stroke="#faad14"
                  name="累计完成率"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AnalyticsPage;
