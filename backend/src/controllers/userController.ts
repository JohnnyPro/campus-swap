import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database.js';
import { AuthRequest } from '../middleware/auth.js';
import bcrypt from 'bcrypt';
import { handleError } from '../utils/errorHandler.js';
import { logger } from '../utils/logger.js';

const updateProfileSchema = z.object({
  name: z.string().min(1, { message: 'Name cannot be empty' }).optional(),
  dormRoom: z.string().optional(),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }).optional(),
});

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    logger.debug('Get profile request', { userId: req.userId });

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        dormRoom: true,
        createdAt: true,
      },
    });

    if (!user) {
      logger.warn('Profile not found', { userId: req.userId });
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    handleError(error, res, 'getProfile');
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    logger.info('Update profile request', { userId: req.userId });

    const data = updateProfileSchema.parse(req.body);

    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.dormRoom !== undefined) updateData.dormRoom = data.dormRoom;
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        dormRoom: true,
        updatedAt: true,
      },
    });

    logger.info('Profile updated successfully', { userId: req.userId });
    res.json(user);
  } catch (error) {
    handleError(error, res, 'updateProfile');
  }
};
