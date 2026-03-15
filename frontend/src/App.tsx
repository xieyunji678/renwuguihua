import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';
import Layout from '@components/layout/Layout';

// Placeholder pages - will be implemented later
const Dashboard = () => <div>Dashboard - Coming Soon</div>;
const LoginPage = () => <div>Login Page - Coming Soon</div>;
const RegisterPage = () => <div>Register Page - Coming Soon</div>;
const GoalsPage = () => <div>Goals Page - Coming Soon</div>;
const TasksPage = () => <div>Tasks Page - Coming Soon</div>;
const AnalyticsPage = () => <div>Analytics Page - Coming Soon</div>;
const SettingsPage = () => <div>Settings Page - Coming Soon</div>;

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" replace />}
      />
      <Route
        path="/register"
        element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" replace />}
      />

      {/* Protected routes */}
      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/goals" element={<GoalsPage />} />
                <Route path="/goals/:id" element={<div>Goal Detail</div>} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
