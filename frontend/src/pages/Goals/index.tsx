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
  Tag,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal, useCompleteGoal } from '../../hooks';
import { GoalCategory, Priority } from '../../types/goal.types';
import { GoalCard } from '../../components/goals/GoalCard';
import dayjs from 'dayjs';

const { TextArea } = Input;

const categoryOptions = [
  { label: '职业', value: GoalCategory.CAREER },
  { label: '健康', value: GoalCategory.HEALTH },
  { label: '教育', value: GoalCategory.EDUCATION },
  { label: '财务', value: GoalCategory.FINANCE },
  { label: '人际关系', value: GoalCategory.RELATIONSHIP },
  { label: '个人成长', value: GoalCategory.PERSONAL },
  { label: '其他', value: GoalCategory.OTHER },
];

const priorityOptions = [
  { label: '低', value: Priority.LOW },
  { label: '中', value: Priority.MEDIUM },
  { label: '高', value: Priority.HIGH },
  { label: '紧急', value: Priority.URGENT },
];

const GoalsPage = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useGoals({ limit: 100 });
  const createGoalMutation = useCreateGoal();
  const updateGoalMutation = useUpdateGoal();
  const deleteGoalMutation = useDeleteGoal();
  const completeGoalMutation = useCompleteGoal();

  const goals = data?.data?.goals || [];
  const pagination = data?.data?.pagination;

  const handleCreate = () => {
    setEditingGoal(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (goal: any) => {
    setEditingGoal(goal);
    form.setFieldsValue({
      title: goal.title,
      description: goal.description,
      category: goal.category,
      targetDate: goal.targetDate ? dayjs(goal.targetDate) : null,
      priority: goal.priority,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGoalMutation.mutateAsync(id);
      message.success('目标删除成功');
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await completeGoalMutation.mutateAsync(id);
      message.success('目标已完成');
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const goalData = {
        ...values,
        targetDate: values.targetDate ? dayjs(values.targetDate).format('YYYY-MM-DD') : undefined,
      };

      if (editingGoal) {
        await updateGoalMutation.mutateAsync({ id: editingGoal.id, data: goalData });
        message.success('目标更新成功');
      } else {
        await createGoalMutation.mutateAsync(goalData);
        message.success('目标创建成功');
      }

      setIsModalVisible(false);
      form.resetFields();
    } catch (error: any) {
      message.error('操作失败');
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space size="middle">
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            我的目标
          </h2>
          <Tag color="blue">{pagination?.total || 0} 个目标</Tag>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} size="large">
          创建目标
        </Button>
      </div>

      {/* Goals List */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>加载中...</div>
      ) : goals.length > 0 ? (
        <div>
          {goals.map((goal: any) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onComplete={handleComplete}
            />
          ))}
        </div>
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
          <p style={{ color: '#999', marginBottom: 16 }}>还没有创建任何目标</p>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            创建第一个目标
          </Button>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        title={editingGoal ? '编辑目标' : '创建目标'}
        open={isModalVisible}
        onCancel={handleCancel}
        onOk={handleSubmit}
        width={600}
        okText={editingGoal ? '保存' : '创建'}
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            label="目标标题"
            name="title"
            rules={[{ required: true, message: '请输入目标标题' }]}
          >
            <Input placeholder="例如：学习React框架" />
          </Form.Item>

          <Form.Item
            label="目标描述"
            name="description"
          >
            <TextArea
              rows={3}
              placeholder="描述你的目标内容..."
              maxLength={1000}
              showCount
            />
          </Form.Item>

          <Form.Item
            label="目标分类"
            name="category"
            rules={[{ required: true, message: '请选择目标分类' }]}
          >
            <Select placeholder="选择分类">
              {categoryOptions.map((option) => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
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

          <Form.Item label="目标日期" name="targetDate">
            <DatePicker style={{ width: '100%' }} placeholder="选择目标完成日期" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default GoalsPage;
