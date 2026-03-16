import { Spin } from 'antd';

export const Loading = () => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#f0f2f5',
      }}
    >
      <Spin size="large" tip="加载中..." />
    </div>
  );
};

export const PageLoading = ({ size = 'default' }: { size?: 'small' | 'default' | 'large' }) => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
      }}
    >
      <Spin size={size} tip="加载中..." />
    </div>
  );
};

export default Loading;
