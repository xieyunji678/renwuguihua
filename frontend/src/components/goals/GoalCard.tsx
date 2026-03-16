import {
  Card,
  Tag,
  Progress,
  Button,
  Space,
  Dropdown,
  Typography,
  Badge,
} from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  PauseCircleOutlined,
  CloseCircleOutlined,
  MoreOutlined,
  CalendarOutlined,
  AimOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { GoalStatus, Priority, GoalCategory } from '../../types/goal.types';
import dayjs from 'dayjs';

const { Text, Title, Paragraph } = Typography;

interface GoalCardProps {
  goal: {
    id: string;
    title: string;
    description?: string;
    category: GoalCategory;
    status: GoalStatus;
    progress: number;
    priority: Priority;
    targetDate?: string;
    createdAt: string;
    taskCount?: number;
    milestoneCount?: number;
  };
  onEdit: (goal: any) => void;
  onDelete: (id: string) => void;
  onComplete: (id: string) => void;
}

const categoryColors: Record<GoalCategory, string> = {
  CAREER: '#1890ff',
  HEALTH: '#52c41a',
  EDUCATION: '#722ed1',
  FINANCE: '#faad14',
  RELATIONSHIP: '#eb2f96',
  PERSONAL: '#13c2c2',
  OTHER: '#d9d9d9',
};

const categoryLabels: Record<GoalCategory, string> = {
  CAREER: '职业',
  HEALTH: '健康',
  EDUCATION: '教育',
  FINANCE: '财务',
  RELATIONSHIP: '人际关系',
  PERSONAL: '个人成长',
  OTHER: '其他',
};

const statusConfig: Record<GoalStatus, { icon: any; color: string; text: string }> = {
  PLANNING: { icon: <ClockCircleOutlined />, color: 'default', text: '计划中' },
  IN_PROGRESS: { icon: <AimOutlined />, color: 'processing', text: '进行中' },
  PAUSED: { icon: <PauseCircleOutlined />, color: 'warning', text: '已暂停' },
  COMPLETED: { icon: <CheckCircleOutlined />, color: 'success', text: '已完成' },
  CANCELLED: { icon: <CloseCircleOutlined />, color: 'default', text: '已取消' },
};

const priorityColors: Record<Priority, string> = {
  LOW: '#52c41a',
  MEDIUM: '#faad14',
  HIGH: '#ff4d4f',
  URGENT: '#f5222d',
};

const priorityLabels: Record<Priority, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
  URGENT: '紧急',
};

export const GoalCard = ({ goal, onEdit, onDelete, onComplete }: GoalCardProps) => {
  const navigate = useNavigate();

  const statusInfo = statusConfig[goal.status];
  const categoryColor = categoryColors[goal.category];
  const priorityColor = priorityColors[goal.priority];

  const handleMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case 'view':
        navigate(`/goals/${goal.id}`);
        break;
      case 'edit':
        onEdit(goal);
        break;
      case 'complete':
        onComplete(goal.id);
        break;
      case 'delete':
        onDelete(goal.id);
        break;
    }
  };

  const menuItems = [
    { key: 'view', label: '查看详情' },
    { key: 'edit', label: '编辑' },
    ...(goal.status !== GoalStatus.COMPLETED
      ? [{ key: 'complete', label: '标记完成' }]
      : []
    ),
    { key: 'delete', label: '删除', danger: true },
  ];

  return (
    <Badge.Ribbon
      text={priorityLabels[goal.priority]}
      color={priorityColor}
      placement="start"
    >
      <Card
        hoverable
        style={{ marginBottom: 16 }}
        actions={[
          <Button
            key="view"
            type="link"
            icon={<AimOutlined />}
            onClick={() => navigate(`/goals/${goal.id}`)}
          >
            详情
          </Button>,
        ]}
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <Title level={5} style={{ margin: 0, marginBottom: 8 }}>
                {goal.title}
              </Title>
              <Space wrap>
                <Tag color={categoryColor}>{categoryLabels[goal.category]}</Tag>
                <Tag icon={statusInfo.icon} color={statusInfo.color}>
                  {statusInfo.text}
                </Tag>
                {goal.targetDate && (
                  <Tag icon={<CalendarOutlined />} color="default">
                    {dayjs(goal.targetDate).format('YYYY-MM-DD')}
                  </Tag>
                )}
              </Space>
            </div>
            <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }}>
              <Button type="text" icon={<MoreOutlined />} />
            </Dropdown>
          </div>

          {/* Description */}
          {goal.description && (
            <Paragraph
              ellipsis={{ rows: 2 }}
              style={{ color: '#8c8c8c', marginBottom: 12 }}
            >
              {goal.description}
            </Paragraph>
          )}

          {/* Progress */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                进度
              </Text>
              <Text strong style={{ fontSize: 12 }}>
                {goal.progress}%
              </Text>
            </div>
            <Progress
              percent={goal.progress}
              strokeColor={categoryColor}
              size="small"
            />
          </div>

          {/* Footer */}
          <Space split={<span style={{ borderRight: '1px solid #f0f0f0' }} />}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {goal.taskCount || 0} 个任务
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {goal.milestoneCount || 0} 个里程碑
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              创建于 {dayjs(goal.createdAt).format('YYYY-MM-DD')}
            </Text>
          </Space>
        </Space>
      </Card>
    </Badge.Ribbon>
  );
};

export default GoalCard;
