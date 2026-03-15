import { Router } from 'express';

// Import route modules (will be created later)
// import authRoutes from './auth.routes';
// import goalRoutes from './goal.routes';
// import taskRoutes from './task.routes';
// import analyticsRoutes from './analytics.routes';

const router = Router();

// Mount routes
// router.use('/auth', authRoutes);
// router.use('/goals', goalRoutes);
// router.use('/tasks', taskRoutes);
// router.use('/analytics', analyticsRoutes);

// Placeholder to verify routes are working
router.get('/', (req, res) => {
  res.json({
    message: 'Life Planning API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      goals: '/api/goals',
      tasks: '/api/tasks',
      analytics: '/api/analytics',
    },
  });
});

export default router;
