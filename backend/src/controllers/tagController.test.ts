import { describe, it, expect, vi, beforeEach } from 'vitest';
import { searchTags } from './tagController.js';
import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';

vi.mock('../config/database.js', () => import('../__mocks__/database.js'));

const { default: prisma } = await import('../__mocks__/database.js');

function mockRes() {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as Response;
}

function mockAuthReq(query: Record<string, string> = {}): AuthRequest {
  return {
    userId: 'user-1',
    query,
  } as unknown as AuthRequest;
}

describe('tagController', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('searchTags', () => {
    it('returns all tags when no query', async () => {
      const tags = [
        { id: 't1', name: 'rare' },
        { id: 't2', name: 'vintage' },
      ];
      prisma.tag.findMany.mockResolvedValue(tags);

      const req = mockAuthReq();
      const res = mockRes();

      await searchTags(req, res);

      expect(prisma.tag.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
          orderBy: { name: 'asc' },
          take: 20,
        })
      );
      expect(res.json).toHaveBeenCalledWith(tags);
    });

    it('filters tags by query', async () => {
      prisma.tag.findMany.mockResolvedValue([{ id: 't1', name: 'rare' }]);

      const req = mockAuthReq({ q: 'rar' });
      const res = mockRes();

      await searchTags(req, res);

      expect(prisma.tag.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { name: { contains: 'rar', mode: 'insensitive' } },
        })
      );
    });

    it('ignores empty query string', async () => {
      prisma.tag.findMany.mockResolvedValue([]);

      const req = mockAuthReq({ q: '   ' });
      const res = mockRes();

      await searchTags(req, res);

      expect(prisma.tag.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: {} })
      );
    });

    it('limits results to 20', async () => {
      prisma.tag.findMany.mockResolvedValue([]);

      const req = mockAuthReq({ q: 'a' });
      const res = mockRes();

      await searchTags(req, res);

      expect(prisma.tag.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 20 })
      );
    });
  });
});
