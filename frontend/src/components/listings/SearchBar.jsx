import { Building2, Search, X } from 'lucide-react';
import Button from '../common/Button';

export default function SearchBar({
  search,
  society,
  onSearchChange,
  onSocietyChange,
  onSubmit,
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2"
    >
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search speakers, projectors, parking, sofas..."
          className="w-full pl-10 pr-8 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 rounded-xl focus:outline-none focus:bg-slate-50"
          aria-label="Search listings"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="hidden md:block w-px h-7 bg-slate-200" />

      <div className="relative md:w-64">
        <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={society}
          onChange={(e) => onSocietyChange(e.target.value)}
          placeholder="Filter by society..."
          className="w-full pl-10 pr-8 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 rounded-xl focus:outline-none focus:bg-slate-50"
          aria-label="Filter by society"
        />
        {society && (
          <button
            type="button"
            onClick={() => onSocietyChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            aria-label="Clear society filter"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <Button type="submit" size="md" className="md:px-6 shrink-0">
        Search
      </Button>
    </form>
  );
}

