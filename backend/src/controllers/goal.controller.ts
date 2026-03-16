import { Request, Response, NextFunction } from 'express';
import goalService from '../services/goal.service';
import milestoneService from '../services/milestone.service';

/**
 * Create a new goal
 */
export const createGoal = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const { title, description, category, targetDate, priority } = req.body;

    const goal = await goalService.createGoal({
      userId,
      title,
      description,
      category,
      targetDate: targetDate ? new Date(targetDate) : undefined,
      priority,
    });

    res.status(201).json({
      success: true,
      message: '目标创建成功',
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get goals with pagination and filters
 */
export const getGoals = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const {
      page = '1',
      limit = '10',
      category,
      status,
      priority,
      search,
    } = req.query;

    const filters = {
      ...(category && { category: category as string }),
      ...(status && { status: status as string }),
      ...(priority && { priority: priority as string }),
      ...(search && { search: search as string }),
    };

    const result = await goalService.getGoals(userId, filters, {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get goal by ID
 */
export const getGoalById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const goal = await goalService.getGoalById(id, userId);

    res.status(200).json({
      success: true,
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update goal
 */
export const updateGoal = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;
    const { title, description, category, status, targetDate, progress, priority } =
      req.body;

    const goal = await goalService.updateGoal(id, userId, {
      title,
      description,
      category,
      status,
      targetDate: targetDate ? new Date(targetDate) : undefined,
      progress,
      priority,
    });

    res.status(200).json({
      success: true,
      message: '目标更新成功',
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete goal
 */
export const deleteGoal = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const result = await goalService.deleteGoal(id, userId);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Complete goal
 */
export const completeGoal = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const goal = await goalService.completeGoal(id, userId);

    res.status(200).json({
      success: true,
      message: '目标已完成',
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Calculate goal progress
 */
export const calculateProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    // Verify ownership first
    await goalService.getGoalById(id, userId);

    const progress = await goalService.calculateGoalProgress(id);

    res.status(200).json({
      success: true,
      data: { progress },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get goal statistics
 */
export const getGoalStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const stats = await goalService.getGoalStats(userId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get goals by category
 */
export const getGoalsByCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const goals = await goalService.getGoalsByCategory(userId);

    res.status(200).json({
      success: true,
      data: goals,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get upcoming goals
 */
export const getUpcomingGoals = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;

    const goals = await goalService.getUpcomingGoals(userId, limit);

    res.status(200).json({
      success: true,
      data: goals,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get overdue goals
 */
export const getOverdueGoals = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const goals = await goalService.getOverdueGoals(userId);

    res.status(200).json({
      success: true,
      data: goals,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== Milestone Controllers ====================

/**
 * Create milestone
 */
export const createMilestone = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const { goalId, title, description, targetDate, order } = req.body;

    const milestone = await milestoneService.createMilestone(
      {
        goalId,
        title,
        description,
        targetDate: targetDate ? new Date(targetDate) : undefined,
        order,
      },
      userId
    );

    res.status(201).json({
      success: true,
      message: '里程碑创建成功',
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get milestones for a goal
 */
export const getMilestones = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { goalId } = req.params;
    const userId = req.user?.userId!;

    const milestones = await milestoneService.getMilestones(goalId, userId);

    res.status(200).json({
      success: true,
      data: milestones,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get milestone by ID
 */
export const getMilestoneById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const milestone = await milestoneService.getMilestoneById(id, userId);

    res.status(200).json({
      success: true,
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update milestone
 */
export const updateMilestone = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;
    const { title, description, targetDate, completed, order } = req.body;

    const milestone = await milestoneService.updateMilestone(id, userId, {
      title,
      description,
      targetDate: targetDate ? new Date(targetDate) : undefined,
      completed,
      order,
    });

    res.status(200).json({
      success: true,
      message: '里程碑更新成功',
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete milestone
 */
export const deleteMilestone = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const result = await milestoneService.deleteMilestone(id, userId);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reorder milestones
 */
export const reorderMilestones = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { goalId } = req.params;
    const userId = req.user?.userId!;
    const { milestoneIds } = req.body;

    const result = await milestoneService.reorderMilestones(
      goalId,
      userId,
      milestoneIds
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle milestone completion
 */
export const toggleMilestoneCompletion = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const milestone = await milestoneService.toggleMilestoneCompletion(id, userId);

    res.status(200).json({
      success: true,
      message: '里程碑状态已更新',
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};
