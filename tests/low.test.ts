import { describe, expect, it } from 'vitest';
import { at, length, PATTERNS, WORDS } from '../src/breath';
import { FEELINGS, HELP, PLACES, REST, SENSES, SMALL } from '../src/words';
describe('the breathing', () => {
  it('moves the sea without a jump, in on the in and out on the out', () => { for (const p of PATTERNS) { let was = at(p, 0).full; expect(was).toBe(0); for (let t = 0; t < length(p) * 3; t += 0.05) { const n = at(p, t); expect(Math.abs(n.full - was)).toBeLessThan(0.03); if (n.part === 'in' || n.part === 'top') expect(n.full).toBeGreaterThanOrEqual(was - 0.03); if (n.part === 'out') expect(n.full).toBeLessThanOrEqual(was + 0.001); was = n.full; expect(WORDS[n.part]).toBeTruthy(); } } });
  it('counts down from the right number', () => { const p = PATTERNS[0]; expect(at(p, 0).left).toBe(4); expect(at(p, 3.9).left).toBe(1); expect(at(p, 4.01).left).toBe(6); expect(at(p, 10.01).round).toBe(1); });
  it('never asks for more than ten breaths a minute, or a hold over four seconds', () => { for (const p of PATTERNS) { expect(length(p)).toBeGreaterThanOrEqual(10); for (const [k, n] of p.parts) if (k === 'hold' || k === 'rest') expect(n).toBeLessThanOrEqual(4); } });
});
describe('the words', () => {
  it('lead somewhere real', () => { for (const f of FEELINGS) { expect(f.places.length).toBe(3); for (const p of f.places) expect(PLACES[p]).toBeTruthy(); } expect(FEELINGS.find((f) => f.id === 'low')!.places).toContain('people'); });
  it('have no long dashes, and count down from five', () => { expect(JSON.stringify([FEELINGS, PLACES, SENSES, SMALL, REST, HELP])).not.toMatch(/[–—]/); expect(SENSES.map((s) => s.n)).toEqual([5, 4, 3, 2, 1]); });
  it('keep the helplines exactly as they were checked', () => expect(HELP.flatMap((h) => h.lines.map((l) => [l.go, l.href]))).toEqual([['Call 116 123', 'tel:116123'], ['Text SHOUT to 85258', 'sms:85258?&body=SHOUT'], ['Call 111', 'tel:111'], ['Call 0800 1111', 'tel:08001111'], ['Call 1323', 'tel:1323'], ['findahelpline.com', 'https://findahelpline.com']]));
});
