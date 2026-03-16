import apiClient from './client';
import { Goal, CreateGoalRequest, UpdateGoalRequest } from '../types/goal.types';

export const goalsApi = {
  /**
   * Get goals with pagination and filters
   */
  getGoals: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    status?: string;
    priority?: string;
    search?: string;
  }) => {
    const response = await apiClient.get('/goals', { params });
    return response.data;
  },

  /**
   * Get goal statistics
   */
  getGoalStats: async () => {
    const response = await apiClient.get('/goals/stats');
    return response.data;
  },

  /**
   * Get goals grouped by category
   */
  getGoalsByCategory: async () => {
    const response = await apiClient.get('/goals/by-category');
    return response.data;
  },

  /**
   * Get upcoming goals
   */
  getUpcomingGoals: async (limit = 5) => {
    const response = await apiClient.get('/goals/upcoming', { params: { limit } });
    return response.data;
  },

  /**
   * Get overdue goals
   */
  getOverdueGoals: async () => {
    const response = await apiClient.get('/goals/overdue');
    return response.data;
  },

  /**
   * Get goal by ID
   */
  getGoalById: async (id: string) => {
    const response = await apiClient.get(`/goals/${id}`);
    return response.data;
  },

  /**
   * Create a new goal
   */
  createGoal: async (data: CreateGoalRequest): Promise<Goal> => {
    const response = await apiClient.post<Goal>('/goals', data);
    return response.data;
  },

  /**
   * Update goal
   */
  updateGoal: async (id: string, data: UpdateGoalRequest): Promise<Goal> => {
    const response = await apiClient.put<Goal>(`/goals/${id}`, data);
    return response.data;
  },

  /**
   * Delete goal
   */
  deleteGoal: async (id: string) => {
    const response = await apiClient.delete(`/goals/${id}`);
    return response.data;
  },

  /**
   * Mark goal as completed
   */
  completeGoal: async (id: string): Promise<Goal> => {
    const response = await apiClient.post<Goal>(`/goals/${id}/complete`);
    return response.data;
  },

  /**
   * Calculate goal progress
   */
  calculateProgress: async (id: string) => {
    const response = await apiClient.post(`/goals/${id}/progress`);
    return response.data;
  },

  // Milestone operations

  /**
   * Get milestones for a goal
   */
  getMilestones: async (goalId: string) => {
    const response = await apiClient.get(`/goals/${goalId}/milestones`);
    return response.data;
  },

  /**
   * Create milestone
   */
  createMilestone: async (data: {
    goalId: string;
    title: string;
    description?: string;
    targetDate?: string;
    order?: number;
  }) => {
    const response = await apiClient.post(`/goals/${data.goalId}/milestones`, data);
    return response.data;
  },

  /**
   * Update milestone
   */
  updateMilestone: async (id: string, data: any) => {
    const response = await apiClient.put(`/goals/milestones/${id}`, data);
    return response.data;
  },

  /**
   * Delete milestone
   */
  deleteMilestone: async (id: string) => {
    const response = await apiClient.delete(`/goals/milestones/${id}`);
    return response.data;
  },

  /**
   * Reorder milestones
   */
  reorderMilestones: async (goalId: string, milestoneIds: string[]) => {
    const response = await apiClient.post(`/goals/${goalId}/milestones/reorder`, {
      milestoneIds,
    });
    return response.data;
  },

  /**
   * Toggle milestone completion
   */
  toggleMilestoneCompletion: async (id: string) => {
    const response = await apiClient.post(`/goals/milestones/${id}/toggle`);
    return response.data;
  },
};
