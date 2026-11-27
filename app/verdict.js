// The honest part of the finder: every deal carries a grade that says
// whether the discount is real, and the evidence line that backs the grade.
// Each grade occupies a non-overlapping score band so a big percentage off
// an inflated "was" price can never outscore a genuine deal on its own.

import { percentOff } from './format.js';

const TIER_BAND = {
  lowest: [86, 98],
  strong: [68, 84],
  fair: [46, 64],
  routine: [28, 42],
  inflated: [10, 24],
};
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
  const tier = TIER_BAND[deal.tier] ? deal.tier : 'fair';
  const [min, max] = TIER_BAND[tier];
  const score = tier === 'inflated'
    ? Math.max(min, Math.round(max - Math.min(1, off / 80) * (max - min)))
    : Math.round(min + (max - min) * Math.min(1, off / 60));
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
