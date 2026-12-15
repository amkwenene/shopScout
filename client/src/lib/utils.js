export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(value) {
  const number = Number(value) || 0;
  const [whole, decimals] = number.toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `R${grouped}.${decimals}`;
}

export function formatCompact(value) {
  const number = Number(value) || 0;
  if (number >= 1_000_000) return `${(number / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (number >= 10_000) return `${(number / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return new Intl.NumberFormat('en-ZA').format(number);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-ZA').format(Number(value) || 0);
}

export function formatDate(value, options = {}) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', ...options }).format(date);
}

export function formatDateTime(value) {
  return formatDate(value, { hour: '2-digit', minute: '2-digit' });
}

export function formatRating(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return 'New';
  return number.toFixed(1);
}

export function formatShortDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date);
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function queryString(params) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return;
    search.set(key, String(value));
  });
  return search.toString();
}
