import { ArrowUpDown, RotateCcw } from 'lucide-react';

export default function PriceFilter({
  minPrice,
  maxPrice,
  sort,
  onMinPriceChange,
  onMaxPriceChange,
  onSortChange,
  onReset,
  hasActiveFilters,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <label
            htmlFor="filter-min-price"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
          >
            Min ₹/day
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => onMinPriceChange(e.target.value)}
            placeholder="0"
            className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>

        <div>
          <label
            htmlFor="filter-max-price"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
          >
            Max ₹/day
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(e.target.value)}
            placeholder="Any"
            className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="filter-sort"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
          >
            Sort by
          </label>
          <div className="relative">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="filter-sort"
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white pl-8 pr-8 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

