import apiClient from './client';

export const analyticsApi = {
  /**
   * Get overview statistics
   */
  getOverview: async () => {
    const response = await apiClient.get('/analytics/overview');
    return response.data;
  },

  /**
   * Get goal progress statistics
   */
  getGoalProgress: async () => {
    const response = await apiClient.get('/analytics/goal-progress');
    return response.data;
  },

  /**
   * Get task distribution statistics
   */
  getTaskDistribution: async () => {
    const response = await apiClient.get('/analytics/task-distribution');
    return response.data;
  },

  /**
   * Get time statistics
   */
  getTimeStats: async (period: 'week' | 'month' | 'year' = 'week') => {
    const response = await apiClient.get('/analytics/time-stats', { params: { period } });
    return response.data;
  },

  /**
   * Get completion rate trends
   */
  getCompletionRateTrend: async (days = 30) => {
    const response = await apiClient.get('/analytics/completion-trend', { params: { days } });
    return response.data;
  },

  /**
   * Get productivity insights
   */
  getProductivityInsights: async () => {
    const response = await apiClient.get('/analytics/productivity');
    return response.data;
  },

  /**
   * Generate custom report
   */
  generateReport: async (type: 'daily' | 'weekly' | 'monthly', date?: string) => {
    const response = await apiClient.get('/analytics/reports', { params: { type, date } });
    return response.data;
  },
};
