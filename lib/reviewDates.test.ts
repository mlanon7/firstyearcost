import { describe, it, expect } from 'vitest';
import { formatReviewDate } from './reviewDates';

describe('formatReviewDate()', () => {
  it('formats an ISO date without time-zone drift', () => {
    expect(formatReviewDate('2026-05-08')).toBe('May 8, 2026');
    expect(formatReviewDate('2026-12-31')).toBe('December 31, 2026');
    expect(formatReviewDate('2026-01-01')).toBe('January 1, 2026');
  });

  it('returns the input unchanged when it is not a valid date', () => {
    expect(formatReviewDate('not-a-date')).toBe('not-a-date');
    expect(formatReviewDate('2026-13-01')).toBe('2026-13-01');
  });
});
