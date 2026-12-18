import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CalendarDays, Loader2 } from 'lucide-react';
import { getBookingById } from '../services/bookingService';
import { getApiErrorMessage } from '../services/api';
import { formatINR } from '../utils/constants';
import { formatBookingDate } from '../utils/booking';
import BookingStatusBadge from '../components/bookings/BookingStatusBadge';
import Button from '../components/common/Button';

export default function BookingDetailsPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try { const data = await getBookingById(id); if (mounted) setBooking(data.booking); }
      catch (err) { if (mounted) setError(getApiErrorMessage(err, 'Unable to load booking details.')); }
      finally { if (mounted) setLoading(false); }
    }
    load(); return () => { mounted = false; };
  }, [id]);

  if (loading) return <div className="py-16 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>;
  if (error || !booking) return <div className="max-w-3xl mx-auto px-4 py-10"><div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"><AlertCircle className="w-7 h-7 text-rose-500 mx-auto mb-2" /><p className="text-sm text-rose-700">{error || 'Booking not found.'}</p><Link to="/bookings/my"><Button variant="outline" className="mt-4">Back to bookings</Button></Link></div></div>;

  return <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6"><Link to="/bookings/my" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"><ArrowLeft className="w-4 h-4" />Back to bookings</Link><section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6 sm:p-8 space-y-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wider font-semibold text-slate-500">Rental booking</p><h1 className="mt-1 text-2xl font-bold text-slate-900">{booking.listing?.title || 'Listing unavailable'}</h1></div><BookingStatusBadge status={booking.status} /></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-slate-200 py-5"><div><p className="text-xs text-slate-500">Rental period</p><p className="mt-1 text-sm font-semibold text-slate-900"><CalendarDays className="inline w-4 h-4 mr-1 text-emerald-600" />{formatBookingDate(booking.startDate)} – {formatBookingDate(booking.endDate)}</p><p className="mt-1 text-xs text-slate-500">End date is the return date.</p></div><div><p className="text-xs text-slate-500">Total rental price</p><p className="mt-1 text-xl font-bold text-slate-900">{formatINR(booking.totalPrice)}</p></div></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm"><div><p className="text-xs text-slate-500">Renter</p><p className="font-semibold text-slate-900 mt-1">{booking.renter?.name || 'Resident'}</p><p className="text-slate-600">{booking.renter?.society || ''}</p></div><div><p className="text-xs text-slate-500">Listing owner</p><p className="font-semibold text-slate-900 mt-1">{booking.listing?.owner?.name || 'Resident'}</p><p className="text-slate-600">{booking.listing?.owner?.society || ''}</p></div></div>{booking.listing?._id && <Link to={`/listings/${booking.listing._id}`}><Button variant="outline">View listing</Button></Link>}</section></div>;
}
