export function slugify(value) {
  const slug = String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150);
  return slug || 'item';
}

/**
 * Generates a unique slug for a Prisma model. `delegate` is a Prisma model
 * delegate (prisma.product or prisma.category) with a findUnique method.
 */
export async function generateUniqueSlug(delegate, name, excludeId = null) {
  const base = slugify(name);
  let candidate = base;
  let suffix = 2;

  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const existing = await delegate.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || (excludeId && existing.id === excludeId)) break;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

export function deriveShortDescription(description, maxLength = 160) {
  const singleLine = String(description).replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLength) return singleLine;
  const cut = singleLine.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : maxLength - 1).trimEnd()}…`;
}
