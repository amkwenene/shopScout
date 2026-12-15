import {
  Armchair,
  ChefHat,
  CupSoda,
  Hammer,
  Laptop,
  LayoutGrid,
  Microwave,
  Package,
  Shirt,
  Sofa,
  Sprout,
  Trees,
  Tv,
  Wrench,
} from 'lucide-react';

const ICONS = {
  grid: LayoutGrid,
  tv: Tv,
  laptop: Laptop,
  wrench: Wrench,
  hammer: Hammer,
  sofa: Sofa,
  armchair: Armchair,
  'chef-hat': ChefHat,
  microwave: Microwave,
  'cup-soda': CupSoda,
  sprout: Sprout,
  trees: Trees,
  shirt: Shirt,
  package: Package,
};

export default function CategoryIcon({ name, className = 'h-5 w-5' }) {
  const Icon = ICONS[name] || LayoutGrid;
  return <Icon className={className} aria-hidden="true" />;
}
