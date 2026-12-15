export const STORE_DOMAINS = {
  makro: 'makro.co.za',
  leroy: 'leroymerlin.co.za',
};

export function isStoreUrl(url, store) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const domain = STORE_DOMAINS[store];
    return parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`);
  } catch {
    return false;
  }
}

export function isAllowedImageReference(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;

  // Local image managed by the app (seed artwork or uploaded file)
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/')) {
    return !trimmed.includes('..') && !trimmed.includes('\\') && trimmed.length <= 500;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}
