import { Router } from 'express';
import * as goalController from '../controllers/goal.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createGoalSchema,
  updateGoalSchema,
  createMilestoneSchema,
} from '../utils/validators';

const router = Router();

// All goal routes require authentication
router.use(authenticate);

// ==================== Goal Routes ====================

/**
 * @route   POST /api/goals
 * @desc    Create a new goal
 * @access  Private
 */
router.post('/', validate(createGoalSchema), goalController.createGoal);

/**
 * @route   GET /api/goals
 * @desc    Get goals with pagination and filters
 * @access  Private
 */
router.get('/', goalController.getGoals);

/**
 * @route   GET /api/goals/stats
 * @desc    Get goal statistics
 * @access  Private
 */
router.get('/stats', goalController.getGoalStats);

/**
 * @route   GET /api/goals/by-category
 * @desc    Get goals grouped by category
 * @access  Private
 */
router.get('/by-category', goalController.getGoalsByCategory);

/**
 * @route   GET /api/goals/upcoming
 * @desc    Get upcoming goals
 * @access  Private
 */
router.get('/upcoming', goalController.getUpcomingGoals);

/**
 * @route   GET /api/goals/overdue
 * @desc    Get overdue goals
 * @access  Private
 */
router.get('/overdue', goalController.getOverdueGoals);

/**
 * @route   GET /api/goals/:id
 * @desc    Get goal by ID
 * @access  Private
 */
router.get('/:id', goalController.getGoalById);

/**
 * @route   PUT /api/goals/:id
 * @desc    Update goal
 * @access  Private
 */
router.put('/:id', validate(updateGoalSchema), goalController.updateGoal);

/**
 * @route   DELETE /api/goals/:id
 * @desc    Delete goal
 * @access  Private
 */
router.delete('/:id', goalController.deleteGoal);

/**
 * @route   POST /api/goals/:id/complete
 * @desc    Mark goal as completed
 * @access  Private
 */
router.post('/:id/complete', goalController.completeGoal);

/**
 * @route   POST /api/goals/:id/progress
 * @desc    Calculate goal progress
 * @access  Private
 */
router.post('/:id/progress', goalController.calculateProgress);

// ==================== Milestone Routes ====================

/**
 * @route   POST /api/goals/:goalId/milestones
 * @desc    Create a new milestone for a goal
 * @access  Private
 */
router.post(
  '/:goalId/milestones',
  validate(createMilestoneSchema),
  goalController.createMilestone
);

/**
 * @route   GET /api/goals/:goalId/milestones
 * @desc    Get all milestones for a goal
 * @access  Private
 */
router.get('/:goalId/milestones', goalController.getMilestones);

/**
 * @route   GET /api/goals/milestones/:id
 * @desc    Get milestone by ID
 * @access  Private
 */
router.get('/milestones/:id', goalController.getMilestoneById);

/**
 * @route   PUT /api/goals/milestones/:id
 * @desc    Update milestone
 * @access  Private
 */
router.put('/milestones/:id', goalController.updateMilestone);

/**
 * @route   DELETE /api/goals/milestones/:id
 * @desc    Delete milestone
 * @access  Private
 */
router.delete('/milestones/:id', goalController.deleteMilestone);

/**
 * @route   POST /api/goals/:goalId/milestones/reorder
 * @desc    Reorder milestones
 * @access  Private
 */
router.post('/:goalId/milestones/reorder', goalController.reorderMilestones);

/**
 * @route   POST /api/goals/milestones/:id/toggle
 * @desc    Toggle milestone completion
 * @access  Private
 */
router.post('/milestones/:id/toggle', goalController.toggleMilestoneCompletion);

export default router;
