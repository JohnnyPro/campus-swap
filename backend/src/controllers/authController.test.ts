import { describe, it, expect, vi, beforeEach } from 'vitest';
import { signup, login } from './authController.js';
import type { Request, Response } from 'express';

vi.mock('../config/database.js', () => import('../__mocks__/database.js'));
vi.mock('bcrypt', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
    compare: vi.fn(),
  },
}));
vi.mock('jsonwebtoken', () => ({
  default: {
    sign: vi.fn().mockReturnValue('mock_token'),
  },
}));

const { default: prisma } = await import('../__mocks__/database.js');
const { default: bcrypt } = await import('bcrypt') as any;

function mockRes() {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as Response;
}

function mockReq(body: any = {}): Request {
  return { body } as Request;
}

describe('authController', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
  });

  describe('signup', () => {
    it('creates a new user and returns token', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'user-1',
        email: 'test@campus.edu',
        name: 'Test User',
        dormRoom: 'Room 101',
        createdAt: new Date(),
      });

      const req = mockReq({
        email: 'test@campus.edu',
        password: 'password123',
        name: 'Test User',
        dormRoom: 'Room 101',
      });
      const res = mockRes();

      await signup(req, res);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@campus.edu' } });
      expect(prisma.user.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          token: 'mock_token',
          user: expect.objectContaining({ email: 'test@campus.edu' }),
        })
      );
    });

    it('rejects duplicate email', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'existing-user' });

      const req = mockReq({
        email: 'test@campus.edu',
        password: 'password123',
        name: 'Test User',
      });
      const res = mockRes();

      await signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'User already exists' });
    });

    it('rejects invalid email format', async () => {
      const req = mockReq({
        email: 'not-an-email',
        password: 'password123',
        name: 'Test User',
      });
      const res = mockRes();

      await signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('rejects short password', async () => {
      const req = mockReq({
        email: 'test@campus.edu',
        password: '12345',
        name: 'Test User',
      });
      const res = mockRes();

      await signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('rejects missing name', async () => {
      const req = mockReq({
        email: 'test@campus.edu',
        password: 'password123',
      });
      const res = mockRes();

      await signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('login', () => {
    it('returns token for valid credentials', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'test@campus.edu',
        password: 'hashed_password',
        name: 'Test User',
        dormRoom: 'Room 101',
      });
      bcrypt.compare.mockResolvedValue(true);

      const req = mockReq({
        email: 'test@campus.edu',
        password: 'password123',
      });
      const res = mockRes();

      await login(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          token: 'mock_token',
          user: expect.objectContaining({ email: 'test@campus.edu' }),
        })
      );
    });

    it('rejects non-existent user', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const req = mockReq({
        email: 'ghost@campus.edu',
        password: 'password123',
      });
      const res = mockRes();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
    });

    it('rejects wrong password', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'test@campus.edu',
        password: 'hashed_password',
        name: 'Test User',
      });
      bcrypt.compare.mockResolvedValue(false);

      const req = mockReq({
        email: 'test@campus.edu',
        password: 'wrong_password',
      });
      const res = mockRes();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
    });

    it('rejects invalid email format on login', async () => {
      const req = mockReq({
        email: 'bad-email',
        password: 'password123',
      });
      const res = mockRes();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });
});
