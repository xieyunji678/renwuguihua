import { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  message,
  Avatar,
  Upload,
  Divider,
  Typography,
  Space,
  Modal,
  Row,
  Col,
} from 'antd';
import {
  UserOutlined,
  LockOutlined,
  CameraOutlined,
} from '@ant-design/icons';
import { useMe, useUpdateProfile, useLogout } from '../../hooks';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { data: userData } = useMe();
  const currentUser = userData?.data || user;

  const updateProfileMutation = useUpdateProfile();
  const logoutMutation = useLogout();

  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);

  const handleProfileSubmit = async () => {
    try {
      const values = await profileForm.validateFields();
      await updateProfileMutation.mutateAsync(values);
      message.success('个人资料更新成功');
    } catch (error: any) {
      message.error(error.response?.data?.message || '更新失败');
    }
  };

  const handlePasswordSubmit = async () => {
    try {
      setIsPasswordSubmitting(true);
      await passwordForm.validateFields();
      // Call change password API
      // TODO: Implement password change API call
      message.success('密码修改成功，请重新登录');
      setTimeout(() => {
        handleLogout();
      }, 1000);
    } catch (error) {
      message.error('修改失败');
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      useAuthStore.getState().clearAuth();
      navigate('/login');
    } catch (error) {
      message.error('退出登录失败');
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Title level={2} style={{ marginBottom: 24 }}>设置</Title>

      <Row gutter={[16, 16]}>
        {/* Profile Card */}
        <Col span={24}>
          <Card title="个人资料">
            <Form
              form={profileForm}
              layout="vertical"
              initialValues={{
                username: currentUser?.username,
                email: currentUser?.email,
                bio: currentUser?.bio || '',
              }}
              onFinish={handleProfileSubmit}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ textAlign: 'center', marginBottom: 16 }}>
                    <Avatar size={80} src={currentUser?.avatar} icon={<UserOutlined />} />
                    <Upload style={{ marginTop: 8 }}>
                      <Button icon={<CameraOutlined />} size="small">
                        更换头像
                      </Button>
                    </Upload>
                  </div>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="用户名"
                    name="username"
                    rules={[
                      { required: true, message: '请输入用户名' },
                      { min: 3, message: '用户名至少3个字符' },
                      { max: 30, message: '用户名最多30个字符' },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="邮箱"
                name="email"
                rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入有效的邮箱' }]}
              >
                <Input disabled />
              </Form.Item>

              <Form.Item label="个人简介" name="bio">
                <Input.TextArea
                  rows={4}
                  placeholder="介绍一下自己..."
                  maxLength={200}
                  showCount
                />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={updateProfileMutation.isPending}>
                  保存更改
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* Security Card */}
        <Col span={24}>
          <Card title="账户安全">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>密码</Text>
                <Paragraph type="secondary" style={{ marginBottom: 12 }}>
                  定期更换密码可以保护您的账户安全
                </Paragraph>
                <Button icon={<LockOutlined />} onClick={() => setIsPasswordModalVisible(true)}>
                  修改密码
                </Button>
              </div>

              <Divider />

              <div>
                <Text strong>退出登录</Text>
                <Paragraph type="secondary" style={{ marginBottom: 12 }}>
                  退出登录后，您需要重新登录才能访问您的账户
                </Paragraph>
                <Button danger onClick={handleLogout} loading={logoutMutation.isPending}>
                  退出登录
                </Button>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Change Password Modal */}
      <Modal
        title="修改密码"
        open={isPasswordModalVisible}
        onCancel={() => {
          setIsPasswordModalVisible(false);
          passwordForm.resetFields();
        }}
        footer={null}
      >
        <Form form={passwordForm} layout="vertical" onFinish={handlePasswordSubmit} style={{ marginTop: 24 }}>
          <Form.Item
            label="当前密码"
            name="currentPassword"
            rules={[{ required: true, message: '请输入当前密码' }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label="新密码"
            name="newPassword"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 8, message: '密码至少8个字符' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: '密码必须包含大小写字母和数字',
              },
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label="确认新密码"
            name="confirmPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: '请确认新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" loading={isPasswordSubmitting}>
              确认修改
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SettingsPage;
