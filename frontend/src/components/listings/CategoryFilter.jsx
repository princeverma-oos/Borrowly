import {
  Armchair,
  Car,
  LayoutGrid,
  Package,
  Refrigerator,
  Speaker,
} from 'lucide-react';
import { LISTING_CATEGORIES } from '../../utils/constants';

const CATEGORY_ICONS = {
  All: LayoutGrid,
  Electronics: Speaker,
  'Home Appliances': Refrigerator,
  'Parking & Spaces': Car,
  Furniture: Armchair,
  'Other Items': Package,
};

export default function CategoryFilter({ selectedCategory, onSelectCategory }) {
  const options = ['All', ...LISTING_CATEGORIES];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      {options.map((category) => {
        const Icon = CATEGORY_ICONS[category] || Package;
        const active = selectedCategory === category;

        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(category)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              active
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
            {category}
          </button>
        );
      })}
    </div>
  );
}

