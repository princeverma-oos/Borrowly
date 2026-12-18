import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, CalendarDays, CheckCircle2, ExternalLink, Loader2 } from 'lucide-react';
import { cancelBooking, getMyBookings } from '../services/bookingService';
import { getApiErrorMessage } from '../services/api';
import { formatINR } from '../utils/constants';
import { formatBookingDate } from '../utils/booking';
import BookingStatusBadge from '../components/bookings/BookingStatusBadge';
import Button from '../components/common/Button';

export default function MyBookingsPage() {
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [updatingId, setUpdatingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try { const data = await getMyBookings(); setBookings(data.bookings || []); }
    catch (err) { setError(getApiErrorMessage(err, 'Unable to load your bookings.')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel your request for "${booking.listing?.title || 'this listing'}"?`)) return;
    setUpdatingId(booking._id); setError(''); setNotice('');
    try {
      const data = await cancelBooking(booking._id);
      setBookings((items) => items.map((item) => item._id === booking._id ? data.booking : item));
      setNotice('Booking request cancelled.');
    } catch (err) { setError(getApiErrorMessage(err, 'Unable to cancel this booking.')); }
    finally { setUpdatingId(null); }
  };

  return <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
    <div><h1 className="text-2xl font-bold text-slate-900">My Bookings</h1><p className="text-sm text-slate-600 mt-1">Track rental requests you have sent to other residents.</p></div>
    {notice && <div className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><CheckCircle2 className="w-4 h-4 shrink-0" />{notice}</div>}
    {error && <div className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
    {loading ? <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-emerald-600" /></div> : bookings.length === 0 ? <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"><CalendarDays className="w-9 h-9 text-slate-400 mx-auto mb-3" /><h2 className="font-semibold text-slate-900">No booking requests yet</h2><p className="text-sm text-slate-600 mt-1">Browse the marketplace to find something to rent.</p><Link to="/"><Button className="mt-5">Explore listings</Button></Link></div> : <div className="space-y-4">{bookings.map((booking) => <article key={booking._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5"><div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-slate-900">{booking.listing?.title || 'Listing no longer available'}</h2><BookingStatusBadge status={booking.status} /></div><p className="mt-2 text-sm text-slate-600">{formatBookingDate(booking.startDate)} – {formatBookingDate(booking.endDate)}</p><p className="mt-1 text-sm font-bold text-slate-900">{formatINR(booking.totalPrice)} total</p>{booking.listing?.owner?.name && <p className="mt-1 text-xs text-slate-500">Owner: {booking.listing.owner.name}</p>}</div><div className="flex flex-wrap gap-2 shrink-0"><Link to={`/bookings/${booking._id}`}><Button variant="outline" size="sm"><ExternalLink className="w-4 h-4" />Details</Button></Link>{booking.status === 'pending' && <Button variant="outline" size="sm" className="text-rose-600 border-rose-200" disabled={updatingId === booking._id} onClick={() => handleCancel(booking)}>{updatingId === booking._id ? 'Cancelling...' : 'Cancel request'}</Button>}</div></div></article>)}</div>}
  </div>;
}
