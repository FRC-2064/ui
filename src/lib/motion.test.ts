import { describe, expect, it } from 'vitest';
import {
  cubicBezier,
  dur,
  fastEffects,
  defaultEffects,
  slowEffects,
  fastSpatial,
  defaultSpatial,
  slowSpatial,
  listItem
} from './motion';

const sample = (easing: (x: number) => number) =>
  Array.from({ length: 101 }, (_, i) => easing(i / 100));

describe('cubicBezier', () => {
  it('pins both ends', () => {
    const ease = cubicBezier(0.42, 1.67, 0.21, 0.9);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
  });

  it('inverts x accurately enough to be indistinguishable from the CSS curve', () => {
    // linear() is its own inverse, so any error shows up directly.
    const linear = cubicBezier(1 / 3, 1 / 3, 2 / 3, 2 / 3);
    for (const x of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      expect(linear(x)).toBeCloseTo(x, 5);
    }
  });
});

describe('the two easing families', () => {
  it('lets the spatial curves overshoot, which is the whole point of them', () => {
    for (const easing of [fastSpatial, defaultSpatial, slowSpatial]) {
      expect(Math.max(...sample(easing))).toBeGreaterThan(1);
    }
  });

  it('never lets the effects curves overshoot', () => {
    // An opacity or colour that overshoots is a bug, not a bounce.
    for (const easing of [fastEffects, defaultEffects, slowEffects]) {
      expect(Math.max(...sample(easing))).toBeLessThanOrEqual(1);
    }
  });
});

describe('list presets', () => {
  it('reorders more slowly than it removes', () => {
    // Reordering is the change a user has to track with their eyes.
    expect(listItem.flip.duration).toBeGreaterThan(listItem.out.duration);
  });

  it('matches the CSS duration tokens', () => {
    expect(listItem.flip.duration).toBe(dur.defaultSpatial);
  });
});
