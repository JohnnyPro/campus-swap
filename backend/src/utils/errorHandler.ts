import { Response } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { logger } from './logger.js';

export const handleError = (
  error: unknown,
  res: Response,
  context: string
): void => {
  // Handle Zod validation errors
  if (error instanceof z.ZodError) {
    logger.warn(`Validation error in ${context}`, { errors: error.errors });
    res.status(400).json({ error: error.errors });
    return;
  }

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    logger.error(`Prisma error in ${context}`, error, {
      code: error.code,
      meta: error.meta,
    });

    // Unique constraint violation
    if (error.code === 'P2002') {
      res.status(409).json({
        error: 'A record with this information already exists',
      });
      return;
    }

    // Foreign key constraint violation
    if (error.code === 'P2003') {
      res.status(400).json({
        error: 'Invalid reference to related record',
      });
      return;
    }

    // Record not found
    if (error.code === 'P2025') {
      res.status(404).json({
        error: 'Record not found',
      });
      return;
    }

    res.status(500).json({ error: 'Database error occurred' });
    return;
  }

  // Handle Prisma validation errors
  if (error instanceof Prisma.PrismaClientValidationError) {
    logger.error(`Prisma validation error in ${context}`, error);
    res.status(400).json({ error: 'Invalid data provided' });
    return;
  }

  // Handle generic errors
  if (error instanceof Error) {
    logger.error(`Error in ${context}`, error);

    // Don't expose internal error details in production
    if (process.env.NODE_ENV === 'production') {
      res.status(500).json({ error: 'Internal server error' });
      return;
    }

    res.status(500).json({
      error: 'Internal server error',
      details: error.message,
    });
    return;
  }

  // Handle unknown errors
  logger.error(`Unknown error in ${context}`, error);
  res.status(500).json({ error: 'An unexpected error occurred' });
};
