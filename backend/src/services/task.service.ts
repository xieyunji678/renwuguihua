import { Prisma, TaskStatus, Priority } from '@prisma/client';
import { prisma } from '../config';
import logger from '../utils/logger';
import { AppError } from '../middleware/error.middleware';

interface CreateTaskData {
  userId: string;
  title: string;
  description?: string;
  goalId?: string;
  priority?: Priority;
  dueDate?: Date;
  estimatedTime?: number;
  tags?: string[];
}

interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  dueDate?: Date;
  estimatedTime?: number;
  actualTime?: number;
  tags?: string[];
  goalId?: string;
}

interface TaskFilters {
  status?: TaskStatus;
  priority?: Priority;
  goalId?: string;
  tags?: string[];
  search?: string;
}

interface PaginationOptions {
  page: number;
  limit: number;
}

interface PaginatedTasks {
  tasks: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class TaskService {
  /**
   * Verify goal ownership
   */
  private async verifyGoalOwnership(goalId: string, userId: string) {
    const goal = await prisma.goal.findFirst({
      where: { id: goalId, userId },
    });

    if (!goal) {
      throw new AppError('目标不存在', 404);
    }

    return goal;
  }

  /**
   * Create a new task
   */
  async createTask(data: CreateTaskData) {
    try {
      const { userId, title, description, goalId, priority, dueDate, estimatedTime, tags } =
        data;

      // If goalId is provided, verify ownership
      if (goalId) {
        await this.verifyGoalOwnership(goalId, userId);
      }

      const task = await prisma.task.create({
        data: {
          userId,
          title,
          description,
          goalId,
          priority: priority || Priority.MEDIUM,
          status: TaskStatus.TODO,
          dueDate,
          estimatedTime,
          tags: tags || [],
        },
        include: {
          goal: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      // Update goal progress if task is associated with a goal
      if (task.goalId) {
        await this.updateGoalProgress(task.goalId);
      }

      logger.info(`Task created: ${task.id} for user: ${userId}`);

      return task;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in createTask:', error);
      throw new AppError('创建任务失败', 500);
    }
  }

  /**
   * Get tasks with pagination and filters
   */
  async getTasks(
    userId: string,
    filters: TaskFilters = {},
    pagination: PaginationOptions = { page: 1, limit: 10 }
  ): Promise<PaginatedTasks> {
    try {
      const { page, limit } = pagination;
      const { status, priority, goalId, tags, search } = filters;

      // Build where clause
      const where: Prisma.TaskWhereInput = {
        userId,
        ...(status && { status }),
        ...(priority && { priority }),
        ...(goalId && { goalId }),
        ...(tags && { tags: { hasSome: tags } }),
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      // Count total tasks
      const total = await prisma.task.count({ where });

      // Calculate pagination
      const totalPages = Math.ceil(total / limit);
      const skip = (page - 1) * limit;

      // Get tasks
      const tasks = await prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'desc' },
        ],
        include: {
          goal: {
            select: {
              id: true,
              title: true,
              category: true,
            },
          },
        },
      });

      return {
        tasks,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    } catch (error) {
      logger.error('Error in getTasks:', error);
      throw new AppError('获取任务列表失败', 500);
    }
  }

  /**
   * Get task by ID
   */
  async getTaskById(taskId: string, userId: string) {
    try {
      const task = await prisma.task.findFirst({
        where: {
          id: taskId,
          userId,
        },
        include: {
          goal: {
            include: {
              milestones: true,
            },
          },
        },
      });

      if (!task) {
        throw new AppError('任务不存在', 404);
      }

      return task;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in getTaskById:', error);
      throw new AppError('获取任务详情失败', 500);
    }
  }

  /**
   * Update task
   */
  async updateTask(taskId: string, userId: string, data: UpdateTaskData) {
    try {
      // Check if task exists and belongs to user
      const existingTask = await prisma.task.findFirst({
        where: { id: taskId, userId },
      });

      if (!existingTask) {
        throw new AppError('任务不存在', 404);
      }

      // If goalId is being updated, verify ownership
      if (data.goalId && data.goalId !== existingTask.goalId) {
        await this.verifyGoalOwnership(data.goalId, userId);
      }

      const oldStatus = existingTask.status;
      const oldGoalId = existingTask.goalId;

      // Update task
      const task = await prisma.task.update({
        where: { id: taskId },
        data: {
          ...data,
          // Set completedAt when status changes to COMPLETED
          ...(data.status === TaskStatus.COMPLETED && oldStatus !== TaskStatus.COMPLETED
            ? { completedAt: new Date() }
            : {}),
          // Clear completedAt when status changes from COMPLETED
          ...(data.status && data.status !== TaskStatus.COMPLETED && oldStatus === TaskStatus.COMPLETED
            ? { completedAt: null }
            : {}),
        },
        include: {
          goal: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      // Update goal progress if task is associated with a goal
      const goalsToUpdate = new Set<string>();
      if (oldGoalId) goalsToUpdate.add(oldGoalId);
      if (task.goalId) goalsToUpdate.add(task.goalId);

      for (const goalId of goalsToUpdate) {
        await this.updateGoalProgress(goalId);
      }

      logger.info(`Task updated: ${taskId}`);

      return task;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in updateTask:', error);
      throw new AppError('更新任务失败', 500);
    }
  }

  /**
   * Delete task
   */
  async deleteTask(taskId: string, userId: string) {
    try {
      // Check if task exists and belongs to user
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId },
      });

      if (!task) {
        throw new AppError('任务不存在', 404);
      }

      const goalId = task.goalId;

      // Delete task
      await prisma.task.delete({
        where: { id: taskId },
      });

      // Update goal progress if task was associated with a goal
      if (goalId) {
        await this.updateGoalProgress(goalId);
      }

      logger.info(`Task deleted: ${taskId}`);

      return { message: '任务删除成功' };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in deleteTask:', error);
      throw new AppError('删除任务失败', 500);
    }
  }

  /**
   * Update task status
   */
  async updateTaskStatus(taskId: string, userId: string, status: TaskStatus) {
    try {
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId },
      });

      if (!task) {
        throw new AppError('任务不存在', 404);
      }

      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: {
          status,
          completedAt: status === TaskStatus.COMPLETED ? new Date() : null,
        },
      });

      // Update goal progress if task is associated with a goal
      if (task.goalId) {
        await this.updateGoalProgress(task.goalId);
      }

      logger.info(`Task status updated: ${taskId} -> ${status}`);

      return updatedTask;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in updateTaskStatus:', error);
      throw new AppError('更新任务状态失败', 500);
    }
  }

  /**
   * Update task priority
   */
  async updateTaskPriority(taskId: string, userId: string, priority: Priority) {
    try {
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId },
      });

      if (!task) {
        throw new AppError('任务不存在', 404);
      }

      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: { priority },
      });

      logger.info(`Task priority updated: ${taskId} -> ${priority}`);

      return updatedTask;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in updateTaskPriority:', error);
      throw new AppError('更新任务优先级失败', 500);
    }
  }

  /**
   * Get today's tasks
   */
  async getTodayTasks(userId: string) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const tasks = await prisma.task.findMany({
        where: {
          userId,
          OR: [
            {
              dueDate: {
                gte: today,
                lt: tomorrow,
              },
            },
            {
              dueDate: {
                lt: today,
              },
              status: {
                not: TaskStatus.COMPLETED,
              },
            },
          ],
        },
        orderBy: [
          { status: 'asc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
        ],
        include: {
          goal: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      return tasks;
    } catch (error) {
      logger.error('Error in getTodayTasks:', error);
      throw new AppError('获取今日任务失败', 500);
    }
  }

  /**
   * Get upcoming tasks (due in the next N days)
   */
  async getUpcomingTasks(userId: string, days: number = 7) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const futureDate = new Date(today);
      futureDate.setDate(futureDate.getDate() + days);

      const tasks = await prisma.task.findMany({
        where: {
          userId,
          dueDate: {
            gte: today,
            lte: futureDate,
          },
          status: {
            not: TaskStatus.COMPLETED,
          },
        },
        orderBy: [
          { priority: 'desc' },
          { dueDate: 'asc' },
        ],
        include: {
          goal: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      return tasks;
    } catch (error) {
      logger.error('Error in getUpcomingTasks:', error);
      throw new AppError('获取即将到期任务失败', 500);
    }
  }

  /**
   * Get overdue tasks
   */
  async getOverdueTasks(userId: string) {
    try {
      const now = new Date();

      const tasks = await prisma.task.findMany({
        where: {
          userId,
          dueDate: {
            lt: now,
          },
          status: {
            notIn: [TaskStatus.COMPLETED, TaskStatus.CANCELLED],
          },
        },
        orderBy: {
          dueDate: 'asc',
        },
        include: {
          goal: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      return tasks;
    } catch (error) {
      logger.error('Error in getOverdueTasks:', error);
      throw new AppError('获取逾期任务失败', 500);
    }
  }

  /**
   * Get tasks by goal
   */
  async getTasksByGoal(goalId: string, userId: string) {
    try {
      // Verify goal ownership
      await this.verifyGoalOwnership(goalId, userId);

      const tasks = await prisma.task.findMany({
        where: {
          goalId,
          userId,
        },
        orderBy: [
          { status: 'asc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
        ],
      });

      return tasks;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in getTasksByGoal:', error);
      throw new AppError('获取目标任务失败', 500);
    }
  }

  /**
   * Get task statistics
   */
  async getTaskStats(userId: string) {
    try {
      const [
        totalTasks,
        todoTasks,
        inProgressTasks,
        completedTasks,
        cancelledTasks,
        overdueTasks,
      ] = await Promise.all([
        prisma.task.count({ where: { userId } }),
        prisma.task.count({
          where: { userId, status: TaskStatus.TODO },
        }),
        prisma.task.count({
          where: { userId, status: TaskStatus.IN_PROGRESS },
        }),
        prisma.task.count({
          where: { userId, status: TaskStatus.COMPLETED },
        }),
        prisma.task.count({
          where: { userId, status: TaskStatus.CANCELLED },
        }),
        prisma.task.count({
          where: {
            userId,
            dueDate: { lt: new Date() },
            status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CANCELLED] },
          },
        }),
      ]);

      // Get tasks by priority
      const tasksByPriority = await prisma.task.groupBy({
        by: ['priority'],
        where: { userId, status: { not: TaskStatus.COMPLETED } },
        _count: true,
      });

      const priorityStats = tasksByPriority.reduce((acc, item) => {
        acc[item.priority] = item._count;
        return acc;
      }, {} as Record<string, number>);

      return {
        total: totalTasks,
        byStatus: {
          todo: todoTasks,
          inProgress: inProgressTasks,
          completed: completedTasks,
          cancelled: cancelledTasks,
        },
        overdue: overdueTasks,
        byPriority: priorityStats,
      };
    } catch (error) {
      logger.error('Error in getTaskStats:', error);
      throw new AppError('获取任务统计失败', 500);
    }
  }

  /**
   * Update goal progress based on tasks and milestones
   */
  private async updateGoalProgress(goalId: string) {
    try {
      const goal = await prisma.goal.findUnique({
        where: { id: goalId },
        include: {
          tasks: true,
          milestones: true,
        },
      });

      if (!goal) {
        return;
      }

      // Calculate progress from tasks (50% weight)
      const totalTasks = goal.tasks.length;
      const completedTasks = goal.tasks.filter(
        (task) => task.status === TaskStatus.COMPLETED
      ).length;
      const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 50 : 0;

      // Calculate progress from milestones (50% weight)
      const totalMilestones = goal.milestones.length;
      const completedMilestones = goal.milestones.filter(
        (m) => m.completed
      ).length;
      const milestoneProgress =
        totalMilestones > 0 ? (completedMilestones / totalMilestones) * 50 : 0;

      // Total progress
      const totalProgress = Math.round(taskProgress + milestoneProgress);

      // Update goal progress
      await prisma.goal.update({
        where: { id: goalId },
        data: { progress: totalProgress },
      });
    } catch (error) {
      logger.error('Error in updateGoalProgress:', error);
    }
  }

  /**
   * Bulk update task status
   */
  async bulkUpdateTaskStatus(taskIds: string[], userId: string, status: TaskStatus) {
    try {
      // Verify all tasks belong to user
      const tasks = await prisma.task.findMany({
        where: {
          id: { in: taskIds },
          userId,
        },
      });

      if (tasks.length !== taskIds.length) {
        throw new AppError('部分任务不存在', 404);
      }

      // Update tasks
      await prisma.task.updateMany({
        where: {
          id: { in: taskIds },
        },
        data: {
          status,
          completedAt: status === TaskStatus.COMPLETED ? new Date() : null,
        },
      });

      // Collect unique goal IDs to update
      const goalIds = new Set(tasks.filter((t) => t.goalId).map((t) => t.goalId!));
      for (const goalId of goalIds) {
        await this.updateGoalProgress(goalId);
      }

      logger.info(`Bulk updated ${taskIds.length} tasks to status: ${status}`);

      return { message: '批量更新成功' };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in bulkUpdateTaskStatus:', error);
      throw new AppError('批量更新任务失败', 500);
    }
  }

  /**
   * Bulk delete tasks
   */
  async bulkDeleteTasks(taskIds: string[], userId: string) {
    try {
      // Verify all tasks belong to user
      const tasks = await prisma.task.findMany({
        where: {
          id: { in: taskIds },
          userId,
        },
      });

      if (tasks.length !== taskIds.length) {
        throw new AppError('部分任务不存在', 404);
      }

      // Collect unique goal IDs to update
      const goalIds = new Set(tasks.filter((t) => t.goalId).map((t) => t.goalId!));

      // Delete tasks
      await prisma.task.deleteMany({
        where: {
          id: { in: taskIds },
        },
      });

      // Update goal progress
      for (const goalId of goalIds) {
        await this.updateGoalProgress(goalId);
      }

      logger.info(`Bulk deleted ${taskIds.length} tasks`);

      return { message: '批量删除成功' };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in bulkDeleteTasks:', error);
      throw new AppError('批量删除任务失败', 500);
    }
  }
}

export default new TaskService();
