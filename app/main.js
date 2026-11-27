// Routing and control wiring for Honest Friday. The board lives at #/ and
// can carry its filter state in the address (#/?cat=Audio&min=40), which
// keeps a filtered view shareable and screenshot-able. Each deal has its
// own page at #/deal/<id>. Nothing here talks to the network: the board is
// re-rendered from the local data whenever the controls change.

import { deals } from './data.js';
import { board, detailPage, missingPage } from './views.js';

const root = document.getElementById('app');
const DEFAULTS = { q: '', cat: 'All', store: 'All', min: 0, grade: 'all', sort: 'grade' };
let restoreSearchFocus = false;

function stateFromHash() {
  const hash = location.hash || '#/';
  const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
  const params = new URLSearchParams(query);
  const state = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    if (params.has(key)) state[key] = params.get(key);
  }
  state.min = Number(state.min) || 0;
  return state;
}

function render() {
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^?]+)/);
  if (dealMatch) {
    restoreSearchFocus = false;
    const deal = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    root.innerHTML = deal ? detailPage(deal) : missingPage();
    window.scrollTo(0, 0);
    return;
  }
  const state = stateFromHash();
  root.innerHTML = board(state);
  wireControls(state);
}

function wireControls(state) {
  const form = document.getElementById('controls');
  if (!form) return;
  form.addEventListener('change', () => writeState(form, state));
  form.addEventListener('submit', (event) => event.preventDefault());
  const search = form.querySelector('input[name="q"]');
  search.addEventListener('input', () => {
    clearTimeout(search._timer);
    search._timer = setTimeout(() => {
      restoreSearchFocus = true;
      writeState(form, state);
    }, 250);
  });
  if (restoreSearchFocus) {
    restoreSearchFocus = false;
    search.focus();
    const pos = search.value.length;
    search.setSelectionRange(pos, pos);
  }
}

function writeState(form, state) {
  const data = new FormData(form);
  const next = { ...state };
  for (const key of Object.keys(DEFAULTS)) next[key] = data.get(key) ?? DEFAULTS[key];
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULTS)) {
    if (String(next[key]) !== String(DEFAULTS[key])) params.set(key, next[key]);
  }
  const query = params.toString();
  const target = `#/${query ? `?${query}` : ''}`;
  if (location.hash === target) render();
  else location.hash = target;
}

window.addEventListener('hashchange', render);
render();
