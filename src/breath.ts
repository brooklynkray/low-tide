// The breathing. Each pattern is a list of parts, and the sea comes in on the way in and goes out on the way out.
export type Part = 'in' | 'top' | 'hold' | 'out' | 'rest';
export interface Pattern { id: string; name: string; about: string; parts: [Part, number][] }
export const PATTERNS: Pattern[] = [
  { id: 'long', name: 'Long breath out', about: 'In for 4, out for 6. The easy one to start with.', parts: [['in', 4], ['out', 6]] },
  { id: 'sigh', name: 'The sigh', about: 'Breathe in, sip in a little more, then a long sigh out.', parts: [['in', 3], ['top', 1.5], ['out', 7]] },
  { id: 'box', name: 'The square', about: 'Four equal sides. Good when your mind keeps wandering.', parts: [['in', 4], ['hold', 4], ['out', 4], ['rest', 4]] },
  { id: 'slow', name: 'Bedtime', about: 'Slower still. For when you are already lying down.', parts: [['in', 4], ['rest', 1], ['out', 8], ['rest', 1]] },
];
export const WORDS: Record<Part, string> = { in: 'Breathe in', top: 'And a little more', hold: 'Hold it there', out: 'And out', rest: 'Rest' };
const ease = (x: number) => x * x * (3 - 2 * x);
export const length = (p: Pattern) => p.parts.reduce((n, x) => n + x[1], 0);
/** Where you are in the breath at a given second: the part, how long is left of it, and how far up the beach the sea is (0 to 1). */
export function at(p: Pattern, secs: number): { part: Part; index: number; left: number; full: number; round: number } {
  const len = length(p), round = Math.floor(secs / len); let t = secs - round * len, full = 0;
  for (let i = 0; i < p.parts.length; i++) {
    const [part, n] = p.parts[i], to = part === 'in' ? (p.parts[i + 1]?.[0] === 'top' ? 0.82 : 1) : part === 'top' ? 1 : part === 'out' ? 0 : full; if (t < n || i === p.parts.length - 1) return { part, index: i, left: Math.max(1, Math.ceil(n - t)), full: full + (to - full) * ease(Math.min(1, t / n)), round }; t -= n; full = to;
  }
  throw Error('a pattern with no parts');
}
