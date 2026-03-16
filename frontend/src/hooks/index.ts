import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import { goalsApi } from '../api/goals';
import { tasksApi } from '../api/tasks';
import { analyticsApi } from '../api/analytics';
import { UpdateGoalRequest } from '../types/goal.types';
import { UpdateTaskRequest, TaskStatus } from '../types/task.types';
import { useAuthStore } from '../store/authStore';

// ==================== Auth Hooks ====================

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      // Store auth data in Zustand store
      const { setAuth } = useAuthStore.getState();
      setAuth(data.user, data.accessToken);

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      const { setAuth } = useAuthStore.getState();
      setAuth(data.user, data.accessToken);

      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      useAuthStore.getState().clearAuth();

      // Clear all queries
      queryClient.clear();
    },
  });
};

export const useMe = (): UseQueryResult<any, Error> => {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.getMe,
    retry: false,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
};

// ==================== Goal Hooks ====================

export const useGoals = (params?: {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  priority?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['goals', params],
    queryFn: () => goalsApi.getGoals(params),
  });
};

export const useGoalStats = () => {
  return useQuery({
    queryKey: ['goals', 'stats'],
    queryFn: goalsApi.getGoalStats,
  });
};

export const useGoalById = (id: string) => {
  return useQuery({
    queryKey: ['goals', id],
    queryFn: () => goalsApi.getGoalById(id),
    enabled: !!id,
  });
};

export const useCreateGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
};

export const useUpdateGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGoalRequest }) =>
      goalsApi.updateGoal(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goals', variables.id] });
    },
  });
};

export const useDeleteGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.deleteGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
};

export const useCompleteGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.completeGoal,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goals', variables] });
    },
  });
};

// ==================== Task Hooks ====================

export const useTasks = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  goalId?: string;
  tags?: string[];
  search?: string;
}) => {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => tasksApi.getTasks(params),
  });
};

export const useTodayTasks = () => {
  return useQuery({
    queryKey: ['tasks', 'today'],
    queryFn: tasksApi.getTodayTasks,
  });
};

export const useTaskStats = () => {
  return useQuery({
    queryKey: ['tasks', 'stats'],
    queryFn: tasksApi.getTaskStats,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tasksApi.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskRequest }) =>
      tasksApi.updateTask(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tasksApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
};

export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      tasksApi.updateTaskStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
};

export const useBulkUpdateTaskStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskIds, status }: { taskIds: string[]; status: TaskStatus }) =>
      tasksApi.bulkUpdateTaskStatus(taskIds, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
};

// ==================== Analytics Hooks ====================

export const useOverview = () => {
  return useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: analyticsApi.getOverview,
  });
};

export const useGoalProgress = () => {
  return useQuery({
    queryKey: ['analytics', 'goal-progress'],
    queryFn: analyticsApi.getGoalProgress,
  });
};

export const useTaskDistribution = () => {
  return useQuery({
    queryKey: ['analytics', 'task-distribution'],
    queryFn: analyticsApi.getTaskDistribution,
  });
};

export const useCompletionRateTrend = (days = 30) => {
  return useQuery({
    queryKey: ['analytics', 'completion-trend', days],
    queryFn: () => analyticsApi.getCompletionRateTrend(days),
  });
};

export const useProductivityInsights = () => {
  return useQuery({
    queryKey: ['analytics', 'productivity'],
    queryFn: analyticsApi.getProductivityInsights,
  });
};
