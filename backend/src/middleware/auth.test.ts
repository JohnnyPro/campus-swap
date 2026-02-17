import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authMiddleware, AuthRequest } from './auth.js';
import type { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

vi.mock('jsonwebtoken', () => ({
  default: {
    verify: vi.fn(),
  },
}));

function mockRes() {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as Response;
}

describe('authMiddleware', () => {
  const next: NextFunction = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
  });

  it('sets userId and calls next with valid token', async () => {
    (jwt.verify as any).mockReturnValue({ userId: 'user-1' });

    const req = {
      headers: { authorization: 'Bearer valid_token' },
    } as unknown as AuthRequest;
    const res = mockRes();

    await authMiddleware(req, res, next);

    expect(jwt.verify).toHaveBeenCalledWith('valid_token', 'test-secret');
    expect(req.userId).toBe('user-1');
    expect(next).toHaveBeenCalled();
  });

  it('returns 401 when no authorization header', async () => {
    const req = {
      headers: {},
    } as unknown as AuthRequest;
    const res = mockRes();

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'No token provided' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when token is invalid', async () => {
    (jwt.verify as any).mockImplementation(() => {
      throw new Error('invalid token');
    });

    const req = {
      headers: { authorization: 'Bearer bad_token' },
    } as unknown as AuthRequest;
    const res = mockRes();

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('strips Bearer prefix correctly', async () => {
    (jwt.verify as any).mockReturnValue({ userId: 'user-1' });

    const req = {
      headers: { authorization: 'Bearer my.jwt.token' },
    } as unknown as AuthRequest;
    const res = mockRes();

    await authMiddleware(req, res, next);

    expect(jwt.verify).toHaveBeenCalledWith('my.jwt.token', 'test-secret');
  });
});
