import { Prisma, GoalCategory, GoalStatus, Priority } from '@prisma/client';
import { prisma } from '../config';
import logger from '../utils/logger';
import { AppError } from '../middleware/error.middleware';

interface CreateGoalData {
  userId: string;
  title: string;
  description?: string;
  category: GoalCategory;
  targetDate?: Date;
  priority?: Priority;
}

interface UpdateGoalData {
  title?: string;
  description?: string;
  category?: GoalCategory;
  status?: GoalStatus;
  targetDate?: Date;
  progress?: number;
  priority?: Priority;
}

interface GoalFilters {
  category?: GoalCategory;
  status?: GoalStatus;
  priority?: Priority;
  search?: string;
}

interface PaginationOptions {
  page: number;
  limit: number;
}

interface PaginatedGoals {
  goals: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class GoalService {
  /**
   * Create a new goal
   */
  async createGoal(data: CreateGoalData) {
    try {
      const { userId, title, description, category, targetDate, priority } = data;

      const goal = await prisma.goal.create({
        data: {
          userId,
          title,
          description,
          category,
          targetDate,
          priority: priority || Priority.MEDIUM,
          status: GoalStatus.PLANNING,
          progress: 0,
        },
        include: {
          milestones: true,
          tasks: true,
        },
      });

      logger.info(`Goal created: ${goal.id} for user: ${userId}`);

      return goal;
    } catch (error) {
      logger.error('Error in createGoal:', error);
      throw new AppError('创建目标失败', 500);
    }
  }

  /**
   * Get goals with pagination and filters
   */
  async getGoals(
    userId: string,
    filters: GoalFilters = {},
    pagination: PaginationOptions = { page: 1, limit: 10 }
  ): Promise<PaginatedGoals> {
    try {
      const { page, limit } = pagination;
      const { category, status, priority, search } = filters;

      // Build where clause
      const where: Prisma.GoalWhereInput = {
        userId,
        ...(category && { category }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      // Count total goals
      const total = await prisma.goal.count({ where });

      // Calculate pagination
      const totalPages = Math.ceil(total / limit);
      const skip = (page - 1) * limit;

      // Get goals
      const goals = await prisma.goal.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              tasks: true,
              milestones: true,
            },
          },
        },
      });

      return {
        goals,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    } catch (error) {
      logger.error('Error in getGoals:', error);
      throw new AppError('获取目标列表失败', 500);
    }
  }

  /**
   * Get goal by ID with full details
   */
  async getGoalById(goalId: string, userId: string) {
    try {
      const goal = await prisma.goal.findFirst({
        where: {
          id: goalId,
          userId,
        },
        include: {
          tasks: {
            orderBy: { createdAt: 'desc' },
          },
          milestones: {
            orderBy: { order: 'asc' },
          },
        },
      });

      if (!goal) {
        throw new AppError('目标不存在', 404);
      }

      return goal;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in getGoalById:', error);
      throw new AppError('获取目标详情失败', 500);
    }
  }

  /**
   * Update goal
   */
  async updateGoal(goalId: string, userId: string, data: UpdateGoalData) {
    try {
      // Check if goal exists and belongs to user
      const existingGoal = await prisma.goal.findFirst({
        where: { id: goalId, userId },
      });

      if (!existingGoal) {
        throw new AppError('目标不存在', 404);
      }

      // Update goal
      const goal = await prisma.goal.update({
        where: { id: goalId },
        data,
        include: {
          tasks: true,
          milestones: true,
        },
      });

      logger.info(`Goal updated: ${goalId}`);

      // If status changed to completed, set completedAt
      if (data.status === GoalStatus.COMPLETED && !existingGoal.completedAt) {
        await prisma.goal.update({
          where: { id: goalId },
          data: { completedAt: new Date() },
        });
      }

      return goal;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in updateGoal:', error);
      throw new AppError('更新目标失败', 500);
    }
  }

  /**
   * Delete goal
   */
  async deleteGoal(goalId: string, userId: string) {
    try {
      // Check if goal exists and belongs to user
      const goal = await prisma.goal.findFirst({
        where: { id: goalId, userId },
      });

      if (!goal) {
        throw new AppError('目标不存在', 404);
      }

      // Delete goal (cascade will delete related tasks and milestones)
      await prisma.goal.delete({
        where: { id: goalId },
      });

      logger.info(`Goal deleted: ${goalId}`);

      return { message: '目标删除成功' };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in deleteGoal:', error);
      throw new AppError('删除目标失败', 500);
    }
  }

  /**
   * Mark goal as completed
   */
  async completeGoal(goalId: string, userId: string) {
    try {
      const goal = await prisma.goal.findFirst({
        where: { id: goalId, userId },
      });

      if (!goal) {
        throw new AppError('目标不存在', 404);
      }

      if (goal.status === GoalStatus.COMPLETED) {
        throw new AppError('目标已完成', 400);
      }

      const updatedGoal = await prisma.goal.update({
        where: { id: goalId },
        data: {
          status: GoalStatus.COMPLETED,
          progress: 100,
          completedAt: new Date(),
        },
        include: {
          tasks: true,
          milestones: true,
        },
      });

      logger.info(`Goal completed: ${goalId}`);

      return updatedGoal;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in completeGoal:', error);
      throw new AppError('完成目标失败', 500);
    }
  }

  /**
   * Calculate goal progress based on completed tasks and milestones
   */
  async calculateGoalProgress(goalId: string) {
    try {
      const goal = await prisma.goal.findUnique({
        where: { id: goalId },
        include: {
          tasks: true,
          milestones: true,
        },
      });

      if (!goal) {
        throw new AppError('目标不存在', 404);
      }

      // Calculate progress from tasks (50% weight)
      const totalTasks = goal.tasks.length;
      const completedTasks = goal.tasks.filter(
        (task) => task.status === 'COMPLETED'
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

      return totalProgress;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in calculateGoalProgress:', error);
      throw new AppError('计算目标进度失败', 500);
    }
  }

  /**
   * Get goal statistics
   */
  async getGoalStats(userId: string) {
    try {
      const [
        totalGoals,
        planningGoals,
        inProgressGoals,
        pausedGoals,
        completedGoals,
        cancelledGoals,
      ] = await Promise.all([
        prisma.goal.count({ where: { userId } }),
        prisma.goal.count({
          where: { userId, status: GoalStatus.PLANNING },
        }),
        prisma.goal.count({
          where: { userId, status: GoalStatus.IN_PROGRESS },
        }),
        prisma.goal.count({
          where: { userId, status: GoalStatus.PAUSED },
        }),
        prisma.goal.count({
          where: { userId, status: GoalStatus.COMPLETED },
        }),
        prisma.goal.count({
          where: { userId, status: GoalStatus.CANCELLED },
        }),
      ]);

      // Get goals by category
      const goalsByCategory = await prisma.goal.groupBy({
        by: ['category'],
        where: { userId },
        _count: true,
      });

      const categoryStats = goalsByCategory.reduce((acc, item) => {
        acc[item.category] = item._count;
        return acc;
      }, {} as Record<string, number>);

      return {
        total: totalGoals,
        byStatus: {
          planning: planningGoals,
          inProgress: inProgressGoals,
          paused: pausedGoals,
          completed: completedGoals,
          cancelled: cancelledGoals,
        },
        byCategory: categoryStats,
      };
    } catch (error) {
      logger.error('Error in getGoalStats:', error);
      throw new AppError('获取目标统计失败', 500);
    }
  }

  /**
   * Get goals grouped by category
   */
  async getGoalsByCategory(userId: string) {
    try {
      const goals = await prisma.goal.findMany({
        where: { userId },
        orderBy: { category: 'asc' },
      });

      const grouped = goals.reduce((acc, goal) => {
        if (!acc[goal.category]) {
          acc[goal.category] = [];
        }
        acc[goal.category].push(goal);
        return acc;
      }, {} as Record<string, any[]>);

      return grouped;
    } catch (error) {
      logger.error('Error in getGoalsByCategory:', error);
      throw new AppError('获取分类目标失败', 500);
    }
  }

  /**
   * Get upcoming goals (with target date in the future)
   */
  async getUpcomingGoals(userId: string, limit: number = 5) {
    try {
      const goals = await prisma.goal.findMany({
        where: {
          userId,
          targetDate: {
            gte: new Date(),
          },
          status: {
            not: GoalStatus.COMPLETED,
          },
        },
        orderBy: { targetDate: 'asc' },
        take: limit,
      });

      return goals;
    } catch (error) {
      logger.error('Error in getUpcomingGoals:', error);
      throw new AppError('获取即将到期目标失败', 500);
    }
  }

  /**
   * Get overdue goals
   */
  async getOverdueGoals(userId: string) {
    try {
      const goals = await prisma.goal.findMany({
        where: {
          userId,
          targetDate: {
            lt: new Date(),
          },
          status: {
            notIn: [GoalStatus.COMPLETED, GoalStatus.CANCELLED],
          },
        },
        orderBy: { targetDate: 'asc' },
      });

      return goals;
    } catch (error) {
      logger.error('Error in getOverdueGoals:', error);
      throw new AppError('获取逾期目标失败', 500);
    }
  }
}

export default new GoalService();
