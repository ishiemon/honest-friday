// Page rendering for the finder: the deal board with its working controls,
// and one detail page per deal. Everything is built from the local deal
// data, escaped before it reaches the page, and every card carries the full
// set a shopper needs: product, store, both prices, the discount, the
// grade, the check time, the source and the store link.

import { deals } from './data.js';
import { escapeHtml, usd, percentOff, savings, checkedLabel } from './format.js';
import { verdictFor } from './verdict.js';

export const categories = [...new Set(deals.map((d) => d.category))].sort();
export const stores = [...new Set(deals.map((d) => d.store))].sort();

export function otherStores(deal) {
  return deals.filter((d) => d.id !== deal.id && d.group && d.group === deal.group);
}

function verdictBadge(deal) {
  const v = verdictFor(deal);
  return `<span class="badge ${v.className}">${escapeHtml(v.label)} · ${v.score}/100</span>`;
}

function dealCard(deal) {
  const off = percentOff(deal);
  const v = verdictFor(deal);
  const others = otherStores(deal);
  const compare = others.length
    ? `<p class="compare">Also at ${others.map((o) => `${escapeHtml(o.store)} ${usd(o.price)}`).join(' · ')}</p>`
    : '';
  return `<article class="card">
  <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span><span class="off">${off}% off</span></div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="price"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <span class="save">save ${usd(savings(deal))}</span></p>
  ${verdictBadge(deal)}
  <p class="evidence">${escapeHtml(v.evidence)}</p>
  ${compare}
  <p class="meta">Checked ${escapeHtml(checkedLabel(deal.checked))} · Source: ${escapeHtml(deal.source)}</p>
  <p class="actions"><a class="buy" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} →</a>
  <a class="detail" href="#/deal/${encodeURIComponent(deal.id)}">Details</a></p>
</article>`;
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((deal) => {
    if (q && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
    if (state.cat !== 'All' && deal.category !== state.cat) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (percentOff(deal) < Number(state.min)) return false;
    if (state.grade === 'genuine' && !['lowest', 'strong'].includes(deal.tier)) return false;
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

export function board(state) {
  const shown = applyFilters(state);
  const genuine = deals.filter((d) => ['lowest', 'strong'].includes(d.tier)).length;
  const cards = shown.length ? shown.map(dealCard).join('') : '<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>';
  return `<section class="hero">
  <h1>Black Friday deals that survive a price check</h1>
  <p class="stats">${deals.length} deals · ${stores.length} stores · ${genuine} graded a real deal or strong price · every price checked Fri Nov 27, 2026</p>
</section>
<form class="controls" id="controls">
  <label class="search">Search <input type="search" name="q" value="${escapeHtml(state.q)}" placeholder="headphones, LEGO, vacuum…"></label>
  <label>Category <select name="cat">${options(categories, state.cat, 'All categories')}</select></label>
  <label>Store <select name="store">${options(stores, state.store, 'All stores')}</select></label>
  <label>At least <select name="min">
    ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${Number(state.min) === n ? ' selected' : ''}>${n}% off</option>`).join('')}
  </select></label>
  <label>Show <select name="grade">
    <option value="all"${state.grade === 'all' ? ' selected' : ''}>All grades</option>
    <option value="genuine"${state.grade === 'genuine' ? ' selected' : ''}>Real deals only</option>
  </select></label>
  <label>Sort <select name="sort">
    <option value="grade"${state.sort === 'grade' ? ' selected' : ''}>Best grade first</option>
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest % off</option>
    <option value="savings"${state.sort === 'savings' ? ' selected' : ''}>Biggest $ saved</option>
    <option value="priceLow"${state.sort === 'priceLow' ? ' selected' : ''}>Price, low to high</option>
  </select></label>
</form>
<p class="count" role="status">${shown.length} of ${deals.length} deals shown</p>
<section class="grid">${cards}</section>`;
}

export function detailPage(deal) {
  const off = percentOff(deal);
  const v = verdictFor(deal);
  const others = otherStores(deal);
  const compareRows = [deal, ...others]
    .sort((a, b) => a.price - b.price)
    .map((d) => `<tr${d.id === deal.id ? ' class="here"' : ''}><td>${escapeHtml(d.store)}</td><td>${usd(d.price)}</td><td>${percentOff(d)}% off</td><td><a href="${escapeHtml(d.url)}" rel="noopener">Open at ${escapeHtml(d.store)} →</a></td></tr>`)
    .join('');
  const compare = others.length
    ? `<h2>Same product, other stores</h2><table class="compare-table"><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr>${compareRows}</table>`
    : '';
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span><span class="off">${off}% off</span></div>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="price big"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <span class="save">save ${usd(savings(deal))}</span></p>
  ${verdictBadge(deal)}
  <p class="evidence big-evidence">${escapeHtml(v.evidence)}</p>
  <dl class="facts">
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    <dt>Price math</dt><dd>${usd(deal.was)} − ${usd(deal.price)} = ${usd(savings(deal))} saved, which is ${off}% off</dd>
    <dt>Price checked</dt><dd>${escapeHtml(checkedLabel(deal.checked))}</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
    ${deal.note ? `<dt>Good to know</dt><dd>${escapeHtml(deal.note)}</dd>` : ''}
  </dl>
  <p class="actions"><a class="buy big-buy" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} →</a></p>
  ${compare}
</article>`;
}

export function missingPage() {
  return `<p class="back"><a href="#/">← All deals</a></p><h1>That deal is gone</h1><p>No deal lives at this address. <a href="#/">Browse everything that is still on the board</a>.</p>`;
}
