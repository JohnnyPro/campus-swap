import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getAllItems, getMyItems, getItemById, createItem, updateItem, deleteItem } from './itemController.js';
import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';

vi.mock('../config/database.js', () => import('../__mocks__/database.js'));

const { default: prisma } = await import('../__mocks__/database.js');

function mockRes() {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res as Response;
}

function mockAuthReq(overrides: Partial<AuthRequest> = {}): AuthRequest {
  return {
    userId: 'user-1',
    body: {},
    params: {},
    query: {},
    ...overrides,
  } as unknown as AuthRequest;
}

describe('itemController', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllItems', () => {
    it('returns items excluding current user', async () => {
      const items = [
        { id: 'item-1', title: 'Book', userId: 'user-2', tags: [], user: { id: 'user-2', name: 'Bob' } },
      ];
      prisma.item.findMany.mockResolvedValue(items);

      const req = mockAuthReq({ query: {} });
      const res = mockRes();

      await getAllItems(req, res);

      expect(prisma.item.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ userId: { not: 'user-1' } }),
        })
      );
      expect(res.json).toHaveBeenCalledWith(items);
    });

    it('filters by category when provided', async () => {
      prisma.item.findMany.mockResolvedValue([]);

      const req = mockAuthReq({ query: { category: 'BOOKS' } });
      const res = mockRes();

      await getAllItems(req, res);

      expect(prisma.item.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ category: 'BOOKS' }),
        })
      );
    });

    it('filters by search term when provided', async () => {
      prisma.item.findMany.mockResolvedValue([]);

      const req = mockAuthReq({ query: { search: 'calculus' } });
      const res = mockRes();

      await getAllItems(req, res);

      const callArgs = prisma.item.findMany.mock.calls[0][0];
      expect(callArgs.where.OR).toBeDefined();
      expect(callArgs.where.OR).toHaveLength(2);
    });

    it('skips category filter when ALL', async () => {
      prisma.item.findMany.mockResolvedValue([]);

      const req = mockAuthReq({ query: { category: 'ALL' } });
      const res = mockRes();

      await getAllItems(req, res);

      const callArgs = prisma.item.findMany.mock.calls[0][0];
      expect(callArgs.where.category).toBeUndefined();
    });
  });

  describe('getMyItems', () => {
    it('returns only user items', async () => {
      const items = [{ id: 'item-1', title: 'My Book', userId: 'user-1', tags: [] }];
      prisma.item.findMany.mockResolvedValue(items);

      const req = mockAuthReq();
      const res = mockRes();

      await getMyItems(req, res);

      expect(prisma.item.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1' },
        })
      );
      expect(res.json).toHaveBeenCalledWith(items);
    });
  });

  describe('getItemById', () => {
    it('returns item when found', async () => {
      const item = { id: 'item-1', title: 'Book', tags: [], user: { id: 'user-1', name: 'Alice' } };
      prisma.item.findUnique.mockResolvedValue(item);

      const req = mockAuthReq({ params: { id: 'item-1' } });
      const res = mockRes();

      await getItemById(req, res);

      expect(res.json).toHaveBeenCalledWith(item);
    });

    it('returns 404 when item not found', async () => {
      prisma.item.findUnique.mockResolvedValue(null);

      const req = mockAuthReq({ params: { id: 'nonexistent' } });
      const res = mockRes();

      await getItemById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Item not found' });
    });
  });

  describe('createItem', () => {
    it('creates item with valid data', async () => {
      const created = {
        id: 'item-new',
        title: 'New Textbook for Sale',
        category: 'BOOKS',
        condition: 'New',
        userId: 'user-1',
        tags: [],
        user: { id: 'user-1', name: 'Alice' },
      };
      prisma.item.create.mockResolvedValue(created);

      const req = mockAuthReq({
        body: {
          title: 'New Textbook for Sale',
          category: 'BOOKS',
          condition: 'New',
        },
      });
      const res = mockRes();

      await createItem(req, res);

      expect(prisma.item.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(created);
    });

    it('creates item with tags', async () => {
      const created = {
        id: 'item-new',
        title: 'Vintage Record Player',
        category: 'ELECTRONICS',
        condition: 'Good',
        userId: 'user-1',
        tags: [{ id: 't1', name: 'vintage' }, { id: 't2', name: 'rare' }],
        user: { id: 'user-1', name: 'Alice' },
      };
      prisma.item.create.mockResolvedValue(created);

      const req = mockAuthReq({
        body: {
          title: 'Vintage Record Player',
          category: 'ELECTRONICS',
          condition: 'Good',
          tags: ['vintage', 'rare'],
        },
      });
      const res = mockRes();

      await createItem(req, res);

      const createCall = prisma.item.create.mock.calls[0][0];
      expect(createCall.data.tags.connectOrCreate).toHaveLength(2);
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('rejects title shorter than 5 chars', async () => {
      const req = mockAuthReq({
        body: {
          title: 'Hi',
          category: 'BOOKS',
          condition: 'New',
        },
      });
      const res = mockRes();

      await createItem(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('rejects invalid category', async () => {
      const req = mockAuthReq({
        body: {
          title: 'Valid Title Here',
          category: 'INVALID',
          condition: 'New',
        },
      });
      const res = mockRes();

      await createItem(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('rejects missing condition', async () => {
      const req = mockAuthReq({
        body: {
          title: 'Valid Title Here',
          category: 'BOOKS',
        },
      });
      const res = mockRes();

      await createItem(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('updateItem', () => {
    it('updates own item', async () => {
      prisma.item.findUnique.mockResolvedValue({ id: 'item-1', userId: 'user-1' });
      const updated = { id: 'item-1', title: 'Updated Title Here', userId: 'user-1', tags: [], user: { id: 'user-1', name: 'Alice' } };
      prisma.item.update.mockResolvedValue(updated);

      const req = mockAuthReq({
        params: { id: 'item-1' },
        body: { title: 'Updated Title Here' },
      });
      const res = mockRes();

      await updateItem(req, res);

      expect(prisma.item.update).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(updated);
    });

    it('returns 403 when updating someone else item', async () => {
      prisma.item.findUnique.mockResolvedValue({ id: 'item-1', userId: 'user-2' });

      const req = mockAuthReq({
        params: { id: 'item-1' },
        body: { title: 'Stolen Update Attempt' },
      });
      const res = mockRes();

      await updateItem(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Not authorized' });
    });

    it('returns 404 when item not found', async () => {
      prisma.item.findUnique.mockResolvedValue(null);

      const req = mockAuthReq({
        params: { id: 'nonexistent' },
        body: { title: 'Updated Title Here' },
      });
      const res = mockRes();

      await updateItem(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('updates tags on item', async () => {
      prisma.item.findUnique.mockResolvedValue({ id: 'item-1', userId: 'user-1' });
      prisma.item.update.mockResolvedValue({
        id: 'item-1', userId: 'user-1',
        tags: [{ id: 't1', name: 'rare' }],
        user: { id: 'user-1', name: 'Alice' },
      });

      const req = mockAuthReq({
        params: { id: 'item-1' },
        body: { tags: ['rare'] },
      });
      const res = mockRes();

      await updateItem(req, res);

      const updateCall = prisma.item.update.mock.calls[0][0];
      expect(updateCall.data.tags).toBeDefined();
      expect(updateCall.data.tags.set).toEqual([]);
      expect(updateCall.data.tags.connectOrCreate).toHaveLength(1);
    });
  });

  describe('deleteItem', () => {
    it('deletes own item', async () => {
      prisma.item.findUnique.mockResolvedValue({ id: 'item-1', userId: 'user-1' });
      prisma.item.delete.mockResolvedValue({});

      const req = mockAuthReq({ params: { id: 'item-1' } });
      const res = mockRes();

      await deleteItem(req, res);

      expect(prisma.item.delete).toHaveBeenCalledWith({ where: { id: 'item-1' } });
      expect(res.status).toHaveBeenCalledWith(204);
    });

    it('returns 403 when deleting someone else item', async () => {
      prisma.item.findUnique.mockResolvedValue({ id: 'item-1', userId: 'user-2' });

      const req = mockAuthReq({ params: { id: 'item-1' } });
      const res = mockRes();

      await deleteItem(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('returns 404 when item not found', async () => {
      prisma.item.findUnique.mockResolvedValue(null);

      const req = mockAuthReq({ params: { id: 'nonexistent' } });
      const res = mockRes();

      await deleteItem(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});
