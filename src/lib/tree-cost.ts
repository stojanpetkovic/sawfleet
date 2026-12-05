/** Budget assumptions, not contractor quotes. See /methodology/. */
export const sizeBands = {
  small: { label: 'Under 25 ft', low: 300, high: 700 },
  medium: { label: '25–50 ft', low: 800, high: 2000 },
  large: { label: '51–75 ft', low: 1500, high: 3500 },
  xl: { label: 'Over 75 ft', low: 2500, high: 5000 },
} as const;
export interface CostInput {
  size: keyof typeof sizeBands;
  access: 'open' | 'limited' | 'tight';
  proximity: 'clear' | 'structure' | 'power';
  condition: 'standing' | 'dead' | 'fallen' | 'emergency';
  stump: boolean;
  count: number;
}
export function estimateTreeCost(input: CostInput) {
  if (!Object.hasOwn(sizeBands, input.size) || !['open','limited','tight'].includes(input.access) ||
      !['clear','structure','power'].includes(input.proximity) || !['standing','dead','fallen','emergency'].includes(input.condition) ||
      !Number.isInteger(input.count) || input.count < 1 || input.count > 10) throw new Error('Invalid project details');
  if (input.proximity === 'power' || input.condition === 'emergency') return { specialist: true, low: 0, high: 0, removalLow: 0, removalHigh: 0, stumpLow: 0, stumpHigh: 0 };
  const band = sizeBands[input.size];
  const access = { open: 1, limited: 1.2, tight: 1.45 }[input.access];
  const proximity = input.proximity === 'structure' ? 1.3 : 1;
  // Dead trees can require extra rigging. Fallen trees still depend on access.
  const condition = { standing: 1, dead: 1.2, fallen: 0.75 }[input.condition];
  const round = (n: number) => Math.round(n / 50) * 50;
  const removalLow = round(band.low * access * proximity * condition * input.count);
  const removalHigh = round(band.high * access * proximity * condition * input.count);
  const stumpLow = input.stump ? 100 * input.count : 0;
  const stumpHigh = input.stump ? 400 * input.count : 0;
  return { specialist: false, low: removalLow + stumpLow, high: removalHigh + stumpHigh, removalLow, removalHigh, stumpLow, stumpHigh };
}
