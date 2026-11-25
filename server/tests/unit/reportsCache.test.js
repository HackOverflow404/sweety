import { describe, expect, it, vi } from 'vitest';

import { createReportCache } from '../../src/modules/reports/reports.cache.js';

function createFakeRedis() {
  const store = new Map();
  return {
    store,
    get: vi.fn(async (key) => store.get(key) ?? null),
    set: vi.fn(async (key, value) => store.set(key, value)),
    incr: vi.fn(async (key) => {
      const next = Number(store.get(key) ?? 0) + 1;
      store.set(key, String(next));
      return next;
    }),
  };
}

const logger = { warn: vi.fn() };

describe('createReportCache', () => {
  it('computes once and then serves from the cache', async () => {
    const cache = createReportCache({ redis: createFakeRedis(), ttlSeconds: 60, logger });
    const compute = vi.fn(async () => ({ count: 3 }));

    expect(await cache.getOrCompute(1, '2026-10-15', compute)).toEqual({ count: 3 });
    expect(await cache.getOrCompute(1, '2026-10-15', compute)).toEqual({ count: 3 });
    expect(compute).toHaveBeenCalledTimes(1);
  });

  it('recomputes after invalidate, without touching other patients', async () => {
    const cache = createReportCache({ redis: createFakeRedis(), ttlSeconds: 60, logger });
    const compute = vi.fn(async () => ({ count: 1 }));

    await cache.getOrCompute(1, '2026-10-15', compute);
    await cache.getOrCompute(2, '2026-10-15', compute);
    await cache.invalidate(1);
    await cache.getOrCompute(1, '2026-10-15', compute);
    await cache.getOrCompute(2, '2026-10-15', compute);

    expect(compute).toHaveBeenCalledTimes(3);
  });

  it('stores the result under the version read before computing', async () => {
    const redis = createFakeRedis();
    const cache = createReportCache({ redis, ttlSeconds: 60, logger });

    // A reading changes while the report is being computed.
    await cache.getOrCompute(1, '2026-10-15', async () => {
      await cache.invalidate(1);
      return { count: 'stale' };
    });

    const fresh = vi.fn(async () => ({ count: 'fresh' }));
    expect(await cache.getOrCompute(1, '2026-10-15', fresh)).toEqual({ count: 'fresh' });
    expect(fresh).toHaveBeenCalledTimes(1);
  });

  it('falls back to computing when Redis is down', async () => {
    const broken = {
      get: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')),
      set: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')),
      incr: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')),
    };
    const cache = createReportCache({ redis: broken, ttlSeconds: 60, logger });

    await expect(cache.getOrCompute(1, '2026-10-15', async () => 'ok')).resolves.toBe('ok');
    await expect(cache.invalidate(1)).resolves.toBeUndefined();
  });

  it('is a pass-through when caching is disabled', async () => {
    const cache = createReportCache({ redis: null, ttlSeconds: 60, logger });
    const compute = vi.fn(async () => 'value');

    await cache.getOrCompute(1, '2026-10-15', compute);
    await cache.getOrCompute(1, '2026-10-15', compute);
    expect(compute).toHaveBeenCalledTimes(2);
  });
});
