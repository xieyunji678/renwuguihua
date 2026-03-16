import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import { AppError } from './error.middleware';

export const validate =
  (schema: any) => (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail: any) => detail.message)
        .join('; ');

      logger.warn(`Validation error: ${errorMessage}`);

      throw new AppError(errorMessage, 400);
    }

    next();
  };

export const validateQuery =
  (schema: any) => (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail: any) => detail.message)
        .join('; ');

      logger.warn(`Query validation error: ${errorMessage}`);

      throw new AppError(errorMessage, 400);
    }

    next();
  };

export const validateParams =
  (schema: any) => (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail: any) => detail.message)
        .join('; ');

      logger.warn(`Params validation error: ${errorMessage}`);

      throw new AppError(errorMessage, 400);
    }

    next();
  };
