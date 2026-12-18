import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getListingById, updateListing } from '../services/listingService';
import { getApiErrorMessage } from '../services/api';
import ListingForm from '../components/listings/ListingForm';
import Button from '../components/common/Button';

export default function EditListingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await getListingById(id);
        if (mounted) {
          setListing(data.listing);
        }
      } catch (err) {
        if (mounted) {
          setLoadError(getApiErrorMessage(err, 'Failed to load listing.'));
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

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await updateListing(id, payload);
      navigate(`/listings/${id}`, { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Failed to update listing.'));
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-slate-600 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          Loading listing...
        </div>
      </div>
    );
  }

  if (loadError || !listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
          <p className="text-sm text-slate-700 mb-4">{loadError || 'Listing not found.'}</p>
          <Link to="/my-listings">
            <Button variant="outline">Back to My Listings</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?._id && String(listing.owner?._id) === String(user._id);
  if (!isOwner) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-slate-900">Access denied</h1>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            You can only edit listings that you created.
          </p>
          <Link to={`/listings/${id}`}>
            <Button variant="outline">View Listing</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <Link
        to={`/listings/${id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Listing
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Edit Listing</h1>
          <p className="text-sm text-slate-600 mt-1">
            Update pricing, availability, or item details.
          </p>
        </div>

        <ListingForm
          initialValues={listing}
          onSubmit={handleUpdate}
          submitting={submitting}
          submitLabel="Save Changes"
          serverError={serverError}
        />
      </div>
    </div>
  );
}

