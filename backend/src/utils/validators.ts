import Joi from 'joi';

// Auth validation schemas
export const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': '请输入有效的邮箱地址',
    'any.required': '邮箱是必填项',
  }),
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .required()
    .messages({
      'string.alphanum': '用户名只能包含字母和数字',
      'string.min': '用户名至少需要3个字符',
      'string.max': '用户名不能超过30个字符',
      'any.required': '用户名是必填项',
    }),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.min': '密码至少需要8个字符',
      'string.pattern.base':
        '密码必须包含至少一个大写字母、一个小写字母和一个数字',
      'any.required': '密码是必填项',
    }),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': '请输入有效的邮箱地址',
    'any.required': '邮箱是必填项',
  }),
  password: Joi.string().required().messages({
    'any.required': '密码是必填项',
  }),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    'any.required': 'Refresh token is required',
  }),
});

// Goal validation schemas
export const createGoalSchema = Joi.object({
  title: Joi.string().min(1).max(200).required().messages({
    'string.min': '标题不能为空',
    'string.max': '标题不能超过200个字符',
    'any.required': '标题是必填项',
  }),
  description: Joi.string().max(1000).allow('').optional(),
  category: Joi.string()
    .valid(
      'CAREER',
      'HEALTH',
      'EDUCATION',
      'FINANCE',
      'RELATIONSHIP',
      'PERSONAL',
      'OTHER'
    )
    .required()
    .messages({
      'any.only': '请选择有效的分类',
      'any.required': '分类是必填项',
    }),
  targetDate: Joi.date().iso().optional().messages({
    'date.format': '请输入有效的日期',
  }),
  priority: Joi.string()
    .valid('LOW', 'MEDIUM', 'HIGH', 'URGENT')
    .optional()
    .default('MEDIUM'),
});

export const updateGoalSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  description: Joi.string().max(1000).allow('').optional(),
  category: Joi.string()
    .valid(
      'CAREER',
      'HEALTH',
      'EDUCATION',
      'FINANCE',
      'RELATIONSHIP',
      'PERSONAL',
      'OTHER'
    )
    .optional(),
  status: Joi.string()
    .valid('PLANNING', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'CANCELLED')
    .optional(),
  targetDate: Joi.date().iso().optional(),
  progress: Joi.number().min(0).max(100).optional().messages({
    'number.min': '进度不能小于0',
    'number.max': '进度不能大于100',
  }),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'URGENT').optional(),
});

// Task validation schemas
export const createTaskSchema = Joi.object({
  title: Joi.string().min(1).max(200).required().messages({
    'string.min': '标题不能为空',
    'string.max': '标题不能超过200个字符',
    'any.required': '标题是必填项',
  }),
  description: Joi.string().max(1000).allow('').optional(),
  goalId: Joi.string().uuid().optional().messages({
    'string.guid': '请提供有效的目标ID',
  }),
  priority: Joi.string()
    .valid('LOW', 'MEDIUM', 'HIGH', 'URGENT')
    .optional()
    .default('MEDIUM'),
  dueDate: Joi.date().iso().optional().messages({
    'date.format': '请输入有效的日期',
  }),
  estimatedTime: Joi.number().min(1).optional().messages({
    'number.min': '预估时间必须大于0',
  }),
  tags: Joi.array().items(Joi.string()).optional().default([]),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  description: Joi.string().max(1000).allow('').optional(),
  status: Joi.string()
    .valid('TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
    .optional(),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'URGENT').optional(),
  dueDate: Joi.date().iso().optional(),
  estimatedTime: Joi.number().min(1).optional(),
  actualTime: Joi.number().min(0).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
});

export const updateTaskStatusSchema = Joi.object({
  status: Joi.string()
    .valid('TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
    .required()
    .messages({
      'any.only': '请选择有效的状态',
      'any.required': '状态是必填项',
    }),
});

export const updateTaskPrioritySchema = Joi.object({
  priority: Joi.string()
    .valid('LOW', 'MEDIUM', 'HIGH', 'URGENT')
    .required()
    .messages({
      'any.only': '请选择有效的优先级',
      'any.required': '优先级是必填项',
    }),
});

// Bulk operation validation schemas
export const bulkUpdateTaskStatusSchema = Joi.object({
  taskIds: Joi.array().items(Joi.string().uuid()).min(1).required().messages({
    'array.min': '至少选择一个任务',
    'any.required': '任务ID列表是必填项',
  }),
  status: Joi.string()
    .valid('TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
    .required()
    .messages({
      'any.only': '请选择有效的状态',
      'any.required': '状态是必填项',
    }),
});

export const bulkDeleteTasksSchema = Joi.object({
  taskIds: Joi.array().items(Joi.string().uuid()).min(1).required().messages({
    'array.min': '至少选择一个任务',
    'any.required': '任务ID列表是必填项',
  }),
});

// Milestone validation schemas
export const createMilestoneSchema = Joi.object({
  goalId: Joi.string().uuid().required().messages({
    'string.guid': '请提供有效的目标ID',
    'any.required': '目标ID是必填项',
  }),
  title: Joi.string().min(1).max(200).required().messages({
    'string.min': '标题不能为空',
    'string.max': '标题不能超过200个字符',
    'any.required': '标题是必填项',
  }),
  description: Joi.string().max(1000).allow('').optional(),
  targetDate: Joi.date().iso().optional().messages({
    'date.format': '请输入有效的日期',
  }),
  order: Joi.number().min(0).optional().default(0),
});
