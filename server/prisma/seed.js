/* eslint-disable no-console */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', icon: 'tv' },
  { name: 'Tools', slug: 'tools', icon: 'wrench' },
  { name: 'Furniture', slug: 'furniture', icon: 'sofa' },
  { name: 'Kitchen', slug: 'kitchen', icon: 'chef-hat' },
  { name: 'Garden', slug: 'garden', icon: 'sprout' },
  { name: 'Fashion & Accessories', slug: 'fashion-accessories', icon: 'shirt' },
];

const makroSearch = (term) => `https://www.makro.co.za/search?text=${encodeURIComponent(term)}`;
const seedImage = (slug, index) => `/images/seed/${slug}-${index}.svg`;

const PRODUCTS = [
  {
    slug: 'samsung-55-smart-tv',
    name: 'Samsung 55" Smart TV',
    categorySlug: 'electronics',
    price: 8999,
    rating: 4.7,
    featured: true,
    shortDescription:
      'Vivid 4K Crystal UHD display, built-in streaming apps and a slim bezel that lifts any living room.',
    description:
      'Bring the cinema home with the Samsung 55" Smart TV. A Crystal UHD 4K panel delivers sharp detail and rich, lifelike colour, while HDR10+ support keeps dark scenes deep and bright highlights crisp.\n\nTizen OS puts Netflix, YouTube, Disney+, Prime Video and more just one tap away. The compact solar-powered remote, built-in voice assistants and seamless phone-to-TV casting make everyday viewing effortless.\n\nWith a slim, modern profile and a near bezel-less finish, it looks just as good switched off. Ideal for family movie nights, sport and next-gen consoles.',
    specs: [
      { label: 'Screen size', value: '55 inches (139 cm)' },
      { label: 'Resolution', value: '4K UHD (3840 x 2160)' },
      { label: 'Display technology', value: 'Crystal LED' },
      { label: 'Smart platform', value: 'Tizen OS' },
      { label: 'Refresh rate', value: '60 Hz' },
      { label: 'Connectivity', value: '3 x HDMI, 2 x USB, Wi-Fi, Bluetooth' },
    ],
    makroUrl:
      'https://www.makro.co.za/samsung-139-cm-55-inch-mini-led-ultra-hd-4k-tizen-flat-panel-tv-smart-tv/p/itm7263693f47c30?pid=TVLHPHE8HMNSFEBY',
    leroyMerlinUrl: null,
    createdAtOffsetDays: 0.2,
  },
  {
    slug: 'samsung-sound-bar',
    name: 'Samsung Sound Bar',
    categorySlug: 'electronics',
    price: 2499,
    rating: 4.5,
    featured: false,
    shortDescription:
      'Room-filling cinematic sound with a wireless subwoofer and crystal-clear dialogue in a sleek bar.',
    description:
      'Upgrade your TV audio in minutes. The Samsung Sound Bar pairs rich, room-filling surround sound with a wireless subwoofer that adds real depth to action scenes, music and games.\n\nDialogue enhancement keeps conversations clear at any volume, while Bluetooth connectivity lets you stream playlists straight from your phone. The slim profile sits neatly under most TVs or on a console.\n\nOne remote controls both the bar and compatible Samsung TVs, so there is less clutter and more enjoyment.',
    specs: [
      { label: 'Channels', value: '2.1 Channel' },
      { label: 'Total output', value: '300 W' },
      { label: 'Subwoofer', value: 'Wireless active subwoofer' },
      { label: 'Connectivity', value: 'Bluetooth, Optical, HDMI ARC, USB' },
      { label: 'Audio features', value: 'Dolby Digital, Bass Boost, Game Mode' },
    ],
    makroUrl: makroSearch('samsung sound bar'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 1.1,
  },
  {
    slug: 'lenovo-laptop',
    name: 'Lenovo Laptop',
    categorySlug: 'electronics',
    price: 9499,
    rating: 4.6,
    featured: true,
    shortDescription:
      'A dependable everyday laptop with a full HD screen, fast SSD storage and all-day battery life.',
    description:
      'The Lenovo Laptop is built for work, study and everything in between. Its 15.6-inch Full HD anti-glare display is comfortable for long documents and spreadsheets, while the ergonomic keyboard makes typing a pleasure.\n\nFast solid-state storage keeps boot times short and apps responsive. A long-life battery, rapid charge support and a slim, lightweight chassis make it easy to take from the home office to campus.\n\nA built-in webcam with privacy shutter, dual microphones and comprehensive connectivity round off a reliable daily driver.',
    specs: [
      { label: 'Processor', value: 'Intel Core i5 (11th Gen)' },
      { label: 'Memory', value: '8 GB DDR4' },
      { label: 'Storage', value: '512 GB NVMe SSD' },
      { label: 'Display', value: '15.6-inch Full HD anti-glare' },
      { label: 'Operating system', value: 'Windows 11 Home' },
      { label: 'Ports', value: 'USB-C, 2 x USB-A, HDMI, SD card reader' },
    ],
    makroUrl: makroSearch('lenovo laptop'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 2.3,
  },
  {
    slug: 'bosch-drill',
    name: 'Bosch Drill',
    categorySlug: 'tools',
    price: 1499,
    rating: 4.8,
    featured: true,
    shortDescription:
      'Compact, powerful cordless drill for drilling, driving and DIY projects around the house.',
    description:
      'Get precise results in wood, metal and masonry with the Bosch Drill. A powerful motor and two-speed gearbox deliver the right balance of speed and torque for every task.\n\nThe keyless chuck makes bit changes quick, while the LED work light illuminates dark corners. A soft-grip handle keeps the tool comfortable and controlled during longer jobs.\n\nSupplied with a lithium-ion battery, charger and a sturdy carry case, it is ready for everything from flat-pack furniture to shelf mounting.',
    specs: [
      { label: 'Voltage', value: '18 V' },
      { label: 'Max torque', value: '45 Nm' },
      { label: 'Chuck', value: '13 mm keyless' },
      { label: 'No-load speed', value: '0 – 1,700 rpm' },
      { label: 'Battery', value: 'Lithium-ion, 2.0 Ah' },
      { label: 'In the box', value: 'Drill, battery, charger, carry case' },
    ],
    makroUrl: makroSearch('bosch drill'),
    leroyMerlinUrl: 'https://leroymerlin.co.za/bosch-pro-gsb600-13mm-600w-impact-drill-81493659',
    createdAtOffsetDays: 3.2,
  },
  {
    slug: 'hammer-set',
    name: 'Hammer Set',
    categorySlug: 'tools',
    price: 449,
    rating: 4.4,
    featured: false,
    shortDescription:
      'Forged steel hammers with shock-reducing grips for carpentry, DIY and light demolition.',
    description:
      'A versatile Hammer Set for the workshop, garage or toolbox. Each head is forged from hardened steel and securely fitted to a balanced handle for confident, accurate strikes.\n\nThe ergonomic soft-grip handles reduce vibration and improve comfort during longer jobs. The set covers everyday carpentry, pin removal, fitting and gentle persuasion.\n\nA great starter set for new homeowners and a useful addition for experienced DIYers.',
    specs: [
      { label: 'Set includes', value: 'Claw hammer, club hammer, pin hammer' },
      { label: 'Head material', value: 'Forged carbon steel' },
      { label: 'Handle', value: 'Fibreglass core with rubber grip' },
      { label: 'Best for', value: 'Carpentry, DIY, light demolition' },
    ],
    makroUrl: makroSearch('hammer set'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 4.4,
  },
  {
    slug: 'electric-grinder',
    name: 'Electric Grinder',
    categorySlug: 'tools',
    price: 899,
    rating: 4.6,
    featured: true,
    shortDescription:
      'High-torque angle grinder for cutting, grinding and polishing metal, tile and masonry.',
    description:
      'Tackle tough jobs with the Electric Grinder. Its high-torque motor spins a 115 mm disc at up to 11,000 rpm, making quick work of cutting steel, grinding welds, shaping metal and trimming tiles.\n\nA tool-free adjustable guard and auxiliary side handle keep every cut controlled and safe. The spindle lock simplifies disc changes, and the slim body fits comfortably in one hand.\n\nBuilt for DIYers and tradespeople who want dependable performance without paying for unnecessary extras.',
    specs: [
      { label: 'Power', value: '710 W' },
      { label: 'Disc diameter', value: '115 mm' },
      { label: 'No-load speed', value: '11,000 rpm' },
      { label: 'Spindle thread', value: 'M14' },
      { label: 'Extras', value: 'Side handle, disc guard, wrench' },
    ],
    makroUrl: makroSearch('angle grinder'),
    leroyMerlinUrl: 'https://leroymerlin.co.za/bosch-pro-gws700-115mm-710w-angle-grinder-81455891',
    createdAtOffsetDays: 5.1,
  },
  {
    slug: 'office-desk',
    name: 'Office Desk',
    categorySlug: 'furniture',
    price: 3299,
    rating: 4.5,
    featured: true,
    shortDescription:
      'Spacious, sturdy work desk with a cable-friendly design for productive home-office days.',
    description:
      'Create a workspace you enjoy sitting at. The Office Desk pairs a generous, scratch-resistant work surface with a powder-coated steel frame for rock-solid stability.\n\nA discreet cable channel keeps chargers and monitor leads tidy, while adjustable feet level the desk on uneven floors. The clean, contemporary finish works with almost any décor.\n\nEasy to assemble with the included tools and instructions, it comfortably fits a monitor, laptop, lamp and the essentials for a productive day.',
    specs: [
      { label: 'Dimensions', value: '140 x 60 x 75 cm (W x D x H)' },
      { label: 'Top material', value: 'Engineered wood with melamine finish' },
      { label: 'Frame', value: 'Powder-coated steel' },
      { label: 'Max load', value: '60 kg' },
      { label: 'Assembly', value: 'Flat-pack, tools included' },
    ],
    makroUrl: makroSearch('office desk'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 6.3,
  },
  {
    slug: 'gaming-chair',
    name: 'Gaming Chair',
    categorySlug: 'furniture',
    price: 3799,
    rating: 4.7,
    featured: true,
    shortDescription:
      'Ergonomic high-back gaming chair with lumbar support, padded armrests and a reclining backrest.',
    description:
      'Game longer and sit better. The Gaming Chair features a contoured high back, thick high-density foam and adjustable lumbar and neck cushions that support you through marathon sessions.\n\nThe backrest reclines up to 150 degrees for a quick break, while height adjustment and padded armrests let you dial in your ideal position. A five-star base with smooth-rolling castors moves easily around your setup.\n\nUpholstered in breathable, easy-clean material with racing-inspired stitching, it looks the part in any game room or home office.',
    specs: [
      { label: 'Backrest', value: 'Reclines up to 150°' },
      { label: 'Max user weight', value: '120 kg' },
      { label: 'Seat height', value: '45 – 53 cm adjustable' },
      { label: 'Armrests', value: 'Padded, height adjustable' },
      { label: 'Base', value: 'Nylon five-star base with castors' },
    ],
    makroUrl: makroSearch('gaming chair'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 7.2,
  },
  {
    slug: 'bookshelf',
    name: 'Bookshelf',
    categorySlug: 'furniture',
    price: 1899,
    rating: 4.3,
    featured: false,
    shortDescription:
      'Five-tier open bookshelf that keeps books, décor and everyday essentials neatly on display.',
    description:
      'Bring order to your living space with this five-tier Bookshelf. Its open design displays books, plants, framed photos and storage baskets without making a room feel closed in.\n\nEach shelf is engineered to resist bowing under weight, and the frame is finished with a durable, easy-wipe surface. Fixing hardware is included so you can secure it safely to the wall.\n\nWith a compact footprint and timeless wood-effect finish, it works beautifully in a study, bedroom or hallway.',
    specs: [
      { label: 'Dimensions', value: '80 x 30 x 180 cm (W x D x H)' },
      { label: 'Shelves', value: '5 tiers' },
      { label: 'Max load per shelf', value: '15 kg' },
      { label: 'Finish', value: 'Wood-effect engineered board' },
      { label: 'Assembly', value: 'Flat-pack, wall anchor included' },
    ],
    makroUrl: makroSearch('bookshelf'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 8.4,
  },
  {
    slug: 'air-fryer',
    name: 'Air Fryer',
    categorySlug: 'kitchen',
    price: 1799,
    rating: 4.8,
    featured: true,
    shortDescription:
      'Family-size rapid air fryer that delivers crispy favourites with little or no added oil.',
    description:
      'Crispy chips, juicy chicken and roasted vegetables with a fraction of the oil. The Air Fryer circulates hot air rapidly around your food for a golden finish and fast cooking times.\n\nA 5.5-litre basket feeds the whole family, while eight preset programs take the guesswork out of everyday meals. The digital touch panel and 60-minute timer make it simple to set and forget.\n\nThe non-stick basket and crisper plate are dishwasher safe, so cleaning up is quick. A healthier, faster way to get dinner on the table.',
    specs: [
      { label: 'Capacity', value: '5.5 litres' },
      { label: 'Power', value: '1,700 W' },
      { label: 'Temperature range', value: '80 – 200 °C' },
      { label: 'Programs', value: '8 presets' },
      { label: 'Cleaning', value: 'Dishwasher-safe non-stick basket' },
    ],
    makroUrl: makroSearch('air fryer'),
    leroyMerlinUrl: 'https://leroymerlin.co.za/boden-stark-5-0l-digital-air-fryer-green-3c8a7d9b',
    createdAtOffsetDays: 9.1,
  },
  {
    slug: 'microwave-oven',
    name: 'Microwave Oven',
    categorySlug: 'kitchen',
    price: 1399,
    rating: 4.4,
    featured: false,
    shortDescription:
      'Compact 23-litre microwave with auto-cook menus, defrost and a mirror-finish door.',
    description:
      'A everyday kitchen essential. This Microwave Oven offers 23 litres of usable space, making it ideal for reheating meals, defrosting, cooking vegetables and preparing quick snacks.\n\nAuto-cook menus take the guesswork out of popular dishes, while the weight and time defrost functions thaw frozen food evenly. A child safety lock adds peace of mind in busy homes.\n\nThe mirror-finish door and easy-clean interior keep it looking smart on the counter, and the compact footprint suits smaller kitchens, flats and offices.',
    specs: [
      { label: 'Capacity', value: '23 litres' },
      { label: 'Power', value: '800 W' },
      { label: 'Control type', value: 'Electronic with LED display' },
      { label: 'Functions', value: 'Microwave, defrost, auto-cook' },
      { label: 'Safety', value: 'Child lock' },
    ],
    makroUrl: makroSearch('microwave oven'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 10.2,
  },
  {
    slug: 'kettle',
    name: 'Kettle',
    categorySlug: 'kitchen',
    price: 549,
    rating: 4.5,
    featured: false,
    shortDescription:
      'Fast-boiling 1.7-litre cordless kettle with auto shut-off and boil-dry protection.',
    description:
      'A proper cup of tea starts here. This 1.7-litre Kettle boils quickly thanks to its 2,200 W concealed element and pours cleanly through its precision spout.\n\nA 360-degree cordless base makes serving easy, while the cool-touch handle and water-level window keep refilling safe and simple. Auto shut-off and boil-dry protection give you one less thing to worry about.\n\nThe removable limescale filter keeps every pour clean, and the brushed stainless-steel finish wipes down in seconds.',
    specs: [
      { label: 'Capacity', value: '1.7 litres' },
      { label: 'Power', value: '2,200 W' },
      { label: 'Body', value: 'Brushed stainless steel' },
      { label: 'Safety', value: 'Auto shut-off, boil-dry protection' },
      { label: 'Base', value: '360° cordless base' },
    ],
    makroUrl: makroSearch('electric kettle'),
    leroyMerlinUrl: 'https://leroymerlin.co.za/bosch-cordless-kettle-styline-2400w-twk8613p',
    createdAtOffsetDays: 11.2,
  },
  {
    slug: 'lawn-mower',
    name: 'Lawn Mower',
    categorySlug: 'garden',
    price: 5499,
    rating: 4.6,
    featured: true,
    shortDescription:
      'Electric lawn mower with adjustable cutting height and a large grass collector for a tidy lawn.',
    description:
      'Keep your lawn neat with less effort. This Lawn Mower combines a reliable electric motor with a 37 cm cutting deck and six height settings, so you can go from a close summer trim to a longer winter cut.\n\nThe 45-litre grass collector reduces emptying trips, while the foldable handle and compact wheels make storage easy. A mulching plug lets you return fine clippings to the lawn as natural fertiliser.\n\nQuiet enough for suburban gardens and simple to start at the push of a button, it is a smart choice for small to medium lawns.',
    specs: [
      { label: 'Power source', value: 'Electric, 1,600 W' },
      { label: 'Cutting width', value: '37 cm' },
      { label: 'Cutting heights', value: '6 positions (25 – 75 mm)' },
      { label: 'Grass collector', value: '45 litres' },
      { label: 'Features', value: 'Mulching plug, foldable handle' },
    ],
    makroUrl: makroSearch('lawn mower'),
    leroyMerlinUrl: 'https://leroymerlin.co.za/sterwins-electrical-lawn-mower-37cm-81489435',
    createdAtOffsetDays: 12.3,
  },
  {
    slug: 'garden-hose',
    name: 'Garden Hose',
    categorySlug: 'garden',
    price: 699,
    rating: 4.4,
    featured: false,
    shortDescription:
      'Kink-resistant 25 m garden hose with a multi-spray nozzle and quick-connect fittings.',
    description:
      'Watering the garden should not turn into a wrestling match. This 25 m Garden Hose is reinforced to resist kinks and twists, keeping water flowing freely from tap to nozzle.\n\nThe eight-pattern spray nozzle covers everything from a gentle mist for seedlings to a powerful jet for cleaning paving. Quick-connect fittings make attaching and releasing the hose fast and leak-resistant.\n\nUV-stabilised and lightweight, it coils neatly for storage and is built to handle the South African sun season after season.',
    specs: [
      { label: 'Length', value: '25 m' },
      { label: 'Diameter', value: '12.5 mm' },
      { label: 'Material', value: 'Reinforced UV-stabilised PVC' },
      { label: 'Nozzle', value: '8 spray patterns' },
      { label: 'Fittings', value: 'Quick-connect tap and hose connectors' },
    ],
    makroUrl: makroSearch('garden hose'),
    leroyMerlinUrl: 'https://leroymerlin.co.za/geolia-hose-geoclassic-12-5mm-25m-81493610',
    createdAtOffsetDays: 13.1,
  },
  {
    slug: 'outdoor-chair',
    name: 'Outdoor Chair',
    categorySlug: 'garden',
    price: 1999,
    rating: 4.5,
    featured: false,
    shortDescription:
      'Weather-resistant patio chair with a comfortable woven seat and sturdy powder-coated frame.',
    description:
      'Make the most of sunny days. This Outdoor Chair combines a supportive woven rope seat with a rust-resistant powder-coated aluminium frame built for patios, balconies and poolside lounging.\n\nThe breathable weave stays comfortable in the heat, and the UV- and weather-resistant materials are designed to handle the elements. A wide seat and gently curved back make it perfect for long lunches and evening chats.\n\nLow-maintenance and easy to move, it pairs beautifully with a small outdoor table or a reading corner in the garden.',
    specs: [
      { label: 'Frame', value: 'Powder-coated aluminium' },
      { label: 'Seat', value: 'Weather-resistant woven rope' },
      { label: 'Dimensions', value: '68 x 72 x 78 cm' },
      { label: 'Max load', value: '120 kg' },
      { label: 'Care', value: 'Wipe clean, store under cover in winter' },
    ],
    makroUrl: makroSearch('outdoor chair'),
    leroyMerlinUrl: null,
    createdAtOffsetDays: 14.2,
  },
];

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const email = (process.env.ADMIN_EMAIL || 'admin@shopscout.local').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existingByEmail = await prisma.user.findUnique({ where: { email } });
  const existingByUsername = await prisma.user.findUnique({ where: { username } });

  if (existingByEmail) {
    await prisma.user.update({
      where: { id: existingByEmail.id },
      data: {
        password: passwordHash,
        role: 'ADMIN',
        username: existingByUsername && existingByUsername.id !== existingByEmail.id ? existingByEmail.username : username,
      },
    });
  } else if (existingByUsername) {
    await prisma.user.update({
      where: { id: existingByUsername.id },
      data: { email, password: passwordHash, role: 'ADMIN' },
    });
  } else {
    await prisma.user.create({ data: { username, email, password: passwordHash, role: 'ADMIN' } });
  }

  return { email, username };
}

async function seedCategories() {
  const map = new Map();
  for (const category of CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, icon: category.icon },
      create: category,
    });
    map.set(category.slug, saved);
  }
  return map;
}

async function seedProducts(categoryMap) {
  // Never overwrite an existing catalogue. This keeps container restarts and
  // repeated seed runs safe: admin edits, deletions and custom products remain
  // exactly as they are once any product exists.
  const existingCount = await prisma.product.count();
  if (existingCount > 0) return { created: 0, skipped: existingCount };

  const now = Date.now();
  let created = 0;

  for (const item of PRODUCTS) {
    const category = categoryMap.get(item.categorySlug);
    const createdAt = new Date(now - item.createdAtOffsetDays * 24 * 60 * 60 * 1000);
    const data = {
      name: item.name,
      slug: item.slug,
      shortDescription: item.shortDescription,
      description: item.description,
      price: item.price,
      image: seedImage(item.slug, 1),
      categoryId: category.id,
      makroUrl: item.makroUrl || null,
      leroyMerlinUrl: item.leroyMerlinUrl || null,
      featured: item.featured,
      rating: item.rating,
      specs: item.specs,
      createdAt,
      images: {
        create: [2, 3].map((index, order) => ({ url: seedImage(item.slug, index), sortOrder: order })),
      },
    };

    await prisma.product.create({ data });
    created += 1;
  }
  return { created, skipped: 0 };
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Adds a realistic sample engagement history so the analytics reports are
 * meaningful on a fresh install. Only runs when both tracking tables are empty.
 */
async function seedSampleAnalytics() {
  const [viewCount, clickCount] = await Promise.all([prisma.productView.count(), prisma.productClick.count()]);
  if (viewCount > 0 || clickCount > 0) return { views: 0, clicks: 0 };

  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } });
  const rand = mulberry32(20261214);
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const views = [];
  const clicks = [];
  // Earlier products (TVs, laptops, drills, air fryers) attract more interest.
  const popularity = [18, 9, 15, 16, 5, 11, 13, 14, 7, 17, 8, 10, 12, 9, 6];

  products.forEach((product, index) => {
    const weight = popularity[index % popularity.length];
    for (let i = 0; i < weight; i += 1) {
      const viewedAt = new Date(now - rand() * 13.5 * day);
      views.push({ productId: product.id, viewedAt });

      if (rand() < 0.42) {
        const hasMakro = Boolean(product.makroUrl);
        const hasLeroy = Boolean(product.leroyMerlinUrl);
        let storeName = null;
        if (hasMakro && hasLeroy) storeName = rand() < 0.55 ? 'MAKRO' : 'LEROY_MERLIN';
        else if (hasMakro) storeName = 'MAKRO';
        else if (hasLeroy) storeName = 'LEROY_MERLIN';
        if (storeName) {
          clicks.push({
            productId: product.id,
            storeName,
            clickedAt: new Date(Math.min(now - 1000, viewedAt.getTime() + rand() * 25 * 60 * 1000)),
          });
        }
      }
    }
  });

  await prisma.productView.createMany({ data: views });
  await prisma.productClick.createMany({ data: clicks });
  return { views: views.length, clicks: clicks.length };
}

async function main() {
  const admin = await seedAdmin();
  const categories = await seedCategories();

  let productResult = { created: 0, skipped: 0 };
  let analytics = { views: 0, clicks: 0 };
  const seedSample = String(process.env.SEED_SAMPLE_DATA ?? 'true').toLowerCase() !== 'false';

  if (seedSample) {
    productResult = await seedProducts(categories);
    if (productResult.created > 0) analytics = await seedSampleAnalytics();
  }

  console.log('Seed completed');
  console.log(`  Admin:      ${admin.email} (username: ${admin.username})`);
  console.log(`  Categories: ${categories.size}`);
  console.log(`  Products:   ${productResult.created} created, ${productResult.skipped} skipped (existing catalogue preserved)`);
  console.log(`  Analytics:  ${analytics.views} sample views, ${analytics.clicks} sample clicks`);
  if (!seedSample) console.log('  Sample products were skipped (SEED_SAMPLE_DATA=false).');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
