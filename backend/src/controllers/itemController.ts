import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database.js';
import { AuthRequest } from '../middleware/auth.js';
import { Category } from '@prisma/client';
import { handleError } from '../utils/errorHandler.js';
import { logger } from '../utils/logger.js';

const VALID_CATEGORIES = ['ELECTRONICS', 'BOOKS', 'FURNITURE', 'CLOTHING', 'SPORTS', 'OTHER'] as const;

const tagSchema = z.string()
  .min(1, { message: 'Tag must not be empty' })
  .max(30, { message: 'Tag must be at most 30 characters' })
  .regex(/^\S+$/, { message: 'Tag must be a single word with no spaces' });

const createItemSchema = z.object({
  title: z.string()
    .min(5, { message: 'Title must be at least 5 characters' })
    .max(100, { message: 'Title must be at most 100 characters' }),
  description: z.string().max(1000, { message: 'Description must be at most 1000 characters' }).optional().default(''),
  category: z.enum(VALID_CATEGORIES, {
    errorMap: () => ({ message: 'Invalid category. Must be one of: ' + VALID_CATEGORIES.join(', ') })
  }),
  condition: z.string()
    .min(1, { message: 'Condition is required' })
    .max(50, { message: 'Condition must be at most 50 characters' }),
  tags: z.array(tagSchema).optional().default([]),
});

const updateItemSchema = z.object({
  title: z.string()
    .min(5, { message: 'Title must be at least 5 characters' })
    .max(100, { message: 'Title must be at most 100 characters' })
    .optional(),
  description: z.string().max(1000, { message: 'Description must be at most 1000 characters' }).optional(),
  category: z.enum(VALID_CATEGORIES, {
    errorMap: () => ({ message: 'Invalid category. Must be one of: ' + VALID_CATEGORIES.join(', ') })
  }).optional(),
  condition: z.string()
    .min(1, { message: 'Condition cannot be empty' })
    .max(50, { message: 'Condition must be at most 50 characters' })
    .optional(),
  tags: z.array(tagSchema).optional(),
});

export const getAllItems = async (req: AuthRequest, res: Response) => {
  try {
    const { category, search } = req.query;
    logger.debug('Get all items request', { userId: req.userId, category, search });

    const where: any = {
      userId: { not: req.userId },
    };

    if (category && category !== 'ALL') {
      where.category = category as Category;
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      const term = search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      ];
    }

    const items = await prisma.item.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        tags: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    logger.debug('Items retrieved', { count: items.length });
    res.json(items);
  } catch (error) {
    handleError(error, res, 'getAllItems');
  }
};

export const getMyItems = async (req: AuthRequest, res: Response) => {
  try {
    logger.debug('Get my items request', { userId: req.userId });

    const items = await prisma.item.findMany({
      where: { userId: req.userId },
      include: { tags: true },
      orderBy: { createdAt: 'desc' },
    });

    logger.debug('User items retrieved', { userId: req.userId, count: items.length });
    res.json(items);
  } catch (error) {
    handleError(error, res, 'getMyItems');
  }
};

export const getItemById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    logger.debug('Get item by ID request', { itemId: id, userId: req.userId });

    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            dormRoom: true,
          },
        },
        tags: true,
      },
    });

    if (!item) {
      logger.warn('Item not found', { itemId: id });
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    handleError(error, res, 'getItemById');
  }
};

export const createItem = async (req: AuthRequest, res: Response) => {
  try {
    logger.info('Create item request', { userId: req.userId });

    const { tags: tagNames, ...data } = createItemSchema.parse(req.body);

    const item = await prisma.item.create({
      data: {
        ...data,
        userId: req.userId!,
        tags: {
          connectOrCreate: tagNames.map((name) => ({
            where: { name: name.toLowerCase() },
            create: { name: name.toLowerCase() },
          })),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        tags: true,
      },
    });

    logger.info('Item created successfully', { itemId: item.id, userId: req.userId });
    res.status(201).json(item);
  } catch (error) {
    handleError(error, res, 'createItem');
  }
};

export const updateItem = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    logger.info('Update item request', { itemId: id, userId: req.userId });

    const { tags: tagNames, ...data } = updateItemSchema.parse(req.body);

    const existingItem = await prisma.item.findUnique({ where: { id } });
    if (!existingItem) {
      logger.warn('Update failed: Item not found', { itemId: id });
      return res.status(404).json({ error: 'Item not found' });
    }

    if (existingItem.userId !== req.userId) {
      logger.warn('Update failed: Not authorized', { itemId: id, userId: req.userId, ownerId: existingItem.userId });
      return res.status(403).json({ error: 'Not authorized' });
    }

    const tagUpdate = tagNames !== undefined
      ? {
          set: [],
          connectOrCreate: tagNames.map((name) => ({
            where: { name: name.toLowerCase() },
            create: { name: name.toLowerCase() },
          })),
        }
      : undefined;

    const item = await prisma.item.update({
      where: { id },
      data: {
        ...data,
        ...(tagUpdate ? { tags: tagUpdate } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        tags: true,
      },
    });

    logger.info('Item updated successfully', { itemId: id, userId: req.userId });
    res.json(item);
  } catch (error) {
    handleError(error, res, 'updateItem');
  }
};

export const deleteItem = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    logger.info('Delete item request', { itemId: id, userId: req.userId });

    const existingItem = await prisma.item.findUnique({ where: { id } });
    if (!existingItem) {
      logger.warn('Delete failed: Item not found', { itemId: id });
      return res.status(404).json({ error: 'Item not found' });
    }

    if (existingItem.userId !== req.userId) {
      logger.warn('Delete failed: Not authorized', { itemId: id, userId: req.userId, ownerId: existingItem.userId });
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.item.delete({ where: { id } });

    logger.info('Item deleted successfully', { itemId: id, userId: req.userId });
    res.status(204).send();
  } catch (error) {
    handleError(error, res, 'deleteItem');
  }
};
