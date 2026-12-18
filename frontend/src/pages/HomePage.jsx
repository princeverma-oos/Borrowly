import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getListings } from '../services/listingService';
import { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import SearchBar from '../components/listings/SearchBar';
import CategoryFilter from '../components/listings/CategoryFilter';
import PriceFilter from '../components/listings/PriceFilter';
import ListingGrid from '../components/listings/ListingGrid';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [societyInput, setSocietyInput] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    society: '',
    category: 'All',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
    page: 1,
    limit: 9,
  });

  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getListings(filters);
      setListings(data.listings || []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to load listings right now.')
      );
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const applySearch = () => {
    setFilters((prev) => ({
      ...prev,
      search: searchInput.trim(),
      society: societyInput.trim(),
      page: 1,
    }));
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setSocietyInput('');
    setFilters({
      search: '',
      society: '',
      category: 'All',
      minPrice: '',
      maxPrice: '',
      sort: 'newest',
      page: 1,
      limit: 9,
    });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.society ||
      filters.category !== 'All' ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.sort !== 'newest'
  );

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold mb-4">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Neighbourhood Rental Marketplace
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
              Share More.{' '}
              <span className="text-emerald-600">Spend Less.</span>
            </h1>
            <p className="text-slate-600 text-base sm:text-lg mt-3 leading-relaxed">
              A community-powered marketplace where people can rent, borrow, and share everyday essentials within their neighbourhood.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-6">
              <Link to={isAuthenticated ? '/listings/new' : '/register'}>
                <Button size="lg">
                  <Plus className="w-4 h-4" />
                  {isAuthenticated ? 'List an Item' : 'Start Sharing Today'}
                </Button>
              </Link>
              <a href="#listings-marketplace">
                <Button variant="outline" size="lg">
                  Browse Rentals
                </Button>
              </a>
            </div>
          </motion.div>

          <div className="mt-8">
            <SearchBar
              search={searchInput}
              society={societyInput}
              onSearchChange={setSearchInput}
              onSocietyChange={setSocietyInput}
              onSubmit={applySearch}
            />
          </div>
        </div>
      </section>

      {/* Marketplace Section */}
      <section
        id="listings-marketplace"
        className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Available Rentals
            </h2>
            <p className="text-sm text-slate-600">
              {loading
                ? 'Loading items from nearby societies...'
                : `${pagination.total} ${
                    pagination.total === 1 ? 'listing' : 'listings'
                  } available`}
            </p>
          </div>
        </div>

        <CategoryFilter
          selectedCategory={filters.category}
          onSelectCategory={(category) =>
            setFilters((prev) => ({ ...prev, category, page: 1 }))
          }
        />

        <PriceFilter
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          sort={filters.sort}
          onMinPriceChange={(minPrice) =>
            setFilters((prev) => ({ ...prev, minPrice, page: 1 }))
          }
          onMaxPriceChange={(maxPrice) =>
            setFilters((prev) => ({ ...prev, maxPrice, page: 1 }))
          }
          onSortChange={(sort) =>
            setFilters((prev) => ({ ...prev, sort, page: 1 }))
          }
          onReset={resetAllFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <ListingGrid
          listings={listings}
          loading={loading}
          emptyAction={
            hasActiveFilters ? (
              <Button variant="outline" onClick={resetAllFilters}>
                Clear all filters
              </Button>
            ) : (
              <Link to={isAuthenticated ? '/listings/new' : '/register'}>
                <Button>
                  <Plus className="w-4 h-4" />
                  Create First Listing
                </Button>
              </Link>
            )
          }
        />

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <p className="text-xs sm:text-sm text-slate-600">
              Page <span className="font-semibold text-slate-900">{pagination.page}</span> of{' '}
              <span className="font-semibold text-slate-900">{pagination.totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasPrevPage}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
                }
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                }
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* How Borrowly Works */}
      <section className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-center mb-8">
            How Borrowly Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-900">1. Discover Nearby</h3>
              <p className="text-sm text-slate-600 mt-1.5">
                Search electronics, appliances, furniture, or spare parking within your residential society.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-900">2. Request Dates</h3>
              <p className="text-sm text-slate-600 mt-1.5">
                Pick your rental dates, review transparent daily pricing, and coordinate directly with neighbors.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-900">3. Save & Earn</h3>
              <p className="text-sm text-slate-600 mt-1.5">
                Renters save on occasional purchases while owners earn extra income from idle belongings.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-300 py-6 text-center text-xs sm:text-sm">
        <div className="max-w-6xl mx-auto px-4">
          Borrowly — Share More. Spend Less.
        </div>
      </footer>
    </div>
  );
}
