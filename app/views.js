// Page rendering for the finder: the deal board with its working controls,
// and one detail page per deal. Everything is built from the local deal
// data, escaped before it reaches the page, and every card carries the full
// set a shopper needs: product, store, both prices, the discount, the
// grade, the check time, the source and the store link.

import { deals } from './data.js';
import { escapeHtml, usd, percentOff, savings, checkedLabel } from './format.js';
import { verdictFor, isGenuine } from './verdict.js';

export const categories = [...new Set(deals.map((d) => d.category))].sort();
export const stores = [...new Set(deals.map((d) => d.store))].sort();

const TIER_SYMBOL = { lowest: '★', strong: '✓', fair: '•', routine: '•', inflated: '⚠' };
const GRADE_LABELS = {
  all: 'All grades',
  genuine: 'Real deals only',
  lowest: 'All-time lows only',
  strong: 'Strong prices only',
  inflated: 'Inflated “was” only',
};
const SORT_LABELS = {
  grade: 'Best grade first',
  discount: 'Biggest % off',
  savings: 'Biggest $ saved',
  priceLow: 'Price, low to high',
};
const TIER_SCALE = [
  ['lowest', '★ Real deal', 'Lowest price seen (86–98)'],
  ['strong', '✓ Strong price', 'Well below usual (68–84)'],
  ['fair', '• Fair discount', 'Solid, not record low (46–64)'],
  ['routine', '• Routine sale', 'Common promo price (28–42)'],
  ['inflated', '⚠ Inflated “was”', 'Check cash price only (10–24)'],
];

export function otherStores(deal) {
  return deals.filter((d) => d.id !== deal.id && d.group && d.group === deal.group);
}

function verdictBadge(deal) {
  const v = verdictFor(deal);
  const sym = TIER_SYMBOL[v.tier] || '•';
  return `<div class="verdict-bar ${v.className}"><span class="verdict-label">${sym} ${escapeHtml(v.label)}</span><span class="verdict-score">${v.score}/100</span></div>`;
}

function dealCard(deal) {
  const off = percentOff(deal);
  const v = verdictFor(deal);
  const others = otherStores(deal);
  const compare = others.length
    ? `<a class="compare" href="#/deal/${encodeURIComponent(deal.id)}">⇄ Same item at ${others.map((o) => `${escapeHtml(o.store)} (${usd(o.price)})`).join(' · ')} · Compare →</a>`
    : '';
  return `<article class="card tier-${v.tier}">
  <div class="card-top"><div class="card-meta-top"><span class="store">${escapeHtml(deal.store)}</span><span class="cat-tag">${escapeHtml(deal.category)}</span></div><span class="off">${off}% OFF</span></div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="price"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <span class="save">Save ${usd(savings(deal))}</span></p>
  ${verdictBadge(deal)}
  <p class="evidence">${escapeHtml(v.evidence)}</p>
  ${compare}
  <p class="meta">Checked ${escapeHtml(checkedLabel(deal.checked))} · ${escapeHtml(deal.source)}</p>
  <p class="actions"><a class="buy" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} →</a><a class="details-link" href="#/deal/${encodeURIComponent(deal.id)}">Details</a></p>
</article>`;
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((deal) => {
    if (q && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
    if (state.cat !== 'All' && deal.category !== state.cat) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (percentOff(deal) < Number(state.min)) return false;
    if (state.grade === 'genuine' && !isGenuine(deal)) return false;
    if (['lowest', 'strong', 'inflated'].includes(state.grade) && deal.tier !== state.grade) return false;
    return true;
  });
  const sorters = {
    grade: (a, b) => verdictFor(b).score - verdictFor(a).score,
    discount: (a, b) => percentOff(b) - percentOff(a),
    savings: (a, b) => savings(b) - savings(a),
    priceLow: (a, b) => a.price - b.price,
  };
  shown = shown.sort(sorters[state.sort] || sorters.grade);
  return shown;
}

function options(values, current, allLabel) {
  const all = `<option value="All"${current === 'All' ? ' selected' : ''}>${allLabel}</option>`;
  return all + values.map((v) => `<option${current === v ? ' selected' : ''}>${escapeHtml(v)}</option>`).join('');
}

function activeChips(state) {
  const chips = [];
  if (state.q.trim()) chips.push(`Search: “${state.q.trim()}”`);
  if (state.cat !== 'All') chips.push(`Category: ${state.cat}`);
  if (state.store !== 'All') chips.push(`Store: ${state.store}`);
  if (Number(state.min) > 0) chips.push(`${Number(state.min)}%+ off`);
  if (state.grade !== 'all') chips.push(GRADE_LABELS[state.grade] || state.grade);
  if (state.sort !== 'grade') chips.push(`Sort: ${SORT_LABELS[state.sort] || state.sort}`);
  return chips;
}

function tileState(grade, kind) {
  if (grade === 'all') return '';
  const match = kind === 'all' ? false
    : grade === 'genuine' ? (kind === 'lowest' || kind === 'strong')
    : grade === kind;
  return match ? ' is-selected' : ' is-dimmed';
}

export function board(state) {
  const shown = applyFilters(state);
  const counts = { lowest: 0, strong: 0, inflated: 0 };
  for (const d of deals) if (counts[d.tier] !== undefined) counts[d.tier]++;
  const genuine = counts.lowest + counts.strong;
  const chips = activeChips(state);
  const active = (cond) => (cond ? ' class="is-active"' : '');
  const cards = shown.length ? shown.map(dealCard).join('') : '<p class="empty">No deal matches those filters. Loosen the discount or <a href="#/">reset all filters</a>.</p>';
  const rightBar = chips.length
    ? `<div class="active-bar">${chips.map((c) => `<span class="active-chip">${escapeHtml(c)}</span>`).join('')}<a class="reset-link" href="#/">Reset</a></div>`
    : `<div class="quick-chips"><a class="quick-chip" href="#/?grade=genuine">Real deals only (${genuine})</a><a class="quick-chip" href="#/?min=50">50%+ off</a><a class="quick-chip" href="#/?cat=Audio">Audio</a><a class="quick-chip" href="#/?cat=TVs">TVs</a></div>`;

  return `<section class="hero">
  <div class="hero-copy">
    <h1>Black Friday deals that survive a price check</h1>
    <p class="hero-sub">Hand-checked Fri Nov 27, 2026 across ${stores.length} stores — weak sales and inflated “was” prices are flagged.</p>
  </div>
  <div class="hero-stats">
    <a class="stat-tile st-all${tileState(state.grade, 'all')}" href="#/"><strong>${deals.length}</strong><span>Verified deals</span></a>
    <a class="stat-tile st-lowest${tileState(state.grade, 'lowest')}" href="#/?grade=lowest"><strong>${counts.lowest}</strong><span>All-time lows</span></a>
    <a class="stat-tile st-strong${tileState(state.grade, 'strong')}" href="#/?grade=strong"><strong>${counts.strong}</strong><span>Strong prices</span></a>
    <a class="stat-tile st-inflated${tileState(state.grade, 'inflated')}" href="#/?grade=inflated"><strong>${counts.inflated}</strong><span>Inflated “was”</span></a>
  </div>
</section>
<form class="controls" id="controls">
  <label class="search">Search <input type="search" name="q"${active(state.q.trim())} value="${escapeHtml(state.q)}" placeholder="headphones, LEGO, vacuum…"></label>
  <label>Category <select name="cat"${active(state.cat !== 'All')}>${options(categories, state.cat, 'All categories')}</select></label>
  <label>Store <select name="store"${active(state.store !== 'All')}>${options(stores, state.store, 'All stores')}</select></label>
  <label>At least <select name="min"${active(Number(state.min) > 0)}>
    ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${Number(state.min) === n ? ' selected' : ''}>${n}% off</option>`).join('')}
  </select></label>
  <label>Show <select name="grade"${active(state.grade !== 'all')}>
    ${Object.entries(GRADE_LABELS).map(([k, lbl]) => `<option value="${k}"${state.grade === k ? ' selected' : ''}>${lbl}</option>`).join('')}
  </select></label>
  <label class="sort-field">Sort <select name="sort"${active(state.sort !== 'grade')}>
    ${Object.entries(SORT_LABELS).map(([k, lbl]) => `<option value="${k}"${state.sort === k ? ' selected' : ''}>${lbl}</option>`).join('')}
  </select></label>
</form>
<div class="status-bar${chips.length ? ' has-filters' : ''}">
  <p class="count" role="status"><strong>${shown.length}</strong> of ${deals.length} deals shown</p>
  ${rightBar}
</div>
<section class="grid">${cards}</section>`;
}

export function detailPage(deal) {
  const off = percentOff(deal);
  const v = verdictFor(deal);
  const others = otherStores(deal);
  const sym = TIER_SYMBOL[v.tier] || '•';
  const allStores = [deal, ...others].sort((a, b) => a.price - b.price);
  const minPrice = allStores[0].price;
  const tiedCount = allStores.filter((d) => d.price === minPrice).length;
  const compareRows = allStores
    .map((d) => {
      const diff = d.price - minPrice;
      const diffTag = diff === 0
        ? `<span class="best-tag">${tiedCount > 1 ? 'Tied lowest' : 'Best price'}</span>`
        : `<span class="diff-tag">+${usd(diff)}</span>`;
      return `<tr${d.id === deal.id ? ' class="here"' : ''}><td>${escapeHtml(d.store)}</td><td><strong>${usd(d.price)}</strong> ${diffTag}</td><td>${percentOff(d)}% off</td><td><a href="${escapeHtml(d.url)}" rel="noopener">Open →</a></td></tr>`;
    })
    .join('');
  const compareSide = others.length
    ? `<section class="side-card compare-card"><h2>Same product, other stores</h2><table class="compare-table"><tr><th>Store</th><th>Price</th><th>Off</th><th></th></tr>${compareRows}</table></section>`
    : '';
  const scaleList = TIER_SCALE
    .map(([t, label, desc]) => `<li class="scale-row${t === v.tier ? ` is-current ${v.className}` : ''}"><span>${label}</span><small>${desc}</small></li>`)
    .join('');

  return `<p class="back"><a href="#/">← All deals</a></p>
<div class="detail-layout">
  <article class="detail-card tier-${v.tier}">
    <div class="card-top"><div class="card-meta-top"><span class="store">${escapeHtml(deal.store)}</span><span class="cat-tag">${escapeHtml(deal.category)}</span></div><span class="off">${off}% OFF</span></div>
    <h1>${escapeHtml(deal.title)}</h1>
    <div class="price-panel">
      <p class="price big"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <span class="save">Save ${usd(savings(deal))}</span></p>
      <p class="math-line">${usd(deal.was)} usual − ${usd(deal.price)} sale = <strong>${usd(savings(deal))} saved (${off}% off)</strong></p>
    </div>
    <div class="verdict-box ${v.className}">
      <div class="verdict-head">
        <span class="verdict-label">${sym} ${escapeHtml(v.label)}</span>
        <span class="verdict-score">${v.score}/100</span>
      </div>
      <div class="score-track" aria-hidden="true"><span class="score-fill" style="width:${v.score}%"></span></div>
      <p class="evidence big-evidence">${escapeHtml(v.evidence)}</p>
    </div>
    <ul class="check-list">
      <li>✓ Checked ${escapeHtml(checkedLabel(deal.checked))}</li>
      <li>✓ Math verified: ${usd(savings(deal))} off (${off}%)</li>
      <li>${others.length ? `✓ Compared at ${allStores.length} stores` : '✓ Independent source cited'}</li>
    </ul>
    ${deal.note ? `<p class="deal-note"><strong>Good to know:</strong> ${escapeHtml(deal.note)}</p>` : ''}
    <p class="actions"><a class="buy big-buy" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} →</a><a class="details-link big-sec" href="#/?cat=${encodeURIComponent(deal.category)}">More ${escapeHtml(deal.category)} deals →</a></p>
  </article>
  <aside class="detail-side">
    ${compareSide}
    <section class="side-card facts-card">
      <h2>Price check dossier</h2>
      <dl class="facts">
        <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
        <dt>Price checked</dt><dd>${escapeHtml(checkedLabel(deal.checked))}</dd>
        <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
      </dl>
      <h3>Grade scale</h3>
      <ul class="grade-scale">${scaleList}</ul>
    </section>
  </aside>
</div>`;
}

export function missingPage() {
  return `<p class="back"><a href="#/">← All deals</a></p><div class="detail-card"><h1>That deal is gone</h1><p>No deal lives at this address. <a href="#/">Browse everything that is still on the board</a>.</p></div>`;
}
