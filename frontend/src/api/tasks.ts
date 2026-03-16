import apiClient from './client';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskStatus, Priority } from '../types/task.types';

export const tasksApi = {
  /**
   * Get tasks with pagination and filters
   */
  getTasks: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    goalId?: string;
    tags?: string[];
    search?: string;
  }) => {
    const response = await apiClient.get('/tasks', { params });
    return response.data;
  },

  /**
   * Get task statistics
   */
  getTaskStats: async () => {
    const response = await apiClient.get('/tasks/stats');
    return response.data;
  },

  /**
   * Get today's tasks
   */
  getTodayTasks: async () => {
    const response = await apiClient.get('/tasks/today');
    return response.data;
  },

  /**
   * Get upcoming tasks
   */
  getUpcomingTasks: async (days = 7) => {
    const response = await apiClient.get('/tasks/upcoming', { params: { days } });
    return response.data;
  },

  /**
   * Get overdue tasks
   */
  getOverdueTasks: async () => {
    const response = await apiClient.get('/tasks/overdue');
    return response.data;
  },

  /**
   * Get tasks for a specific goal
   */
  getTasksByGoal: async (goalId: string) => {
    const response = await apiClient.get(`/tasks/goal/${goalId}`);
    return response.data;
  },

  /**
   * Get task by ID
   */
  getTaskById: async (id: string) => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },

  /**
   * Create a new task
   */
  createTask: async (data: CreateTaskRequest): Promise<Task> => {
    const response = await apiClient.post<Task>('/tasks', data);
    return response.data;
  },

  /**
   * Update task
   */
  updateTask: async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    const response = await apiClient.put<Task>(`/tasks/${id}`, data);
    return response.data;
  },

  /**
   * Delete task
   */
  deleteTask: async (id: string) => {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response.data;
  },

  /**
   * Update task status
   */
  updateTaskStatus: async (id: string, status: TaskStatus): Promise<Task> => {
    const response = await apiClient.patch<Task>(`/tasks/${id}/status`, { status });
    return response.data;
  },

  /**
   * Update task priority
   */
  updateTaskPriority: async (id: string, priority: Priority): Promise<Task> => {
    const response = await apiClient.patch<Task>(`/tasks/${id}/priority`, { priority });
    return response.data;
  },

  /**
   * Bulk update task status
   */
  bulkUpdateTaskStatus: async (taskIds: string[], status: TaskStatus) => {
    const response = await apiClient.post('/tasks/bulk/status', { taskIds, status });
    return response.data;
  },

  /**
   * Bulk delete tasks
   */
  bulkDeleteTasks: async (taskIds: string[]) => {
    const response = await apiClient.post('/tasks/bulk/delete', { taskIds });
    return response.data;
  },
};
