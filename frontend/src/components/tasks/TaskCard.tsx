import {
  Card,
  Tag,
  Space,
  Button,
  Dropdown,
  Checkbox,
  Typography,
  Badge,
} from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  StopOutlined,
  CalendarOutlined,
  TagOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { TaskStatus, Priority } from '../../types/task.types';
import dayjs from 'dayjs';

const { Text } = Typography;

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: Priority;
    dueDate?: string;
    tags?: string[];
    goal?: {
      id: string;
      title: string;
      category: string;
    };
    createdAt: string;
  };
  onEdit: (task: any) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

export const statusConfig: Record<TaskStatus, { icon: any; color: string; text: string }> = {
  TODO: { icon: <ClockCircleOutlined />, color: 'default', text: '待办' },
  IN_PROGRESS: { icon: <SyncOutlined spin />, color: 'processing', text: '进行中' },
  COMPLETED: { icon: <CheckCircleOutlined />, color: 'success', text: '已完成' },
  CANCELLED: { icon: <StopOutlined />, color: 'default', text: '已取消' },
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

export const TaskCard = ({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) => {
  const priorityColor = priorityColors[task.priority];

  const handleMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case 'edit':
        onEdit(task);
        break;
      case 'delete':
        onDelete(task.id);
        break;
    }
  };

  const menuItems = [
    { key: 'edit', label: '编辑', icon: <EditOutlined /> },
    { key: 'delete', label: '删除', icon: <DeleteOutlined />, danger: true },
  ];

  const isOverdue = task.dueDate && dayjs(task.dueDate).isBefore(dayjs(), 'day') && task.status !== TaskStatus.COMPLETED;

  return (
    <Badge.Ribbon
      text={priorityLabels[task.priority]}
      color={priorityColor}
      placement="start"
    >
      <Card
        size="small"
        style={{
          marginBottom: 8,
          opacity: task.status === TaskStatus.COMPLETED ? 0.6 : 1,
        }}
      >
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <Checkbox
              checked={task.status === TaskStatus.COMPLETED}
              onChange={(e) => {
                const newStatus = e.target.checked ? TaskStatus.COMPLETED : TaskStatus.TODO;
                onStatusChange(task.id, newStatus);
              }}
            />
            <Text
              strong
              style={{
                flex: 1,
                textDecoration: task.status === TaskStatus.COMPLETED ? 'line-through' : 'none',
                fontSize: 14,
              }}
            >
              {task.title}
            </Text>
            <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }}>
              <Button type="text" size="small" icon={<MoreOutlined />} />
            </Dropdown>
          </div>

          {/* Tags */}
          {(task.description || task.goal || task.dueDate || task.tags?.length) && (
            <Space size={4} wrap>
              {task.goal && (
                <Tag color="blue" style={{ fontSize: 11 }}>
                  {task.goal.title}
                </Tag>
              )}
              {task.dueDate && (
                <Tag
                  icon={<CalendarOutlined />}
                  color={isOverdue ? 'red' : 'default'}
                  style={{ fontSize: 11 }}
                >
                  {dayjs(task.dueDate).format('MM-DD')}
                </Tag>
              )}
              {task.tags?.slice(0, 2).map((tag) => (
                <Tag icon={<TagOutlined />} color="geekblue" key={tag} style={{ fontSize: 11 }}>
                  {tag}
                </Tag>
              ))}
            </Space>
          )}

          {/* Description */}
          {task.description && (
            <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
              {task.description}
            </Text>
          )}
        </Space>
      </Card>
    </Badge.Ribbon>
  );
};

export default TaskCard;
