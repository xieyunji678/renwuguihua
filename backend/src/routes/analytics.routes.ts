import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All analytics routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/analytics/overview
 * @desc    Get overview statistics
 * @access  Private
 */
router.get('/overview', analyticsController.getOverview);

/**
 * @route   GET /api/analytics/goal-progress
 * @desc    Get goal progress statistics
 * @access  Private
 */
router.get('/goal-progress', analyticsController.getGoalProgress);

/**
 * @route   GET /api/analytics/task-distribution
 * @desc    Get task distribution statistics
 * @access  Private
 */
router.get('/task-distribution', analyticsController.getTaskDistribution);

/**
 * @route   GET /api/analytics/time-stats
 * @desc    Get time statistics (week/month/year)
 * @access  Private
 * @query   period - 'week' | 'month' | 'year' (default: 'week')
 */
router.get('/time-stats', analyticsController.getTimeStats);

/**
 * @route   GET /api/analytics/completion-trend
 * @desc    Get completion rate trends
 * @access  Private
 * @query   days - Number of days to analyze (default: 30)
 */
router.get('/completion-trend', analyticsController.getCompletionRateTrend);

/**
 * @route   GET /api/analytics/productivity
 * @desc    Get productivity insights
 * @access  Private
 */
router.get('/productivity', analyticsController.getProductivityInsights);

/**
 * @route   GET /api/analytics/reports
 * @desc    Generate custom report
 * @access  Private
 * @query   type - 'daily' | 'weekly' | 'monthly' (default: 'weekly')
 * @query   date - ISO date string (optional, default: today)
 */
router.get('/reports', analyticsController.generateReport);

export default router;
