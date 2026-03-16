import { Layout as AntLayout, Menu, Dropdown, Avatar, message, Grid } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  HomeOutlined,
  AimOutlined,
  CheckSquareOutlined,
  BarChartOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import { useMe, useLogout } from '../../hooks';

const { useBreakpoint } = Grid;

const { Header, Content } = AntLayout;

const menuItems = [
  { key: '/', icon: <HomeOutlined />, label: '概览' },
  { key: '/goals', icon: <AimOutlined />, label: '目标' },
  { key: '/tasks', icon: <CheckSquareOutlined />, label: '任务' },
  { key: '/analytics', icon: <BarChartOutlined />, label: '分析' },
  { key: '/settings', icon: <SettingOutlined />, label: '设置' },
];

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, clearAuth } = useAuthStore();
  const logoutMutation = useLogout();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const { data: userData } = useMe();
  const currentUser = userData?.data || user;

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      clearAuth();
      message.success('已退出登录');
      navigate('/login');
    } catch (error) {
      message.error('退出登录失败');
    }
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
      onClick: () => navigate('/settings'),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: isMobile ? '0 16px' : '0 24px',
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          position: 'sticky',
          top: 0,
          zIndex: 999,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            fontSize: isMobile ? '16px' : '20px',
            fontWeight: 'bold',
            color: '#1890ff',
            marginRight: isMobile ? '16px' : '48px',
            cursor: 'pointer',
            flexShrink: 0,
          }}
          onClick={() => navigate('/')}
        >
          {isMobile ? '人生规划' : '人生任务规划'}
        </div>

        {!isMobile ? (
          <>
            <Menu
              mode="horizontal"
              selectedKeys={[location.pathname]}
              items={menuItems}
              onClick={({ key }) => navigate(key)}
              style={{ flex: 1, border: 'none' }}
            />
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', marginLeft: '24px' }}>
                <Avatar
                  size="small"
                  icon={<UserOutlined />}
                  src={currentUser?.avatar}
                  style={{ marginRight: 8 }}
                />
                <span style={{ color: '#262626' }}>
                  {currentUser?.username || currentUser?.email}
                </span>
              </div>
            </Dropdown>
          </>
        ) : (
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Avatar
                size="small"
                icon={<UserOutlined />}
                src={currentUser?.avatar}
                style={{ cursor: 'pointer' }}
              />
            </Dropdown>
            <Menu
              mode="horizontal"
              selectedKeys={[location.pathname]}
              items={menuItems.map(item => ({ ...item, label: null }))}
              onClick={({ key }) => navigate(key)}
              style={{ flex: 1, border: 'none', minWidth: 'auto' }}
              theme="light"
            />
          </div>
        )}
      </Header>
      <Content style={{ padding: isMobile ? '16px' : '24px', background: '#f0f2f5' }}>
        <div style={{ padding: isMobile ? '16px' : '24px', background: '#fff', borderRadius: '8px', minHeight: 'calc(100vh - 88px)' }}>
          <Outlet />
        </div>
      </Content>
    </AntLayout>
  );
};

export default Layout;
