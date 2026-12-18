import { PackageOpen } from 'lucide-react';
import ListingCard from './ListingCard';

function ListingSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="aspect-[16/10] bg-slate-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-100 rounded w-full" />
        <div className="h-3 bg-slate-100 rounded w-2/3" />
        <div className="pt-3 border-t border-slate-100 flex justify-between">
          <div className="h-3 bg-slate-200 rounded w-1/3" />
          <div className="h-4 bg-slate-200 rounded w-1/4" />
        </div>
      </div>
    </div>
  );
}

export default function ListingGrid({
  listings,
  loading,
  emptyTitle = 'No rentals found',
  emptyDescription = 'Try adjusting your search or filter criteria, or be the first to list an item in your society.',
  emptyAction = null,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <ListingSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (!listings || listings.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 sm:p-14 text-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
          <PackageOpen className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">{emptyTitle}</h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto mt-1.5">
          {emptyDescription}
        </p>
        {emptyAction && <div className="mt-5">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {listings.map((listing) => (
        <ListingCard key={listing._id} listing={listing} />
      ))}
    </div>
  );
}

