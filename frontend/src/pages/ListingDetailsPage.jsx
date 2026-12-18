import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarClock,
  Edit3,
  ImageOff,
  Loader2,
  MapPin,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import { deleteListing, getListingById } from '../services/listingService';
import { getApiErrorMessage } from '../services/api';
import { formatINR } from '../utils/constants';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import BookingForm from '../components/bookings/BookingForm';

export default function ListingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [listing, setListing] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getListingById(id);
        if (mounted) {
          setListing(data.listing);
          setActiveImageIdx(0);
        }
      } catch (err) {
        if (mounted) {
          setError(getApiErrorMessage(err, 'Unable to load listing details.'));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteListing(id);
      navigate('/my-listings', {
        replace: true,
        state: { notice: 'Listing deleted successfully.' },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete listing.'));
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-slate-600 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          Loading listing details...
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-slate-900">Listing unavailable</h1>
          <p className="text-sm text-slate-600 mt-1 mb-6">
            {error || 'This listing could not be found.'}
          </p>
          <Link to="/">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4" />
              Back to Marketplace
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = Boolean(
    isAuthenticated && user?._id && String(listing.owner?._id) === String(user._id)
  );
  const images = listing.images || [];
  const activeImage = images[activeImageIdx];
  const isAvailable = listing.status === 'available';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Images & Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="aspect-[16/10] bg-slate-100">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                  <ImageOff className="w-10 h-10" />
                  <span className="text-sm font-medium">No images provided</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="p-3 border-t border-slate-200 flex gap-2 overflow-x-auto">
                {images.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      idx === activeImageIdx
                        ? 'border-emerald-600'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${listing.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                {listing.category}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isAvailable
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {listing.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-600" />
                {listing.society}
              </span>
              {listing.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {listing.location}
                </span>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Description
              </h2>
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Pricing, Owner, Actions */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Daily Rental Rate
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {formatINR(listing.pricePerDay)}
                <span className="text-sm font-medium text-slate-500"> / day</span>
              </p>
            </div>

            {isOwner ? (
              <div className="space-y-3 pt-3 border-t border-slate-200">
                <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  You own this listing
                </p>
                <Link to={`/listings/${listing._id}/edit`} className="block">
                  <Button variant="secondary" className="w-full">
                    <Edit3 className="w-4 h-4" />
                    Edit Listing
                  </Button>
                </Link>

                {!confirmDelete ? (
                  <Button
                    variant="outline"
                    className="w-full text-rose-600 border-rose-200 hover:bg-rose-50"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Listing
                  </Button>
                ) : (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-2.5">
                    <p className="text-xs font-medium text-rose-800">
                      Permanently delete this listing?
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-rose-600 hover:bg-rose-700"
                        disabled={deleting}
                        onClick={handleDelete}
                      >
                        {deleting ? 'Deleting...' : 'Confirm'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        disabled={deleting}
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 pt-3 border-t border-slate-200">
                {isAuthenticated && isAvailable ? <BookingForm listing={listing} /> : !isAuthenticated ? (
                  <Link to="/login" className="block">
                    <Button className="w-full">Sign in to Rent</Button>
                  </Link>
                ) : <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-start gap-2.5"><CalendarClock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span>This listing is not currently accepting booking requests.</span></div>}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Listed By
            </h2>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-semibold flex items-center justify-center">
                {listing.owner?.name?.charAt(0)?.toUpperCase() || (
                  <User className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {listing.owner?.name || 'Resident'}
                </p>
                <p className="text-xs text-slate-500">
                  {listing.owner?.society || listing.society}
                </p>
              </div>
            </div>

            {listing.owner?.location && (
              <p className="text-xs text-slate-600 flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {listing.owner.location}
              </p>
            )}
            {listing.owner?.phone && (
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {listing.owner.phone}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

