import { Request, Response, NextFunction } from 'express';
import taskService from '../services/task.service';
import { TaskStatus, Priority } from '@prisma/client';

/**
 * Create a new task
 */
export const createTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const { title, description, goalId, priority, dueDate, estimatedTime, tags } =
      req.body;

    const task = await taskService.createTask({
      userId,
      title,
      description,
      goalId,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      estimatedTime,
      tags,
    });

    res.status(201).json({
      success: true,
      message: '任务创建成功',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get tasks with pagination and filters
 */
export const getTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const {
      page = '1',
      limit = '10',
      status,
      priority,
      goalId,
      tags,
      search,
    } = req.query;

    const filters = {
      ...(status && { status: status as TaskStatus }),
      ...(priority && { priority: priority as Priority }),
      ...(goalId && { goalId: goalId as string }),
      ...(tags && { tags: (tags as string).split(',') }),
      ...(search && { search: search as string }),
    };

    const result = await taskService.getTasks(userId, filters, {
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
 * Get task by ID
 */
export const getTaskById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const task = await taskService.getTaskById(id, userId);

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update task
 */
export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;
    const { title, description, status, priority, dueDate, estimatedTime, actualTime, tags, goalId } =
      req.body;

    const task = await taskService.updateTask(id, userId, {
      title,
      description,
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      estimatedTime,
      actualTime,
      tags,
      goalId,
    });

    res.status(200).json({
      success: true,
      message: '任务更新成功',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete task
 */
export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;

    const result = await taskService.deleteTask(id, userId);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update task status
 */
export const updateTaskStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;
    const { status } = req.body;

    const task = await taskService.updateTaskStatus(id, userId, status);

    res.status(200).json({
      success: true,
      message: '任务状态更新成功',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update task priority
 */
export const updateTaskPriority = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId!;
    const { priority } = req.body;

    const task = await taskService.updateTaskPriority(id, userId, priority);

    res.status(200).json({
      success: true,
      message: '任务优先级更新成功',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get today's tasks
 */
export const getTodayTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const tasks = await taskService.getTodayTasks(userId);

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get upcoming tasks
 */
export const getUpcomingTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const days = req.query.days ? parseInt(req.query.days as string) : 7;

    const tasks = await taskService.getUpcomingTasks(userId, days);

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get overdue tasks
 */
export const getOverdueTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const tasks = await taskService.getOverdueTasks(userId);

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get tasks by goal
 */
export const getTasksByGoal = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { goalId } = req.params;
    const userId = req.user?.userId!;

    const tasks = await taskService.getTasksByGoal(goalId, userId);

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get task statistics
 */
export const getTaskStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const stats = await taskService.getTaskStats(userId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk update task status
 */
export const bulkUpdateTaskStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const { taskIds, status } = req.body;

    const result = await taskService.bulkUpdateTaskStatus(taskIds, userId, status);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk delete tasks
 */
export const bulkDeleteTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const { taskIds } = req.body;

    const result = await taskService.bulkDeleteTasks(taskIds, userId);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
