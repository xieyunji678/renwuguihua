import { Card, Row, Col, Statistic, Typography, Spin } from 'antd';
import {
  AimOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { useOverview, useTodayTasks, useProductivityInsights } from '../../hooks';

const { Title } = Typography;

const Dashboard = () => {
  const { data: overview, isLoading: overviewLoading } = useOverview();
  const { data: todayTasks, isLoading: tasksLoading } = useTodayTasks();
  const { data: productivity, isLoading: productivityLoading } = useProductivityInsights();

  if (overviewLoading || tasksLoading || productivityLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  const overviewData = overview?.data;
  const tasksData = todayTasks?.data || [];
  const productivityData = productivity?.data;

  return (
    <div>
      <Title level={2} style={{ marginBottom: 24 }}>
        欢迎回来！{overviewData?.goals?.total === 0 && ' 开始创建你的第一个目标吧！'}
      </Title>

      {/* Overview Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总目标"
              value={overviewData?.goals?.total || 0}
              prefix={<AimOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="进行中"
              value={overviewData?.goals?.active || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="已完成"
              value={overviewData?.goals?.completed || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#72a3f5' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="任务总数"
              value={overviewData?.tasks?.total || 0}
              suffix={`/ ${overviewData?.tasks?.completed || 0} 完成`}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Completion Rate */}
        <Col xs={24} lg={12}>
          <Card
            title="完成率"
            extra={<TrophyOutlined />}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="目标完成率"
                  value={overviewData?.goals?.completionRate || 0}
                  suffix="%"
                  valueStyle={{
                    color: (overviewData?.goals?.completionRate || 0) >= 50 ? '#52c41a' : '#faad14',
                  }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="任务完成率"
                  value={overviewData?.tasks?.completionRate || 0}
                  suffix="%"
                  valueStyle={{
                    color: (overviewData?.tasks?.completionRate || 0) >= 50 ? '#52c41a' : '#faad14',
                  }}
                />
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Productivity Insights */}
        <Col xs={24} lg={12}>
          <Card title="生产力洞察" extra={<TrophyOutlined />}>
            {productivityData?.data ? (
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic
                    title="连续天数"
                    value={productivityData.data.streak?.current || 0}
                    suffix="天"
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="本周完成"
                    value={productivityData.data.weekly?.tasksCompleted || 0}
                    suffix="任务"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="本周完成"
                    value={productivityData.data.weekly?.goalsCompleted || 0}
                    suffix="目标"
                    valueStyle={{ color: '#72a3f5' }}
                  />
                </Col>
              </Row>
            ) : (
              <div style={{ textAlign: 'center', color: '#999' }}>
                暂无数据
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Today's Tasks Preview */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="今日任务" extra={`${tasksData.length} 个任务`}>
            {tasksData.length > 0 ? (
              <ul style={{ paddingLeft: 20 }}>
                {tasksData.slice(0, 5).map((task: any) => (
                  <li key={task.id} style={{ marginBottom: 8 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor:
                          task.status === 'COMPLETED'
                            ? '#52c41a'
                            : task.status === 'IN_PROGRESS'
                            ? '#1890ff'
                            : '#d9d9d9',
                        marginRight: 8,
                      }}
                    />
                    <span
                      style={{
                        textDecoration: task.status === 'COMPLETED' ? 'line-through' : 'none',
                        color: task.status === 'COMPLETED' ? '#999' : '#262626',
                      }}
                    >
                      {task.title}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: 20 }}>
                今日暂无任务
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
