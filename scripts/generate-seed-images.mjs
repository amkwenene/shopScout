/**
 * Generates original, dependency-free seed artwork for the sample products.
 * The output is a set of 1200x900 SVG "product poster" illustrations that are
 * committed to client/public/images/seed and served as static assets.
 *
 * Usage: npm run images
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const iconDir = path.join(root, 'node_modules', 'lucide-static', 'icons');
const outDir = path.join(root, 'client', 'public', 'images', 'seed');

const products = [
  {
    slug: 'samsung-55-smart-tv',
    name: 'Samsung 55" Smart TV',
    lines: ['Samsung 55"', 'Smart TV'],
    category: 'Electronics',
    icon: 'tv',
    miniIcon: 'sparkles',
    chips: ['4K UHD Display', 'Smart Hub', 'Slim Design'],
    palettes: [
      ['#0B1F4B', '#1D4ED8', '#FBBF24'],
      ['#111827', '#334155', '#38BDF8'],
      ['#EFF6FF', '#DBEAFE', '#2563EB'],
    ],
  },
  {
    slug: 'samsung-sound-bar',
    name: 'Samsung Sound Bar',
    lines: ['Samsung', 'Sound Bar'],
    category: 'Electronics',
    icon: 'speaker',
    miniIcon: 'waves',
    chips: ['Cinematic Sound', 'Wireless Sub', 'Bluetooth'],
    palettes: [
      ['#2E1065', '#6D28D9', '#22D3EE'],
      ['#1E1B4B', '#4338CA', '#F472B6'],
      ['#F5F3FF', '#EDE9FE', '#6D28D9'],
    ],
  },
  {
    slug: 'lenovo-laptop',
    name: 'Lenovo Laptop',
    lines: ['Lenovo', 'Laptop'],
    category: 'Electronics',
    icon: 'laptop',
    miniIcon: 'zap',
    chips: ['Fast SSD Storage', 'Full HD Screen', 'Lightweight'],
    palettes: [
      ['#0F172A', '#0E7490', '#5EEAD4'],
      ['#172554', '#1D4ED8', '#93C5FD'],
      ['#F0FDFA', '#CCFBF1', '#0F766E'],
    ],
  },
  {
    slug: 'bosch-drill',
    name: 'Bosch Drill',
    lines: ['Bosch', 'Drill'],
    category: 'Tools',
    icon: 'drill',
    miniIcon: 'settings-2',
    chips: ['Cordless Power', '18V Battery', 'Carry Case'],
    palettes: [
      ['#064E3B', '#0F766E', '#FBBF24'],
      ['#0C4A6E', '#0369A1', '#A3E635'],
      ['#ECFDF5', '#D1FAE5', '#047857'],
    ],
  },
  {
    slug: 'hammer-set',
    name: 'Hammer Set',
    lines: ['Hammer', 'Set'],
    category: 'Tools',
    icon: 'hammer',
    miniIcon: 'wrench',
    chips: ['Forged Steel', 'Soft Grip', 'Multi-Purpose'],
    palettes: [
      ['#7C2D12', '#C2410C', '#FCD34D'],
      ['#1C1917', '#57534E', '#FB923C'],
      ['#FFF7ED', '#FFEDD5', '#C2410C'],
    ],
  },
  {
    slug: 'electric-grinder',
    name: 'Electric Grinder',
    lines: ['Electric', 'Grinder'],
    category: 'Tools',
    icon: 'wrench',
    miniIcon: 'zap',
    chips: ['High Torque', 'Safety Guard', 'Ergonomic Grip'],
    palettes: [
      ['#450A0A', '#B91C1C', '#FCD34D'],
      ['#18181B', '#3F3F46', '#F87171'],
      ['#FEF2F2', '#FEE2E2', '#B91C1C'],
    ],
  },
  {
    slug: 'office-desk',
    name: 'Office Desk',
    lines: ['Office', 'Desk'],
    category: 'Furniture',
    icon: 'table-2',
    miniIcon: 'lamp-desk',
    chips: ['Spacious Top', 'Sturdy Frame', 'Cable Friendly'],
    palettes: [
      ['#1E293B', '#475569', '#F59E0B'],
      ['#292524', '#78716C', '#FBBF24'],
      ['#F8FAFC', '#E2E8F0', '#334155'],
    ],
  },
  {
    slug: 'gaming-chair',
    name: 'Gaming Chair',
    lines: ['Gaming', 'Chair'],
    category: 'Furniture',
    icon: 'armchair',
    miniIcon: 'gamepad-2',
    chips: ['Lumbar Support', 'Reclining Back', 'Padded Armrests'],
    palettes: [
      ['#1E1B4B', '#7C3AED', '#F43F5E'],
      ['#0F172A', '#2563EB', '#22D3EE'],
      ['#FAF5FF', '#F3E8FF', '#7E22CE'],
    ],
  },
  {
    slug: 'bookshelf',
    name: 'Bookshelf',
    lines: ['Book', 'Shelf'],
    category: 'Furniture',
    icon: 'library-big',
    miniIcon: 'book-open',
    chips: ['Five Tiers', 'Space Saving', 'Easy Assembly'],
    palettes: [
      ['#422006', '#92400E', '#FDE68A'],
      ['#1F2937', '#4B5563', '#FCA5A5'],
      ['#FFFBEB', '#FEF3C7', '#B45309'],
    ],
  },
  {
    slug: 'air-fryer',
    name: 'Air Fryer',
    lines: ['Air', 'Fryer'],
    category: 'Kitchen',
    icon: 'chef-hat',
    miniIcon: 'flame',
    chips: ['Rapid Air Tech', 'Family Size', 'Easy Clean'],
    palettes: [
      ['#134E4A', '#0F766E', '#FDBA74'],
      ['#3B0764', '#7E22CE', '#FDE047'],
      ['#FFF7ED', '#FFEDD5', '#EA580C'],
    ],
  },
  {
    slug: 'microwave-oven',
    name: 'Microwave Oven',
    lines: ['Microwave', 'Oven'],
    category: 'Kitchen',
    icon: 'microwave',
    miniIcon: 'flame',
    chips: ['Auto Cook Menus', 'Timer Control', 'Compact Fit'],
    palettes: [
      ['#0F172A', '#1E40AF', '#F87171'],
      ['#164E63', '#0E7490', '#FDE68A'],
      ['#F0F9FF', '#E0F2FE', '#0369A1'],
    ],
  },
  {
    slug: 'kettle',
    name: 'Kettle',
    lines: ['Electric', 'Kettle'],
    category: 'Kitchen',
    icon: 'cup-soda',
    miniIcon: 'sparkles',
    chips: ['Fast Boil', 'Auto Shut-Off', 'Cool Touch'],
    palettes: [
      ['#701A75', '#A21CAF', '#FBCFE8'],
      ['#0C4A6E', '#0284C7', '#FDE047'],
      ['#FDF2F8', '#FCE7F3', '#BE185D'],
    ],
  },
  {
    slug: 'lawn-mower',
    name: 'Lawn Mower',
    lines: ['Lawn', 'Mower'],
    category: 'Garden',
    icon: 'tractor',
    miniIcon: 'sprout',
    chips: ['Adjustable Height', 'Grass Collector', 'Foldable Handle'],
    palettes: [
      ['#14532D', '#15803D', '#FDE047'],
      ['#052E16', '#166534', '#86EFAC'],
      ['#F0FDF4', '#DCFCE7', '#15803D'],
    ],
  },
  {
    slug: 'garden-hose',
    name: 'Garden Hose',
    lines: ['Garden', 'Hose'],
    category: 'Garden',
    icon: 'droplets',
    miniIcon: 'sun',
    chips: ['Kink Resistant', 'Spray Nozzle', 'Lightweight'],
    palettes: [
      ['#0C4A6E', '#0284C7', '#A3E635'],
      ['#064E3B', '#059669', '#7DD3FC'],
      ['#F0F9FF', '#E0F2FE', '#0284C7'],
    ],
  },
  {
    slug: 'outdoor-chair',
    name: 'Outdoor Chair',
    lines: ['Outdoor', 'Chair'],
    category: 'Garden',
    icon: 'sofa',
    miniIcon: 'tree-palm',
    chips: ['Weather Ready', 'Comfy Seating', 'Stackable'],
    palettes: [
      ['#134E4A', '#0D9488', '#FDE68A'],
      ['#78350F', '#B45309', '#FEF08A'],
      ['#F7FEE7', '#ECFCCB', '#4D7C0F'],
    ],
  },
];

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

async function readIcon(name) {
  const svg = await fs.readFile(path.join(iconDir, `${name}.svg`), 'utf8');
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '');
  return inner.trim();
}

function icon(inner, { x, y, size, color, strokeWidth = 1.35, opacity = 1 }) {
  const scale = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}">${inner}</g>`;
}

function pills(chips, { x, y, darkText = false, accent = '#ffffff' }) {
  return chips
    .map((chip, index) => {
      const width = Math.max(190, chip.length * 17 + 64);
      const px = x + index * 290;
      const textColor = darkText ? '#0F172A' : '#FFFFFF';
      const fill = darkText ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.13)';
      const stroke = darkText ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.22)';
      return `
        <g transform="translate(${px} ${y})">
          <rect width="${width}" height="58" rx="29" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <circle cx="30" cy="29" r="7" fill="${accent}"/>
          <text x="50" y="37" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="23" font-weight="600" fill="${textColor}">${escapeXml(chip)}</text>
        </g>`;
    })
    .join('');
}

async function buildSvg(product, variant, icons) {
  const { main, mini, sparkle } = icons;
  const [c1, c2, c3] = product.palettes[variant - 1];
  const light = variant === 3;
  const titleColor = light ? '#0F172A' : '#FFFFFF';
  const subColor = light ? '#475569' : 'rgba(255,255,255,0.72)';
  const ringColor = light ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.16)';
  const iconColor = variant === 1 ? c1 : variant === 2 ? '#FFFFFF' : c1;
  const panelX = variant === 2 ? 250 : 350;
  const panelY = 118;
  const panelSize = 500;
  const centerX = panelX + panelSize / 2;
  const centerY = panelY + panelSize / 2;
  const gid = `bg-${product.slug}-${variant}`;
  const grad = variant === 2 ? [c2, c1] : variant === 3 ? [c1, c2] : [c1, c2];

  const floatingCard = (fx, fy, label, value, valueColor) => `
    <g transform="translate(${fx} ${fy})">
      <rect width="236" height="104" rx="26" fill="#FFFFFF" opacity="0.97"/>
      <rect width="236" height="104" rx="26" fill="none" stroke="rgba(15,23,42,0.06)" stroke-width="2"/>
      <circle cx="48" cy="52" r="24" fill="${valueColor}" opacity="0.14"/>
      <circle cx="48" cy="52" r="9" fill="${valueColor}"/>
      <text x="86" y="46" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="19" font-weight="600" fill="#64748B">${escapeXml(label)}</text>
      <text x="86" y="77" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="26" font-weight="800" fill="#0F172A">${escapeXml(value)}</text>
    </g>`;

  const headerBrand = light ? '#0F172A' : '#FFFFFF';
  const panelFill = variant === 2 ? 'rgba(255,255,255,0.10)' : '#FFFFFF';
  const panelStroke = variant === 2 ? 'rgba(255,255,255,0.25)' : 'rgba(15,23,42,0.06)';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900" role="img" aria-label="${escapeXml(product.name)} illustration">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${grad[0]}"/>
      <stop offset="1" stop-color="${grad[1]}"/>
    </linearGradient>
    <radialGradient id="${gid}-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${c3}" stop-opacity="${light ? 0.65 : 0.55}"/>
      <stop offset="1" stop-color="${c3}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${gid}-dots" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="2" fill="${light ? '#0F172A' : '#FFFFFF'}" opacity="${light ? 0.08 : 0.10}"/>
    </pattern>
    <filter id="${gid}-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="26" stdDeviation="30" flood-color="${light ? '#0F172A' : '#000000'}" flood-opacity="${light ? 0.16 : 0.28}"/>
    </filter>
  </defs>

  <rect width="1200" height="900" fill="url(#${gid})"/>
  <rect width="1200" height="900" fill="url(#${gid}-dots)"/>
  <circle cx="${variant === 2 ? 930 : 230}" cy="170" r="390" fill="url(#${gid}-glow)"/>
  <circle cx="${variant === 2 ? 130 : 1040}" cy="760" r="310" fill="${c3}" opacity="${light ? 0.16 : 0.10}"/>

  <!-- brand row -->
  <g transform="translate(64 56)">
    <rect width="46" height="46" rx="14" fill="${variant === 2 ? '#FFFFFF' : c3}"/>
    <path d="M13 24.5 20 32l13-16" fill="none" stroke="${variant === 2 ? c1 : '#0F172A'}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="62" y="32" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="28" font-weight="800" fill="${headerBrand}" letter-spacing="-0.5">ShopScout</text>
  </g>
  <g transform="translate(900 58)">
    <rect width="236" height="46" rx="23" fill="${light ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.14)'}" stroke="${light ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.2)'}" stroke-width="2"/>
    <text x="118" y="31" text-anchor="middle" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="19" font-weight="700" fill="${headerBrand}" letter-spacing="2.2">${escapeXml(product.category.toUpperCase())}</text>
  </g>

  <!-- main product panel -->
  <g filter="url(#${gid}-shadow)">
    <rect x="${panelX}" y="${panelY}" width="${panelSize}" height="${panelSize}" rx="96" fill="${panelFill}" stroke="${panelStroke}" stroke-width="3"/>
  </g>
  <circle cx="${centerX}" cy="${centerY}" r="196" fill="none" stroke="${variant === 2 ? 'rgba(255,255,255,0.22)' : light ? c3 : c2}" stroke-opacity="${variant === 2 ? 1 : 0.18}" stroke-width="3" stroke-dasharray="4 16" stroke-linecap="round"/>
  <circle cx="${centerX}" cy="${centerY}" r="152" fill="${variant === 2 ? 'rgba(255,255,255,0.10)' : light ? c3 : c3}" opacity="${variant === 2 ? 1 : light ? 0.24 : 0.20}"/>
  ${icon(main, { x: centerX - 132, y: centerY - 132, size: 264, color: iconColor, strokeWidth: 1.35 })}

  <!-- decorative accents -->
  ${icon(sparkle, { x: panelX - 28, y: panelY + 66, size: 66, color: light ? c2 : '#FFFFFF', strokeWidth: 2, opacity: light ? 0.75 : 0.9 })}
  <g transform="translate(${panelX + panelSize - 48} ${panelY + panelSize - 62})">
    <circle r="45" fill="${c3}"/>
    ${icon(mini, { x: -23, y: -23, size: 46, color: '#0F172A', strokeWidth: 2 })}
  </g>

  <!-- floating cards / highlight strip -->
  ${
    variant === 1
      ? floatingCard(72, 250, 'Available at', 'Makro', '#D71920') + floatingCard(892, 520, 'Also at', 'Leroy Merlin', '#00843D')
      : variant === 2
        ? floatingCard(900, 236, 'Compare', '2 stores', c3) + floatingCard(64, 546, 'Best pick', product.category, c3)
        : floatingCard(64, 264, 'Category', product.category, c2) + floatingCard(900, 530, 'Price', 'ZAR', c2)
  }

  <!-- subtle footer mark (product titles are rendered by the UI, keeping images reusable) -->
  <g transform="translate(600 838)" opacity="${light ? 0.7 : 0.85}">
    <line x1="-150" y1="0" x2="-26" y2="0" stroke="${light ? '#0F172A' : '#FFFFFF'}" stroke-opacity="0.3" stroke-width="2"/>
    <circle cx="0" cy="0" r="5" fill="${c3}"/>
    <line x1="26" y1="0" x2="150" y2="0" stroke="${light ? '#0F172A' : '#FFFFFF'}" stroke-opacity="0.3" stroke-width="2"/>
  </g>
</svg>
`;
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  const iconCache = new Map();
  async function getIcon(name) {
    if (!iconCache.has(name)) iconCache.set(name, await readIcon(name));
    return iconCache.get(name);
  }

  let count = 0;
  for (const product of products) {
    const icons = {
      main: await getIcon(product.icon),
      mini: await getIcon(product.miniIcon),
      sparkle: await getIcon('sparkles'),
    };
    for (const variant of [1, 2, 3]) {
      const svg = await buildSvg(product, variant, icons);
      await fs.writeFile(path.join(outDir, `${product.slug}-${variant}.svg`), svg, 'utf8');
      count += 1;
    }
  }
  console.log(`Generated ${count} seed illustrations in ${path.relative(root, outDir)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
