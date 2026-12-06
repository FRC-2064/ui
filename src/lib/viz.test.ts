import { describe, expect, it } from 'vitest';
import {
  EMPTY_METRIC,
  clampPercent,
  flowColor,
  isEmptyMetric,
  rangePosition,
  scalePoints,
  segmentShares
} from './viz';

describe('clampPercent', () => {
  it('passes through values inside [0, 100]', () => {
    expect(clampPercent(0)).toBe(0);
    expect(clampPercent(42.5)).toBe(42.5);
    expect(clampPercent(100)).toBe(100);
  });

  it('clamps underflow and >100% overflow', () => {
    expect(clampPercent(-12)).toBe(0);
    expect(clampPercent(-0)).toBe(0);
    expect(clampPercent(135)).toBe(100);
    expect(clampPercent(Infinity)).toBe(100);
    expect(clampPercent(-Infinity)).toBe(0);
  });

  it('returns 0 for NaN', () => {
    expect(clampPercent(NaN)).toBe(0);
  });
});

describe('rangePosition', () => {
  it('maps values linearly inside [min, max]', () => {
    expect(rangePosition(12, 0, 24)).toBe(50);
    expect(rangePosition(15, 10, 20)).toBe(50);
    expect(rangePosition(0, -50, 50)).toBe(50);
  });

  it('clamps values outside the range', () => {
    expect(rangePosition(-5, 0, 100)).toBe(0);
    expect(rangePosition(150, 0, 100)).toBe(100);
    expect(rangePosition(Infinity, 0, 100)).toBe(100);
    expect(rangePosition(-Infinity, 0, 100)).toBe(0);
  });

  it('returns 0 when max <= min or inputs are invalid', () => {
    expect(rangePosition(50, 0, 0)).toBe(0);
    expect(rangePosition(50, 10, 10)).toBe(0);
    expect(rangePosition(50, 20, 10)).toBe(0);
    expect(rangePosition(50, 0, -5)).toBe(0);
    expect(rangePosition(NaN, 0, 100)).toBe(0);
    expect(rangePosition(50, NaN, 100)).toBe(0);
    expect(rangePosition(50, 0, Infinity)).toBe(0);
  });
});

describe('segmentShares', () => {
  it('computes proportional shares summing to 100', () => {
    const shares = segmentShares([25, 50, 25]);
    expect(shares).toEqual([25, 50, 25]);

    const thirds = segmentShares([1, 1, 1]);
    expect(thirds.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
  });

  it('handles empty arrays and all-zero inputs', () => {
    expect(segmentShares([])).toEqual([]);
    expect(segmentShares([0, 0, 0])).toEqual([0, 0, 0]);
  });

  it('treats negatives, NaN, and Infinity defensively as 0', () => {
    expect(segmentShares([-10, 40, NaN, 60, Infinity, -Infinity])).toEqual([0, 40, 0, 60, 0, 0]);
    expect(segmentShares([-5, -15, NaN])).toEqual([0, 0, 0]);
  });
});

describe('scalePoints', () => {
  it('handles empty input without NaN', () => {
    const res = scalePoints([], { width: 100, height: 60, padX: 5, padY: 5 });
    expect(res.points).toEqual([]);
    expect(res.segments).toEqual([]);
    expect(res.yFor(10)).toBe(30);
  });

  it('scales a linear series into top-down SVG coordinates', () => {
    const res = scalePoints([0, 50, 100], { width: 100, height: 60, padX: 10, padY: 10 });
    expect(res.min).toBe(0);
    expect(res.max).toBe(100);
    expect(res.segments).toHaveLength(1);
    expect(res.points[0]).toEqual({ index: 0, value: 0, x: 10, y: 50 });
    expect(res.points[1]).toEqual({ index: 1, value: 50, x: 50, y: 30 });
    expect(res.points[2]).toEqual({ index: 2, value: 100, x: 90, y: 10 });
  });

  it('splits segments cleanly across null, undefined, and NaN gaps', () => {
    const res = scalePoints([10, 20, null, undefined, 30, NaN, 40], {
      width: 100,
      height: 60,
      padX: 4,
      padY: 6
    });
    expect(res.points).toHaveLength(7);
    expect(res.points[2].y).toBeNull();
    expect(res.points[3].y).toBeNull();
    expect(res.points[5].y).toBeNull();
    expect(res.segments).toHaveLength(3);
    expect(res.segments.map((s) => s.map((p) => p.value))).toEqual([[10, 20], [30], [40]]);
  });

  it('centers single-point and flat series vertically without divide-by-zero', () => {
    const single = scalePoints([72], { width: 100, height: 64, padX: 4, padY: 6 });
    expect(single.points[0]).toEqual({ index: 0, value: 72, x: 50, y: 32 });
    expect(single.segments).toHaveLength(1);

    const flat = scalePoints([55, 55, 55], { width: 100, height: 64, padX: 4, padY: 6 });
    expect(flat.points.every((p) => p.y === 32)).toBe(true);
  });

  it('handles all-null series gracefully', () => {
    const res = scalePoints([null, null, null], {
      width: 100,
      height: 60,
      include: [60, 80]
    });
    expect(res.segments).toEqual([]);
    expect(res.points.every((p) => p.y === null)).toBe(true);
    expect(res.min).toBe(60);
    expect(res.max).toBe(80);
    expect(res.yFor(70)).toBe(30);
  });

  it('includes reference band/target values in the vertical domain', () => {
    const res = scalePoints([62, 65, 64], {
      width: 100,
      height: 100,
      padX: 0,
      padY: 0,
      include: [50, 100]
    });
    expect(res.min).toBe(50);
    expect(res.max).toBe(100);
    expect(res.yFor(100)).toBe(0);
    expect(res.yFor(50)).toBe(100);
    expect(res.yFor(75)).toBe(50);
  });

  it('swaps inverted explicit min/max bounds safely', () => {
    const res = scalePoints([50], { width: 100, height: 100, min: 100, max: 0 });
    expect(res.min).toBe(0);
    expect(res.max).toBe(100);
    expect(res.yFor(50)).toBe(50);
  });
});

describe('helpers', () => {
  it('detects empty metrics while treating 0 as real data', () => {
    expect(EMPTY_METRIC).toBe('--');
    expect(isEmptyMetric(null)).toBe(true);
    expect(isEmptyMetric(undefined)).toBe(true);
    expect(isEmptyMetric('')).toBe(true);
    expect(isEmptyMetric('   ')).toBe(true);
    expect(isEmptyMetric(NaN)).toBe(true);
    expect(isEmptyMetric(Infinity)).toBe(true);
    expect(isEmptyMetric(-Infinity)).toBe(true);
    expect(isEmptyMetric(0)).toBe(false);
    expect(isEmptyMetric('0')).toBe(false);
    expect(isEmptyMetric('2h 16m')).toBe(false);
  });

  it('cycles flowColor across --color-flow-1 .. --color-flow-12', () => {
    expect(flowColor(0)).toBe('var(--color-flow-1)');
    expect(flowColor(11)).toBe('var(--color-flow-12)');
    expect(flowColor(12)).toBe('var(--color-flow-1)');
    expect(flowColor(-1)).toBe('var(--color-flow-2)');
    expect(flowColor(NaN)).toBe('var(--color-flow-1)');
  });
});
