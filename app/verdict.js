// The honest part of the finder: every deal carries a grade that says
// whether the discount is real, and the evidence line that backs the grade.
// Grades come from the checker's notes (the tier recorded in data.js) plus
// the size of the discount itself, so a big percentage off an inflated
// "was" price can never grade itself up on its own.

import { percentOff } from './format.js';

const TIER_POINTS = { lowest: 40, strong: 28, fair: 14, routine: 4, inflated: 0 };
const TIER_LABEL = {
  lowest: 'Real deal — lowest price seen',
  strong: 'Strong price',
  fair: 'Fair discount',
  routine: 'Routine sale',
  inflated: 'Inflated “was” price',
};
const TIER_CLASS = { lowest: 'v-lowest', strong: 'v-strong', fair: 'v-fair', routine: 'v-routine', inflated: 'v-inflated' };

export function verdictFor(deal) {
  const off = percentOff(deal);
  const tier = TIER_POINTS[deal.tier] !== undefined ? deal.tier : 'fair';
  const score = Math.min(100, Math.round(TIER_POINTS[tier] + off * 0.6));
  return {
    tier,
    score,
    label: TIER_LABEL[tier],
    className: TIER_CLASS[tier],
    evidence: deal.evidence,
  };
}

export function isGenuine(deal) {
  return deal.tier === 'lowest' || deal.tier === 'strong';
}
