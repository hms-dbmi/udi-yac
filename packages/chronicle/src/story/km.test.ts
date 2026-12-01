import { describe, expect, it } from 'vitest';
import { atRiskAt, kaplanMeier, survivalAt, type KmSubject } from './km';

// Six subjects with a tied time (two deaths and a censoring at t = 2).
// Textbook KM: S(1) = 5/6, S(2) = 5/6 * (1 - 2/5) = 1/2, S(4) = 0.
const subjects: KmSubject[] = [
  { id: 'f', t: 4, event: true },
  { id: 'd', t: 2, event: false },
  { id: 'c', t: 2, event: true },
  { id: 'a', t: 1, event: true },
  { id: 'e', t: 3, event: false },
  { id: 'b', t: 2, event: true },
];

describe('kaplanMeier', () => {
  const curve = kaplanMeier(subjects);

  it('counts subjects and events', () => {
    expect(curve.n).toBe(6);
    expect(curve.events).toBe(4);
    expect(curve.maxT).toBe(4);
  });

  it('orders events before censorings at a tied time', () => {
    expect(curve.steps.map((s) => s.id)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
  });

  it('matches the tied-time product limit', () => {
    expect(survivalAt(curve, 0.5)).toBe(1);
    expect(survivalAt(curve, 1.5)).toBeCloseTo(5 / 6);
    expect(survivalAt(curve, 2)).toBeCloseTo(0.5);
    expect(survivalAt(curve, 3.9)).toBeCloseTo(0.5);
    expect(survivalAt(curve, 4)).toBe(0);
  });

  it('reads the risk set left-continuously', () => {
    expect(atRiskAt(curve, 2)).toBe(5);
    expect(atRiskAt(curve, 2.5)).toBe(2);
  });
});
