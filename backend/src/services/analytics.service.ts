import { Prisma, GoalStatus, TaskStatus, GoalCategory, Priority } from '@prisma/client';
import { prisma } from '../config';
import logger from '../utils/logger';
import { AppError } from '../middleware/error.middleware';
import dayjs from 'dayjs';

class AnalyticsService {
  /**
   * Get overview statistics
   */
  async getOverview(userId: string) {
    try {
      const [
        totalGoals,
        activeGoals,
        completedGoals,
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
      ] = await Promise.all([
        // Total goals
        prisma.goal.count({ where: { userId } }),
        // Active goals (not completed, cancelled, or paused)
        prisma.goal.count({
          where: {
            userId,
            status: { in: [GoalStatus.PLANNING, GoalStatus.IN_PROGRESS] },
          },
        }),
        // Completed goals
        prisma.goal.count({
          where: { userId, status: GoalStatus.COMPLETED },
        }),
        // Total tasks
        prisma.task.count({ where: { userId } }),
        // Completed tasks
        prisma.task.count({
          where: { userId, status: TaskStatus.COMPLETED },
        }),
        // Pending tasks
        prisma.task.count({
          where: {
            userId,
            status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] },
          },
        }),
        // Overdue tasks
        prisma.task.count({
          where: {
            userId,
            dueDate: { lt: new Date() },
            status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CANCELLED] },
          },
        }),
      ]);

      // Calculate completion rates
      const goalCompletionRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;
      const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      // Get average goal progress
      const goals = await prisma.goal.findMany({
        where: {
          userId,
          status: { not: GoalStatus.CANCELLED },
        },
        select: { progress: true },
      });

      const avgGoalProgress =
        goals.length > 0
          ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
          : 0;

      return {
        goals: {
          total: totalGoals,
          active: activeGoals,
          completed: completedGoals,
          completionRate: goalCompletionRate,
          avgProgress: avgGoalProgress,
        },
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          pending: pendingTasks,
          overdue: overdueTasks,
          completionRate: taskCompletionRate,
        },
      };
    } catch (error) {
      logger.error('Error in getOverview:', error);
      throw new AppError('获取总览统计失败', 500);
    }
  }

  /**
   * Get goal progress statistics
   */
  async getGoalProgress(userId: string) {
    try {
      const goals = await prisma.goal.findMany({
        where: { userId },
        select: {
          id: true,
          title: true,
          category: true,
          status: true,
          progress: true,
          targetDate: true,
          createdAt: true,
          completedAt: true,
          _count: {
            select: {
              tasks: true,
              milestones: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Calculate progress by category
      const progressByCategory = await prisma.goal.groupBy({
        by: ['category'],
        where: { userId },
        _count: true,
        _avg: { progress: true },
      });

      const categoryProgress = progressByCategory.reduce((acc, item) => {
        acc[item.category] = {
          count: item._count,
          avgProgress: Math.round(item._avg.progress || 0),
        };
        return acc;
      }, {} as Record<string, { count: number; avgProgress: number }>);

      // Calculate progress by status
      const progressByStatus = await prisma.goal.groupBy({
        by: ['status'],
        where: { userId },
        _count: true,
        _avg: { progress: true },
      });

      const statusProgress = progressByStatus.reduce((acc, item) => {
        acc[item.status] = {
          count: item._count,
          avgProgress: Math.round(item._avg.progress || 0),
        };
        return acc;
      }, {} as Record<string, { count: number; avgProgress: number }>);

      return {
        goals: goals.map((goal) => ({
          id: goal.id,
          title: goal.title,
          category: goal.category,
          status: goal.status,
          progress: goal.progress,
          targetDate: goal.targetDate,
          createdAt: goal.createdAt,
          completedAt: goal.completedAt,
          taskCount: goal._count.tasks,
          milestoneCount: goal._count.milestones,
        })),
        byCategory: categoryProgress,
        byStatus: statusProgress,
      };
    } catch (error) {
      logger.error('Error in getGoalProgress:', error);
      throw new AppError('获取目标进度统计失败', 500);
    }
  }

  /**
   * Get task distribution statistics
   */
  async getTaskDistribution(userId: string) {
    try {
      // Distribution by status
      const byStatus = await prisma.task.groupBy({
        by: ['status'],
        where: { userId },
        _count: true,
      });

      const statusDistribution = byStatus.reduce((acc, item) => {
        acc[item.status] = item._count;
        return acc;
      }, {} as Record<string, number>);

      // Distribution by priority
      const byPriority = await prisma.task.groupBy({
        by: ['priority'],
        where: {
          userId,
          status: { not: TaskStatus.COMPLETED },
        },
        _count: true,
      });

      const priorityDistribution = byPriority.reduce((acc, item) => {
        acc[item.priority] = item._count;
        return acc;
      }, {} as Record<string, number>);

      // Distribution by goal
      const byGoal = await prisma.task.groupBy({
        by: ['goalId'],
        where: { userId, goalId: { not: null } },
        _count: true,
      });

      // Get goal details
      const goalIds = byGoal.map((g) => g.goalId!).filter(Boolean);
      const goals = await prisma.goal.findMany({
        where: { id: { in: goalIds } },
        select: { id: true, title: true },
      });

      const goalMap = new Map(goals.map((g) => [g.id, g.title]));
      const goalDistribution = byGoal
        .filter((g) => g.goalId)
        .map((g) => ({
          goalId: g.goalId!,
          goalTitle: goalMap.get(g.goalId!) || '未知目标',
          taskCount: g._count,
        }))
        .sort((a, b) => b.taskCount - a.taskCount);

      // Tasks with due date
      const tasksWithDueDate = await prisma.task.count({
        where: { userId, dueDate: { not: null } },
      });

      // Tasks without due date
      const tasksWithoutDueDate = await prisma.task.count({
        where: { userId, dueDate: null },
      });

      // Tasks with tags
      const tasksWithTags = await prisma.task.count({
        where: {
          userId,
          tags: { not: [] },
        },
      });

      // Popular tags
      const allTasks = await prisma.task.findMany({
        where: { userId },
        select: { tags: true },
      });

      const tagCounts = new Map<string, number>();
      allTasks.forEach((task) => {
        task.tags.forEach((tag) => {
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        });
      });

      const popularTags = Array.from(tagCounts.entries())
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return {
        byStatus: statusDistribution,
        byPriority: priorityDistribution,
        byGoal: goalDistribution,
        dueDate: {
          withDueDate: tasksWithDueDate,
          withoutDueDate: tasksWithoutDueDate,
        },
        tags: {
          withTags: tasksWithTags,
          popularTags,
        },
      };
    } catch (error) {
      logger.error('Error in getTaskDistribution:', error);
      throw new AppError('获取任务分布统计失败', 500);
    }
  }

  /**
   * Get time statistics
   */
  async getTimeStats(userId: string, period: 'week' | 'month' | 'year' = 'week') {
    try {
      const now = dayjs();
      let startDate: dayjs.Dayjs;

      switch (period) {
        case 'week':
          startDate = now.startOf('week');
          break;
        case 'month':
          startDate = now.startOf('month');
          break;
        case 'year':
          startDate = now.startOf('year');
          break;
      }

      // Get completed tasks in period
      const completedTasks = await prisma.task.findMany({
        where: {
          userId,
          completedAt: {
            gte: startDate.toDate(),
            lte: now.toDate(),
          },
        },
        select: {
          completedAt: true,
          actualTime: true,
          estimatedTime: true,
        },
      });

      // Calculate total time spent
      const totalTimeSpent = completedTasks.reduce((sum, task) => sum + (task.actualTime || 0), 0);
      const totalEstimatedTime = completedTasks.reduce((sum, task) => sum + (task.estimatedTime || 0), 0);

      // Calculate average time per task
      const avgTimePerTask =
        completedTasks.length > 0 ? Math.round(totalTimeSpent / completedTasks.length) : 0;

      // Get tasks completed per day
      const tasksPerDay = new Map<string, number>();
      completedTasks.forEach((task) => {
        if (task.completedAt) {
          const day = dayjs(task.completedAt).format('YYYY-MM-DD');
          tasksPerDay.set(day, (tasksPerDay.get(day) || 0) + 1);
        }
      });

      // Get goals created in period
      const goalsCreated = await prisma.goal.count({
        where: {
          userId,
          createdAt: {
            gte: startDate.toDate(),
            lte: now.toDate(),
          },
        },
      });

      // Get goals completed in period
      const goalsCompleted = await prisma.goal.count({
        where: {
          userId,
          completedAt: {
            gte: startDate.toDate(),
            lte: now.toDate(),
          },
        },
      });

      // Get tasks created in period
      const tasksCreated = await prisma.task.count({
        where: {
          userId,
          createdAt: {
            gte: startDate.toDate(),
            lte: now.toDate(),
          },
        },
      });

      // Calculate completion rate improvement
      const beforeTasks = await prisma.task.count({
        where: {
          userId,
          createdAt: { lt: startDate.toDate() },
        },
      });

      const beforeCompleted = await prisma.task.count({
        where: {
          userId,
          completedAt: { lt: startDate.toDate() },
        },
      });

      const beforeRate = beforeTasks > 0 ? (beforeCompleted / beforeTasks) * 100 : 0;

      const currentRate = completedTasks.length > 0 ? 100 : 0;

      return {
        period,
        startDate: startDate.toDate(),
        endDate: now.toDate(),
        tasks: {
          completed: completedTasks.length,
          created: tasksCreated,
          totalTimeSpent,
          totalEstimatedTime,
          avgTimePerTask,
          tasksPerDay: Array.from(tasksPerDay.entries()).map(([day, count]) => ({
            day,
            count,
          })),
        },
        goals: {
          created: goalsCreated,
          completed: goalsCompleted,
        },
        completionRate: {
          before: Math.round(beforeRate),
          current: Math.round(currentRate),
          improvement: Math.round(currentRate - beforeRate),
        },
      };
    } catch (error) {
      logger.error('Error in getTimeStats:', error);
      throw new AppError('获取时间统计失败', 500);
    }
  }

  /**
   * Get completion rate trends
   */
  async getCompletionRateTrend(userId: string, days: number = 30) {
    try {
      const endDate = dayjs().endOf('day');
      const startDate = endDate.subtract(days, 'day').startOf('day');

      // Get all completed tasks in the period
      const completedTasks = await prisma.task.findMany({
        where: {
          userId,
          completedAt: {
            gte: startDate.toDate(),
            lte: endDate.toDate(),
          },
        },
        select: {
          completedAt: true,
        },
      });

      // Get all created tasks in the period
      const createdTasks = await prisma.task.findMany({
        where: {
          userId,
          createdAt: {
            gte: startDate.toDate(),
            lte: endDate.toDate(),
          },
        },
        select: {
          createdAt: true,
        },
      });

      // Initialize daily data
      const dailyData = [];
      for (let i = 0; i < days; i++) {
        const date = startDate.add(i, 'day');
        const dateStr = date.format('YYYY-MM-DD');
        const dayStart = date.startOf('day').toDate();
        const dayEnd = date.endOf('day').toDate();

        // Count completed tasks on this day
        const completedCount = completedTasks.filter((task) => {
          return task.completedAt >= dayStart && task.completedAt <= dayEnd;
        }).length;

        // Count created tasks on this day
        const createdCount = createdTasks.filter((task) => {
          return task.createdAt >= dayStart && task.createdAt <= dayEnd;
        }).length;

        // Calculate cumulative completion rate
        const totalCreatedUntilNow = createdTasks.filter((task) => {
          return task.createdAt <= dayEnd;
        }).length;

        const totalCompletedUntilNow = completedTasks.filter((task) => {
          return task.completedAt <= dayEnd;
        }).length;

        const cumulativeRate = totalCreatedUntilNow > 0
          ? Math.round((totalCompletedUntilNow / totalCreatedUntilNow) * 100)
          : 0;

        dailyData.push({
          date: dateStr,
          completed: completedCount,
          created: createdCount,
          cumulativeRate,
        });
      }

      // Calculate overall trend
      const totalCreated = createdTasks.length;
      const totalCompleted = completedTasks.length;
      const overallRate = totalCreated > 0 ? Math.round((totalCompleted / totalCreated) * 100) : 0;

      // Calculate moving average (7-day)
      const movingAverage = [];
      for (let i = 6; i < dailyData.length; i++) {
        const sum = dailyData.slice(i - 6, i + 1).reduce((s, d) => s + d.completed, 0);
        movingAverage.push({
          date: dailyData[i].date,
          avg: Math.round(sum / 7),
        });
      }

      return {
        period: {
          startDate: startDate.toDate(),
          endDate: endDate.toDate(),
          days,
        },
        overall: {
          totalCreated,
          totalCompleted,
          completionRate: overallRate,
        },
        daily: dailyData,
        movingAverage,
      };
    } catch (error) {
      logger.error('Error in getCompletionRateTrend:', error);
      throw new AppError('获取完成率趋势失败', 500);
    }
  }

  /**
   * Get productivity insights
   */
  async getProductivityInsights(userId: string) {
    try {
      const now = dayjs();
      const lastWeek = now.subtract(7, 'day').startOf('day');
      const lastMonth = now.subtract(30, 'day').startOf('day');

      // Last week stats
      const [lastWeekTasks, lastWeekGoals] = await Promise.all([
        prisma.task.count({
          where: {
            userId,
            completedAt: { gte: lastWeek.toDate() },
          },
        }),
        prisma.goal.count({
          where: {
            userId,
            completedAt: { gte: lastWeek.toDate() },
          },
        }),
      ]);

      // Last month stats
      const [lastMonthTasks, lastMonthGoals] = await Promise.all([
        prisma.task.count({
          where: {
            userId,
            completedAt: { gte: lastMonth.toDate() },
          },
        }),
        prisma.goal.count({
          where: {
            userId,
            completedAt: { gte: lastMonth.toDate() },
          },
        }),
      ]);

      // Current streak (consecutive days with completed tasks)
      let currentStreak = 0;
      let checkDate = now.startOf('day');

      while (true) {
        const dayStart = checkDate.toDate();
        const dayEnd = checkDate.endOf('day').toDate();

        const hasCompletedTask = await prisma.task.findFirst({
          where: {
            userId,
            completedAt: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
        });

        if (hasCompletedTask) {
          currentStreak++;
          checkDate = checkDate.subtract(1, 'day');
        } else {
          break;
        }
      }

      // Most productive day
      const tasksByDayOfWeek = await prisma.task.groupBy({
        by: ['completedAt'],
        where: {
          userId,
          completedAt: { not: null },
        },
        _count: true,
      });

      // Group by day of week
      const dayOfWeekCounts = new Map<number, number>();
      tasksByDayOfWeek.forEach((item) => {
        if (item.completedAt) {
          const dayOfWeek = dayjs(item.completedAt).day();
          dayOfWeekCounts.set(dayOfWeek, (dayOfWeekCounts.get(dayOfWeek) || 0) + item._count);
        }
      });

      const mostProductiveDay = Array.from(dayOfWeekCounts.entries()).sort((a, b) => b[1] - a[1])[0];

      // Average completion time
      const tasksWithTime = await prisma.task.findMany({
        where: {
          userId,
          actualTime: { not: null },
          completedAt: { not: null },
        },
        select: {
          actualTime: true,
          estimatedTime: true,
        },
      });

      const avgCompletionTime =
        tasksWithTime.length > 0
          ? Math.round(tasksWithTime.reduce((sum, t) => sum + (t.actualTime || 0), 0) / tasksWithTime.length)
          : 0;

      const tasksOverestimated = tasksWithTime.filter((t) => (t.actualTime || 0) > (t.estimatedTime || 0)).length;
      const tasksUnderestimated = tasksWithTime.filter((t) => (t.actualTime || 0) < (t.estimatedTime || 0)).length;

      return {
        streak: {
          current: currentStreak,
        },
        weekly: {
          tasksCompleted: lastWeekTasks,
          goalsCompleted: lastWeekGoals,
        },
        monthly: {
          tasksCompleted: lastMonthTasks,
          goalsCompleted: lastMonthGoals,
        },
        patterns: {
          mostProductiveDay: mostProductiveDay ? mostProductiveDay[0] : null,
          avgCompletionTime,
          timeEstimationAccuracy: {
            overestimated: tasksOverestimated,
            underestimated: tasksUnderestimated,
            total: tasksWithTime.length,
          },
        },
      };
    } catch (error) {
      logger.error('Error in getProductivityInsights:', error);
      throw new AppError('获取生产力洞察失败', 500);
    }
  }

  /**
   * Generate custom report
   */
  async generateReport(
    userId: string,
    type: 'daily' | 'weekly' | 'monthly',
    date?: Date
  ) {
    try {
      const reportDate = date || new Date();
      let startDate: Date;
      let endDate: Date;

      switch (type) {
        case 'daily':
          startDate = dayjs(reportDate).startOf('day').toDate();
          endDate = dayjs(reportDate).endOf('day').toDate();
          break;
        case 'weekly':
          startDate = dayjs(reportDate).startOf('week').toDate();
          endDate = dayjs(reportDate).endOf('week').toDate();
          break;
        case 'monthly':
          startDate = dayjs(reportDate).startOf('month').toDate();
          endDate = dayjs(reportDate).endOf('month').toDate();
          break;
      }

      // Get data for the period
      const [
        goalsCreated,
        goalsCompleted,
        tasksCreated,
        tasksCompleted,
        completedTasksWithTime,
      ] = await Promise.all([
        prisma.goal.count({
          where: {
            userId,
            createdAt: { gte: startDate, lte: endDate },
          },
        }),
        prisma.goal.count({
          where: {
            userId,
            completedAt: { gte: startDate, lte: endDate },
          },
        }),
        prisma.task.count({
          where: {
            userId,
            createdAt: { gte: startDate, lte: endDate },
          },
        }),
        prisma.task.count({
          where: {
            userId,
            completedAt: { gte: startDate, lte: endDate },
          },
        }),
        prisma.task.findMany({
          where: {
            userId,
            completedAt: { gte: startDate, lte: endDate },
            actualTime: { not: null },
          },
          select: { actualTime: true },
        }),
      ]);

      const totalTimeSpent = completedTasksWithTime.reduce((sum, t) => sum + (t.actualTime || 0), 0);

      return {
        type,
        period: { startDate, endDate },
        summary: {
          goals: {
            created: goalsCreated,
            completed: goalsCompleted,
          },
          tasks: {
            created: tasksCreated,
            completed: tasksCompleted,
          },
          timeSpent: totalTimeSpent,
        },
        generatedAt: new Date(),
      };
    } catch (error) {
      logger.error('Error in generateReport:', error);
      throw new AppError('生成报告失败', 500);
    }
  }
}

export default new AnalyticsService();
