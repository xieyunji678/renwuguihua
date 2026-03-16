import { prisma } from '../config';
import logger from '../utils/logger';
import { AppError } from '../middleware/error.middleware';

interface CreateMilestoneData {
  goalId: string;
  title: string;
  description?: string;
  targetDate?: Date;
  order?: number;
}

interface UpdateMilestoneData {
  title?: string;
  description?: string;
  targetDate?: Date;
  completed?: boolean;
  order?: number;
}

class MilestoneService {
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
   * Create a new milestone
   */
  async createMilestone(data: CreateMilestoneData, userId: string) {
    try {
      // Verify goal ownership
      await this.verifyGoalOwnership(data.goalId, userId);

      // Get the highest order for this goal
      const maxOrder = await prisma.milestone.findFirst({
        where: { goalId: data.goalId },
        orderBy: { order: 'desc' },
        select: { order: true },
      });

      const order = data.order !== undefined ? data.order : (maxOrder?.order ?? -1) + 1;

      const milestone = await prisma.milestone.create({
        data: {
          goalId: data.goalId,
          title: data.title,
          description: data.description,
          targetDate: data.targetDate,
          order,
          completed: false,
        },
      });

      // Recalculate goal progress
      await prisma.$transaction(async (tx) => {
        const goal = await tx.goal.findUnique({
          where: { id: data.goalId },
          include: {
            milestones: true,
            tasks: true,
          },
        });

        if (goal) {
          const totalMilestones = goal.milestones.length;
          const completedMilestones = goal.milestones.filter((m) => m.completed).length;
          const milestoneProgress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 50 : 0;

          const totalTasks = goal.tasks.length;
          const completedTasks = goal.tasks.filter((t) => t.status === 'COMPLETED').length;
          const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 50 : 0;

          const totalProgress = Math.round(milestoneProgress + taskProgress);

          await tx.goal.update({
            where: { id: data.goalId },
            data: { progress: totalProgress },
          });
        }
      });

      logger.info(`Milestone created: ${milestone.id} for goal: ${data.goalId}`);

      return milestone;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in createMilestone:', error);
      throw new AppError('创建里程碑失败', 500);
    }
  }

  /**
   * Get milestones for a goal
   */
  async getMilestones(goalId: string, userId: string) {
    try {
      // Verify goal ownership
      await this.verifyGoalOwnership(goalId, userId);

      const milestones = await prisma.milestone.findMany({
        where: { goalId },
        orderBy: { order: 'asc' },
      });

      return milestones;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in getMilestones:', error);
      throw new AppError('获取里程碑失败', 500);
    }
  }

  /**
   * Get milestone by ID
   */
  async getMilestoneById(milestoneId: string, userId: string) {
    try {
      const milestone = await prisma.milestone.findUnique({
        where: { id: milestoneId },
        include: {
          goal: {
            select: {
              userId: true,
            },
          },
        },
      });

      if (!milestone) {
        throw new AppError('里程碑不存在', 404);
      }

      // Verify ownership
      if (milestone.goal.userId !== userId) {
        throw new AppError('无权访问此里程碑', 403);
      }

      return milestone;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in getMilestoneById:', error);
      throw new AppError('获取里程碑详情失败', 500);
    }
  }

  /**
   * Update milestone
   */
  async updateMilestone(milestoneId: string, userId: string, data: UpdateMilestoneData) {
    try {
      // Get milestone with goal
      const milestone = await prisma.milestone.findUnique({
        where: { id: milestoneId },
        include: {
          goal: {
            select: {
              userId: true,
            },
          },
        },
      });

      if (!milestone) {
        throw new AppError('里程碑不存在', 404);
      }

      // Verify ownership
      if (milestone.goal.userId !== userId) {
        throw new AppError('无权修改此里程碑', 403);
      }

      // Update milestone
      const updatedMilestone = await prisma.milestone.update({
        where: { id: milestoneId },
        data: {
          ...data,
          ...(data.completed && { completedAt: new Date() }),
        },
      });

      // Recalculate goal progress
      await prisma.$transaction(async (tx) => {
        const goal = await tx.goal.findUnique({
          where: { id: milestone.goalId },
          include: {
            milestones: true,
            tasks: true,
          },
        });

        if (goal) {
          const totalMilestones = goal.milestones.length;
          const completedMilestones = goal.milestones.filter((m) => m.completed).length;
          const milestoneProgress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 50 : 0;

          const totalTasks = goal.tasks.length;
          const completedTasks = goal.tasks.filter((t) => t.status === 'COMPLETED').length;
          const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 50 : 0;

          const totalProgress = Math.round(milestoneProgress + taskProgress);

          await tx.goal.update({
            where: { id: milestone.goalId },
            data: { progress: totalProgress },
          });
        }
      });

      logger.info(`Milestone updated: ${milestoneId}`);

      return updatedMilestone;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in updateMilestone:', error);
      throw new AppError('更新里程碑失败', 500);
    }
  }

  /**
   * Delete milestone
   */
  async deleteMilestone(milestoneId: string, userId: string) {
    try {
      // Get milestone with goal
      const milestone = await prisma.milestone.findUnique({
        where: { id: milestoneId },
        include: {
          goal: {
            select: {
              userId: true,
            },
          },
        },
      });

      if (!milestone) {
        throw new AppError('里程碑不存在', 404);
      }

      // Verify ownership
      if (milestone.goal.userId !== userId) {
        throw new AppError('无权删除此里程碑', 403);
      }

      const goalId = milestone.goalId;

      // Delete milestone
      await prisma.milestone.delete({
        where: { id: milestoneId },
      });

      // Recalculate goal progress
      await prisma.$transaction(async (tx) => {
        const goal = await tx.goal.findUnique({
          where: { id: goalId },
          include: {
            milestones: true,
            tasks: true,
          },
        });

        if (goal) {
          const totalMilestones = goal.milestones.length;
          const completedMilestones = goal.milestones.filter((m) => m.completed).length;
          const milestoneProgress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 50 : 0;

          const totalTasks = goal.tasks.length;
          const completedTasks = goal.tasks.filter((t) => t.status === 'COMPLETED').length;
          const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 50 : 0;

          const totalProgress = Math.round(milestoneProgress + taskProgress);

          await tx.goal.update({
            where: { id: goalId },
            data: { progress: totalProgress },
          });
        }
      });

      logger.info(`Milestone deleted: ${milestoneId}`);

      return { message: '里程碑删除成功' };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in deleteMilestone:', error);
      throw new AppError('删除里程碑失败', 500);
    }
  }

  /**
   * Reorder milestones
   */
  async reorderMilestones(goalId: string, userId: string, milestoneIds: string[]) {
    try {
      // Verify goal ownership
      await this.verifyGoalOwnership(goalId, userId);

      // Update order for each milestone
      await prisma.$transaction(
        milestoneIds.map((id, index) =>
          prisma.milestone.update({
            where: { id },
            data: { order: index },
          })
        )
      );

      logger.info(`Milestones reordered for goal: ${goalId}`);

      return { message: '里程碑排序成功' };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in reorderMilestones:', error);
      throw new AppError('排序里程碑失败', 500);
    }
  }

  /**
   * Toggle milestone completion
   */
  async toggleMilestoneCompletion(milestoneId: string, userId: string) {
    try {
      // Get milestone with goal
      const milestone = await prisma.milestone.findUnique({
        where: { id: milestoneId },
        include: {
          goal: {
            select: {
              userId: true,
            },
          },
        },
      });

      if (!milestone) {
        throw new AppError('里程碑不存在', 404);
      }

      // Verify ownership
      if (milestone.goal.userId !== userId) {
        throw new AppError('无权修改此里程碑', 403);
      }

      // Toggle completion
      const updatedMilestone = await prisma.milestone.update({
        where: { id: milestoneId },
        data: {
          completed: !milestone.completed,
          completedAt: !milestone.completed ? new Date() : null,
        },
      });

      // Recalculate goal progress
      await prisma.$transaction(async (tx) => {
        const goal = await tx.goal.findUnique({
          where: { id: milestone.goalId },
          include: {
            milestones: true,
            tasks: true,
          },
        });

        if (goal) {
          const totalMilestones = goal.milestones.length;
          const completedMilestones = goal.milestones.filter((m) => m.completed).length;
          const milestoneProgress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 50 : 0;

          const totalTasks = goal.tasks.length;
          const completedTasks = goal.tasks.filter((t) => t.status === 'COMPLETED').length;
          const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 50 : 0;

          const totalProgress = Math.round(milestoneProgress + taskProgress);

          await tx.goal.update({
            where: { id: milestone.goalId },
            data: { progress: totalProgress },
          });
        }
      });

      logger.info(`Milestone completion toggled: ${milestoneId}`);

      return updatedMilestone;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in toggleMilestoneCompletion:', error);
      throw new AppError('切换里程碑状态失败', 500);
    }
  }
}

export default new MilestoneService();
