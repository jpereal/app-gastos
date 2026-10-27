import { describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { sinCacheMiddleware } from '../src/common/sin-cache.middleware';

describe('sinCacheMiddleware (EM-025)', () => {
  it('fija la cabecera Cache-Control: private, no-store y llama a next()', () => {
    const req = {} as Request;
    const res = {
      setHeader: vi.fn(),
    } as unknown as Response;
    const next = vi.fn() as unknown as NextFunction;

    sinCacheMiddleware(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
    expect(next).toHaveBeenCalledTimes(1);
  });
});
