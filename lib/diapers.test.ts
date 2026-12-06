import { describe, it, expect } from 'vitest';
import { diaperCost } from './diapers';
import { wipesPerChange } from '@/data/assumptions';

const base = { wipesPerChange, bulkBuy: true } as const;

describe('diaperCost()', () => {
  it('keeps low <= typical <= high for every plan and tier', () => {
    for (const plan of ['disposable', 'cloth', 'mix'] as const) {
      for (const brand of ['budget', 'mainstream', 'premium'] as const) {
        for (const bulkBuy of [true, false]) {
          const r = diaperCost({ ...base, plan, brand, bulkBuy });
          expect(r.low).toBeLessThanOrEqual(r.annual);
          expect(r.annual).toBeLessThanOrEqual(r.high);
          expect(r.low).toBeGreaterThan(0);
        }
      }
    }
  });

  it('prices premium disposables above budget disposables', () => {
    const budget = diaperCost({ ...base, plan: 'disposable', brand: 'budget' });
    const premium = diaperCost({ ...base, plan: 'disposable', brand: 'premium' });
    expect(premium.annual).toBeGreaterThan(budget.annual);
  });

  it('buying at the drugstore costs more than buying in bulk', () => {
    const bulk = diaperCost({ ...base, plan: 'disposable', brand: 'mainstream', bulkBuy: true });
    const retail = diaperCost({ ...base, plan: 'disposable', brand: 'mainstream', bulkBuy: false });
    expect(retail.annual).toBeGreaterThan(bulk.annual);
  });

  it('returns 12 months', () => {
    expect(diaperCost({ ...base, plan: 'cloth', brand: 'budget' }).monthly).toHaveLength(12);
  });
});
