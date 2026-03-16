import { Request, Response, NextFunction } from 'express';
import analyticsService from '../services/analytics.service';

/**
 * Get overview statistics
 */
export const getOverview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const overview = await analyticsService.getOverview(userId);

    res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get goal progress statistics
 */
export const getGoalProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const progress = await analyticsService.getGoalProgress(userId);

    res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get task distribution statistics
 */
export const getTaskDistribution = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const distribution = await analyticsService.getTaskDistribution(userId);

    res.status(200).json({
      success: true,
      data: distribution,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get time statistics
 */
export const getTimeStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const period = (req.query.period as 'week' | 'month' | 'year') || 'week';

    const stats = await analyticsService.getTimeStats(userId, period);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get completion rate trends
 */
export const getCompletionRateTrend = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const days = req.query.days ? parseInt(req.query.days as string) : 30;

    const trend = await analyticsService.getCompletionRateTrend(userId, days);

    res.status(200).json({
      success: true,
      data: trend,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get productivity insights
 */
export const getProductivityInsights = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;

    const insights = await analyticsService.getProductivityInsights(userId);

    res.status(200).json({
      success: true,
      data: insights,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate custom report
 */
export const generateReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId!;
    const { type, date } = req.query;

    const reportType = (type as 'daily' | 'weekly' | 'monthly') || 'weekly';
    const reportDate = date ? new Date(date as string) : undefined;

    const report = await analyticsService.generateReport(userId, reportType, reportDate);

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};
