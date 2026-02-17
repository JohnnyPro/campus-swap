import { Response } from 'express';
import prisma from '../config/database.js';
import { AuthRequest } from '../middleware/auth.js';
import { handleError } from '../utils/errorHandler.js';
import { logger } from '../utils/logger.js';

export const searchTags = async (req: AuthRequest, res: Response) => {
  try {
    const { q } = req.query;
    logger.debug('Search tags request', { query: q });

    const where: any = {};
    if (q && typeof q === 'string' && q.trim().length > 0) {
      where.name = { contains: q.trim().toLowerCase(), mode: 'insensitive' };
    }

    const tags = await prisma.tag.findMany({
      where,
      orderBy: { name: 'asc' },
      take: 20,
    });

    res.json(tags);
  } catch (error) {
    handleError(error, res, 'searchTags');
  }
};
