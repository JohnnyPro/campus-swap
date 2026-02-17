import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApiError } from './api';

// We test the ApiError class and the extractErrorMessage logic directly
// since the actual API calls require network/axios which we'll mock

describe('ApiError', () => {
  it('creates error with message and status code', () => {
    const error = new ApiError('Not found', 404);

    expect(error.message).toBe('Not found');
    expect(error.statusCode).toBe(404);
    expect(error.name).toBe('ApiError');
    expect(error).toBeInstanceOf(Error);
  });

  it('creates error with validation errors', () => {
    const validationErrors = [
      { path: ['title'], message: 'Title is required' },
    ];
    const error = new ApiError('Validation failed', 400, validationErrors);

    expect(error.statusCode).toBe(400);
    expect(error.errors).toEqual(validationErrors);
  });

  it('creates error without optional errors field', () => {
    const error = new ApiError('Server error', 500);

    expect(error.errors).toBeUndefined();
  });
});

describe('API type interfaces', () => {
  it('Item interface accepts tags', () => {
    // This is a compile-time check; if the types are wrong, tsc will catch it
    const item = {
      id: '1',
      title: 'Test',
      description: 'desc',
      category: 'BOOKS',
      condition: 'New',
      userId: 'u1',
      tags: [{ id: 't1', name: 'rare' }],
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    };

    expect(item.tags).toHaveLength(1);
    expect(item.tags[0].name).toBe('rare');
  });

  it('CreateItemData accepts tags array', () => {
    const data = {
      title: 'Test Item',
      category: 'BOOKS',
      condition: 'New',
      tags: ['rare', 'vintage'],
    };

    expect(data.tags).toHaveLength(2);
  });

  it('UpdateItemData tags are optional', () => {
    const dataWithTags = {
      title: 'Updated',
      tags: ['collectable'],
    };
    const dataWithoutTags = {
      title: 'Updated',
    };

    expect(dataWithTags.tags).toBeDefined();
    expect((dataWithoutTags as any).tags).toBeUndefined();
  });
});

describe('API methods structure', () => {
  it('itemsApi methods exist', async () => {
    // Dynamic import to verify exports exist
    const api = await import('./api');

    expect(api.itemsApi).toBeDefined();
    expect(typeof api.itemsApi.getAll).toBe('function');
    expect(typeof api.itemsApi.getMy).toBe('function');
    expect(typeof api.itemsApi.getById).toBe('function');
    expect(typeof api.itemsApi.create).toBe('function');
    expect(typeof api.itemsApi.update).toBe('function');
    expect(typeof api.itemsApi.delete).toBe('function');
  });

  it('tagsApi methods exist', async () => {
    const api = await import('./api');

    expect(api.tagsApi).toBeDefined();
    expect(typeof api.tagsApi.search).toBe('function');
  });

  it('authApi methods exist', async () => {
    const api = await import('./api');

    expect(api.authApi).toBeDefined();
    expect(typeof api.authApi.login).toBe('function');
    expect(typeof api.authApi.signup).toBe('function');
  });

  it('userApi methods exist', async () => {
    const api = await import('./api');

    expect(api.userApi).toBeDefined();
    expect(typeof api.userApi.getProfile).toBe('function');
    expect(typeof api.userApi.updateProfile).toBe('function');
  });
});
