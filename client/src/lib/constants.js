const env = import.meta.env;

export const SITE = {
  name: env.VITE_SITE_NAME || 'ShopScout',
  url: (env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000')).replace(/\/+$/, ''),
  email: env.VITE_CONTACT_EMAIL || 'hello@shopscout.co.za',
  social: {
    facebook: env.VITE_SOCIAL_FACEBOOK || 'https://www.facebook.com',
    instagram: env.VITE_SOCIAL_INSTAGRAM || 'https://www.instagram.com',
    x: env.VITE_SOCIAL_X || 'https://x.com',
    linkedin: env.VITE_SOCIAL_LINKEDIN || 'https://www.linkedin.com',
  },
};

export const CATEGORY_ICON_OPTIONS = [
  { value: 'grid', label: 'Grid' },
  { value: 'tv', label: 'Television' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'wrench', label: 'Tools / wrench' },
  { value: 'hammer', label: 'Hammer' },
  { value: 'sofa', label: 'Sofa' },
  { value: 'armchair', label: 'Armchair' },
  { value: 'chef-hat', label: 'Chef hat' },
  { value: 'microwave', label: 'Microwave' },
  { value: 'cup-soda', label: 'Cup / kettle' },
  { value: 'sprout', label: 'Sprout / garden' },
  { value: 'trees', label: 'Trees' },
  { value: 'shirt', label: 'T-shirt / fashion' },
  { value: 'package', label: 'Package' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
];

export const STORE_OPTIONS = [
  { value: '', label: 'Any store' },
  { value: 'makro', label: 'Available on Makro' },
  { value: 'leroy', label: 'Available on Leroy Merlin' },
  { value: 'both', label: 'Available on both' },
];

export const PRODUCTS_PAGE_SIZE = 12;

export const STORE_LABELS = {
  MAKRO: 'Makro',
  LEROY_MERLIN: 'Leroy Merlin',
};

export const SOCIAL_LINKS = [
  { name: 'Facebook', href: SITE.social.facebook, icon: 'facebook' },
  { name: 'Instagram', href: SITE.social.instagram, icon: 'instagram' },
  { name: 'X', href: SITE.social.x, icon: 'x' },
  { name: 'LinkedIn', href: SITE.social.linkedin, icon: 'linkedin' },
];
