import { useMemo, useState } from 'react';
import { CalendarDays, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createBooking } from '../../services/bookingService';
import { getApiErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/constants';
import { getRentalDays, todayDateInput } from '../../utils/booking';
import Button from '../common/Button';
import Input from '../common/Input';

export default function BookingForm({ listing }) {
  const navigate = useNavigate();
  const today = todayDateInput();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const days = useMemo(() => getRentalDays(startDate, endDate), [startDate, endDate]);
  const estimatedTotal = days > 0 ? days * Number(listing.pricePerDay) : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (days < 1) {
      setError('Select an end date at least one day after the start date.');
      return;
    }
    if (!window.confirm(`Send a booking request for ${days} day${days === 1 ? '' : 's'}?`)) return;

    setSubmitting(true);
    try {
      await createBooking({ listingId: listing._id, startDate, endDate });
      navigate('/bookings/my', {
        state: { notice: 'Booking request sent. The owner will review it shortly.' },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to send your booking request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-4 pt-3 border-t border-slate-200" onSubmit={handleSubmit}>
      <div>
        <h2 className="font-semibold text-slate-900">Request this rental</h2>
        <p className="mt-1 text-xs text-slate-500">The end date is the return date and is not charged.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <Input
          label="Start date"
          id="booking-start-date"
          type="date"
          min={today}
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          required
        />
        <Input
          label="End / return date"
          id="booking-end-date"
          type="date"
          min={startDate || today}
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
          required
        />
      </div>
      {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-sm">
        <div className="flex justify-between text-slate-600"><span>{formatINR(listing.pricePerDay)} × {days || 0} day{days === 1 ? '' : 's'}</span><span>Estimated</span></div>
        <div className="flex justify-between font-bold text-slate-900"><span>Rental total</span><span>{formatINR(estimatedTotal)}</span></div>
      </div>
      <Button className="w-full" type="submit" disabled={submitting}>
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarDays className="w-4 h-4" />}
        {submitting ? 'Sending request...' : 'Request Booking'}
      </Button>
    </form>
  );
}
