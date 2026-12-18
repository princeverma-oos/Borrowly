import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  ImageOff,
  Loader2,
  PackageOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import { deleteListing, getMyListings } from '../services/listingService';
import { getApiErrorMessage } from '../services/api';
import { formatINR } from '../utils/constants';
import Button from '../components/common/Button';

export default function MyListingsPage() {
  const location = useLocation();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [deletingId, setDeletingId] = useState(null);

  const loadMyListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyListings();
      setListings(data.listings || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your listings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyListings();
  }, [loadMyListings]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    setError('');
    setNotice('');
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((item) => item._id !== id));
      setNotice(`"${title}" was deleted.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete listing.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Listings</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage items and spaces you have listed for rent.
          </p>
        </div>
        <Link to="/listings/new">
          <Button>
            <Plus className="w-4 h-4" />
            New Listing
          </Button>
        </Link>
      </div>

      {notice && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center">
          <div className="flex items-center gap-2.5 text-slate-600 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
            Loading your listings...
          </div>
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <PackageOpen className="w-9 h-9 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900">No listings yet</h2>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            Share an appliance, speaker, or parking space to start earning from your society community.
          </p>
          <Link to="/listings/new">
            <Button>
              <Plus className="w-4 h-4" />
              Create Your First Listing
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-24 h-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageOff className="w-5 h-5 text-slate-400" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/listings/${item._id}`}
                      className="font-semibold text-slate-900 hover:text-emerald-700 truncate"
                    >
                      {item.title}
                    </Link>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        item.status === 'available'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {item.category} · {item.society}
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {formatINR(item.pricePerDay)}
                    <span className="text-xs font-normal text-slate-500">/day</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link to={`/listings/${item._id}`}>
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="w-4 h-4" />
                    View
                  </Button>
                </Link>
                <Link to={`/listings/${item._id}/edit`}>
                  <Button variant="outline" size="sm">
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-rose-600 border-rose-200 hover:bg-rose-50"
                  disabled={deletingId === item._id}
                  onClick={() => handleDelete(item._id, item.title)}
                >
                  <Trash2 className="w-4 h-4" />
                  {deletingId === item._id ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

