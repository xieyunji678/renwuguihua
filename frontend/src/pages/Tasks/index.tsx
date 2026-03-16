import { useState } from 'react';
import {
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Space,
  message,
  Row,
  Col,
  Card,
  Tag,
  Radio,
} from 'antd';
import {
  PlusOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { useTasks, useTodayTasks, useCreateTask, useUpdateTaskStatus, useDeleteTask, useGoals } from '../../hooks';
import { TaskStatus, Priority } from '../../types/task.types';
import { TaskCard } from '../../components/tasks/TaskCard';
import dayjs from 'dayjs';

const { TextArea } = Input;

const priorityOptions = [
  { label: '低', value: Priority.LOW },
  { label: '中', value: Priority.MEDIUM },
  { label: '高', value: Priority.HIGH },
  { label: '紧急', value: Priority.URGENT },
];

const statusFilterOptions = [
  { label: '全部', value: '' },
  { label: '待办', value: TaskStatus.TODO },
  { label: '进行中', value: TaskStatus.IN_PROGRESS },
  { label: '已完成', value: TaskStatus.COMPLETED },
];

const TasksPage = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [viewMode, setViewMode] = useState<'today' | 'all'>('today');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [form] = Form.useForm();

  const { data: todayTasks, isLoading: todayLoading } = useTodayTasks();
  const { data: allTasks, isLoading: allLoading } = useTasks(
    statusFilter ? { status: statusFilter as TaskStatus } : {}
  );
  const { data: goalsData } = useGoals({ limit: 100 });
  const createTaskMutation = useCreateTask();
  const updateTaskStatusMutation = useUpdateTaskStatus();
  const deleteTaskMutation = useDeleteTask();

  const tasks = viewMode === 'today' ? todayTasks?.data || [] : allTasks?.data?.tasks || [];
  const isLoading = viewMode === 'today' ? todayLoading : allLoading;

  // Group tasks by status
  const todoTasks = tasks.filter((t: any) => t.status === TaskStatus.TODO);
  const inProgressTasks = tasks.filter((t: any) => t.status === TaskStatus.IN_PROGRESS);
  const completedTasks = tasks.filter((t: any) => t.status === TaskStatus.COMPLETED);

  const handleCreate = () => {
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (_task: any) => {
    message.info('编辑功能开发中');
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTaskMutation.mutateAsync(id);
      message.success('任务删除成功');
    } catch (error: any) {
      message.error('删除失败');
    }
  };

  const handleStatusChange = async (id: string, status: TaskStatus) => {
    try {
      await updateTaskStatusMutation.mutateAsync({ id, status });
      message.success('任务状态更新成功');
    } catch (error: any) {
      message.error('更新失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const taskData = {
        ...values,
        dueDate: values.dueDate ? dayjs(values.dueDate).format('YYYY-MM-DD') : undefined,
      };

      await createTaskMutation.mutateAsync(taskData);
      message.success('任务创建成功');
      setIsModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const columns = {
    TODO: { title: '待办', icon: <ClockCircleOutlined />, color: 'default' },
    IN_PROGRESS: { title: '进行中', icon: <SyncOutlined spin />, color: 'processing' },
    COMPLETED: { title: '已完成', icon: <CheckCircleOutlined />, color: 'success' },
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col flex="auto">
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
              我的任务
            </h2>
            <Tag color="blue">{tasks.length} 个任务</Tag>
          </Col>
          <Col>
            <Space>
              <Radio.Group value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <Radio.Button value="today">今日任务</Radio.Button>
                <Radio.Button value="all">全部任务</Radio.Button>
              </Radio.Group>
              <Select
                placeholder="筛选状态"
                style={{ width: 120 }}
                value={statusFilter}
                onChange={(value) => setStatusFilter(value)}
                options={statusFilterOptions}
                allowClear
              />
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} size="large">
                创建任务
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* Kanban Board */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>加载中...</div>
      ) : tasks.length > 0 ? (
        <Row gutter={16}>
          <Col xs={24} md={8} lg={6}>
            <Card
              title={columns.TODO.title}
              extra={<Tag icon={columns.TODO.icon} color={columns.TODO.color}>{todoTasks.length}</Tag>}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                {todoTasks.length > 0 ? (
                  todoTasks.map((task: any) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 20,
                      color: '#999',
                      border: '1px dashed #d9d9d9',
                      borderRadius: 4,
                    }}
                  >
                    暂无待办任务
                  </div>
                )}
              </Space>
            </Card>
          </Col>

          <Col xs={24} md={8} lg={6}>
            <Card
              title={columns.IN_PROGRESS.title}
              extra={<Tag icon={columns.IN_PROGRESS.icon} color={columns.IN_PROGRESS.color}>{inProgressTasks.length}</Tag>}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                {inProgressTasks.length > 0 ? (
                  inProgressTasks.map((task: any) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 20,
                      color: '#999',
                      border: '1px dashed #d9d9d9',
                      borderRadius: 4,
                    }}
                  >
                    暂无进行中任务
                  </div>
                )}
              </Space>
            </Card>
          </Col>

          <Col xs={24} md={8} lg={12}>
            <Card
              title={columns.COMPLETED.title}
              extra={<Tag icon={columns.COMPLETED.icon} color={columns.COMPLETED.color}>{completedTasks.length}</Tag>}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                {completedTasks.length > 0 ? (
                  completedTasks.map((task: any) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 20,
                      color: '#999',
                      border: '1px dashed #d9d9d9',
                      borderRadius: 4,
                    }}
                  >
                    暂无已完成任务
                  </div>
                )}
              </Space>
            </Card>
          </Col>
        </Row>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: 60,
            background: '#fafafa',
            borderRadius: 8,
            border: '1px dashed #d9d9d9',
          }}
        >
          <p style={{ color: '#999', marginBottom: 16 }}>还没有创建任何任务</p>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            创建第一个任务
          </Button>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        title="创建任务"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={handleSubmit}
        width={600}
        okText="创建"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            label="任务标题"
            name="title"
            rules={[{ required: true, message: '请输入任务标题' }]}
          >
            <Input placeholder="例如：完成React教程第3章" />
          </Form.Item>

          <Form.Item label="任务描述" name="description">
            <TextArea rows={3} placeholder="描述任务详情..." maxLength={1000} showCount />
          </Form.Item>

          <Form.Item label="关联目标" name="goalId">
            <Select placeholder="选择关联目标（可选）" allowClear>
              {goalsData?.data?.goals?.map((goal: any) => (
                <Select.Option key={goal.id} value={goal.id}>
                  {goal.title}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="优先级"
            name="priority"
            rules={[{ required: true, message: '请选择优先级' }]}
          >
            <Select placeholder="选择优先级">
              {priorityOptions.map((option) => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="截止日期" name="dueDate">
            <DatePicker style={{ width: '100%' }} showTime placeholder="选择截止日期" />
          </Form.Item>

          <Form.Item label="标签" name="tags">
            <Select mode="tags" placeholder="输入标签，按回车添加" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TasksPage;
