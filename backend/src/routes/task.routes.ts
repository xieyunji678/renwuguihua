import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  updateTaskPrioritySchema,
  bulkUpdateTaskStatusSchema,
  bulkDeleteTasksSchema,
} from '../utils/validators';

const router = Router();

// All task routes require authentication
router.use(authenticate);

// ==================== Task Routes ====================

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 */
router.post('/', validate(createTaskSchema), taskController.createTask);

/**
 * @route   GET /api/tasks
 * @desc    Get tasks with pagination and filters
 * @access  Private
 */
router.get('/', taskController.getTasks);

/**
 * @route   GET /api/tasks/stats
 * @desc    Get task statistics
 * @access  Private
 */
router.get('/stats', taskController.getTaskStats);

/**
 * @route   GET /api/tasks/today
 * @desc    Get today's tasks
 * @access  Private
 */
router.get('/today', taskController.getTodayTasks);

/**
 * @route   GET /api/tasks/upcoming
 * @desc    Get upcoming tasks (due in the next N days)
 * @access  Private
 */
router.get('/upcoming', taskController.getUpcomingTasks);

/**
 * @route   GET /api/tasks/overdue
 * @desc    Get overdue tasks
 * @access  Private
 */
router.get('/overdue', taskController.getOverdueTasks);

/**
 * @route   GET /api/tasks/goal/:goalId
 * @desc    Get tasks for a specific goal
 * @access  Private
 */
router.get('/goal/:goalId', taskController.getTasksByGoal);

/**
 * @route   GET /api/tasks/:id
 * @desc    Get task by ID
 * @access  Private
 */
router.get('/:id', taskController.getTaskById);

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update task
 * @access  Private
 */
router.put('/:id', validate(updateTaskSchema), taskController.updateTask);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete task
 * @access  Private
 */
router.delete('/:id', taskController.deleteTask);

/**
 * @route   PATCH /api/tasks/:id/status
 * @desc    Update task status
 * @access  Private
 */
router.patch('/:id/status', validate(updateTaskStatusSchema), taskController.updateTaskStatus);

/**
 * @route   PATCH /api/tasks/:id/priority
 * @desc    Update task priority
 * @access  Private
 */
router.patch('/:id/priority', validate(updateTaskPrioritySchema), taskController.updateTaskPriority);

// ==================== Bulk Operations ====================

/**
 * @route   POST /api/tasks/bulk/status
 * @desc    Bulk update task status
 * @access  Private
 */
router.post('/bulk/status', validate(bulkUpdateTaskStatusSchema), taskController.bulkUpdateTaskStatus);

/**
 * @route   POST /api/tasks/bulk/delete
 * @desc    Bulk delete tasks
 * @access  Private
 */
router.post('/bulk/delete', validate(bulkDeleteTasksSchema), taskController.bulkDeleteTasks);

export default router;
