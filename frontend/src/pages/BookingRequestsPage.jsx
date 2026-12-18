import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CalendarCheck2, Check, ExternalLink, Loader2, X } from 'lucide-react';
import { acceptBooking, getBookingRequests, rejectBooking } from '../services/bookingService';
import { getApiErrorMessage } from '../services/api';
import { formatINR } from '../utils/constants';
import { formatBookingDate } from '../utils/booking';
import BookingStatusBadge from '../components/bookings/BookingStatusBadge';
import Button from '../components/common/Button';

export default function BookingRequestsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try { const data = await getBookingRequests(); setBookings(data.bookings || []); }
    catch (err) { setError(getApiErrorMessage(err, 'Unable to load booking requests.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadRequests(); }, [loadRequests]);

  const updateRequest = async (booking, action) => {
    const isAccept = action === 'accept';
    if (!window.confirm(`${isAccept ? 'Accept' : 'Reject'} this request for "${booking.listing?.title}"?`)) return;
    setUpdatingId(booking._id); setError(''); setNotice('');
    try {
      const data = isAccept ? await acceptBooking(booking._id) : await rejectBooking(booking._id);
      setBookings((items) => items.map((item) => item._id === booking._id ? data.booking : item));
      setNotice(isAccept ? 'Booking request accepted.' : 'Booking request rejected.');
    } catch (err) { setError(getApiErrorMessage(err, `Unable to ${action} this request.`)); }
    finally { setUpdatingId(null); }
  };

  return <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
    <div><h1 className="text-2xl font-bold text-slate-900">Booking Requests</h1><p className="text-sm text-slate-600 mt-1">Approve or decline rental requests for your listings.</p></div>
    {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
    {error && <div className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
    {loading ? <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-emerald-600" /></div> : bookings.length === 0 ? <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"><CalendarCheck2 className="w-9 h-9 text-slate-400 mx-auto mb-3" /><h2 className="font-semibold text-slate-900">No rental requests</h2><p className="text-sm text-slate-600 mt-1">Requests for your listings will appear here.</p></div> : <div className="space-y-4">{bookings.map((booking) => <article key={booking._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5"><div className="flex flex-col sm:flex-row sm:justify-between gap-4"><div><div className="flex flex-wrap gap-2 items-center"><h2 className="font-semibold text-slate-900">{booking.listing?.title || 'Listing no longer available'}</h2><BookingStatusBadge status={booking.status} /></div><p className="mt-2 text-sm text-slate-700"><strong>{booking.renter?.name || 'Resident'}</strong> · {formatBookingDate(booking.startDate)} – {formatBookingDate(booking.endDate)}</p><p className="mt-1 text-sm font-bold text-slate-900">{formatINR(booking.totalPrice)} total</p><p className="mt-1 text-xs text-slate-500">{booking.renter?.society || ''}{booking.renter?.phone ? ` · ${booking.renter.phone}` : ''}</p></div><div className="flex flex-wrap gap-2 shrink-0"><Link to={`/bookings/${booking._id}`}><Button size="sm" variant="outline"><ExternalLink className="w-4 h-4" />Details</Button></Link>{booking.status === 'pending' && <><Button size="sm" disabled={updatingId === booking._id} onClick={() => updateRequest(booking, 'accept')}><Check className="w-4 h-4" />Accept</Button><Button size="sm" variant="outline" className="text-rose-600 border-rose-200" disabled={updatingId === booking._id} onClick={() => updateRequest(booking, 'reject')}><X className="w-4 h-4" />Reject</Button></>}</div></div></article>)}</div>}
  </div>;
}
