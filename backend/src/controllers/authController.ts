import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../config/database.js';
import { handleError } from '../utils/errorHandler.js';
import { logger } from '../utils/logger.js';

const signupSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  name: z.string().min(1, { message: 'Name is required' }),
  dormRoom: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export const signup = async (req: Request, res: Response) => {
  try {
    logger.info('Signup attempt', { email: req.body.email });

    const { email, password, name, dormRoom } = signupSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      logger.warn('Signup failed: User already exists', { email });
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        dormRoom,
      },
      select: {
        id: true,
        email: true,
        name: true,
        dormRoom: true,
        createdAt: true,
      },
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
      expiresIn: '7d',
    });

    logger.info('User signed up successfully', { userId: user.id, email: user.email });
    res.status(201).json({ user, token });
  } catch (error) {
    handleError(error, res, 'signup');
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    logger.info('Login attempt', { email: req.body.email });

    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      logger.warn('Login failed: User not found', { email });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      logger.warn('Login failed: Invalid password', { email });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
      expiresIn: '7d',
    });

    logger.info('User logged in successfully', { userId: user.id, email: user.email });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        dormRoom: user.dormRoom,
      },
      token,
    });
  } catch (error) {
    handleError(error, res, 'login');
  }
};
