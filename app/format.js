// Small formatting helpers shared by every view: money, percentages and
// the check timestamps that prove when a price was last read.

export function usd(amount) {
  const rounded = Math.round(amount * 100) / 100;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  return `$${Number(text).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2 })}`;
}

export function percentOff(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, Math.round((deal.was - deal.price) * 100) / 100);
}

export function checkedLabel(iso) {
  const date = new Date(iso);
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
  return `${day}, ${time} UTC`;
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}
