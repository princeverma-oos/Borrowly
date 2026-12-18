import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { createListing } from '../services/listingService';
import { getApiErrorMessage } from '../services/api';
import ListingForm from '../components/listings/ListingForm';

export default function CreateListingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const data = await createListing(payload);
      navigate(`/listings/${data.listing._id}`, { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Failed to create listing.'));
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <Link
        to="/my-listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Listings
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            List an Item or Space
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Share unused items or parking spaces with neighbors in your society.
          </p>
        </div>

        <ListingForm
          initialValues={{
            society: user?.society || '',
            location: user?.location || '',
          }}
          onSubmit={handleCreate}
          submitting={submitting}
          submitLabel="Publish Listing"
          serverError={serverError}
        />
      </div>
    </div>
  );
}

