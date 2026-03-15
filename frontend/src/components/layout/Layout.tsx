import { Layout as AntLayout, Menu } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  HomeOutlined,
  AimOutlined,
  CheckSquareOutlined,
  BarChartOutlined,
  SettingOutlined,
} from '@ant-design/icons';

const { Header, Content, Sider } = AntLayout;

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

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <div
          style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1890ff',
            marginRight: '48px',
          }}
        >
          人生任务规划
        </div>
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ flex: 1, border: 'none' }}
        />
      </Header>
      <Content style={{ padding: '24px', background: '#f0f2f5' }}>
        <div style={{ padding: '24px', background: '#fff', borderRadius: '8px' }}>
          <Outlet />
        </div>
      </Content>
    </AntLayout>
  );
};

export default Layout;
