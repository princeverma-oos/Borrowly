import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, AlertCircle, CalendarCheck2, CalendarDays, ClipboardCheck, House, ListChecks, LogOut, Package, Plus, UserRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getDashboardSummary } from '../services/dashboardService';
import { getApiErrorMessage } from '../services/api';
import { formatBookingDate } from '../utils/booking';
import { formatINR } from '../utils/constants';
import ProfilePhoto from '../components/profile/ProfilePhoto';
import BookingStatusBadge from '../components/bookings/BookingStatusBadge';
import Button from '../components/common/Button';

const statCards = [
  { key: 'activeListings', label: 'Active listings', icon: Package, href: '/my-listings', tone: 'emerald' },
  { key: 'pendingRequests', label: 'Pending requests', icon: ClipboardCheck, href: '/booking-requests', tone: 'amber' },
  { key: 'acceptedBookings', label: 'Accepted rentals', icon: CalendarCheck2, href: '/booking-requests', tone: 'sky' },
  { key: 'totalBookingsMade', label: 'Bookings made', icon: CalendarDays, href: '/bookings/my', tone: 'violet' },
];

const toneClasses = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  amber: 'bg-amber-50 text-amber-700 border-amber-100',
  sky: 'bg-sky-50 text-sky-700 border-sky-100',
  violet: 'bg-violet-50 text-violet-700 border-violet-100',
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setSummary(await getDashboardSummary());
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);
  const handleLogout = () => { logout(); navigate('/login'); };
  const profile = summary?.profile || user;

  return <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div><p className="text-sm font-semibold text-emerald-700">Resident dashboard</p><h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">Welcome back, {profile?.name?.split(' ')[0] || 'Resident'}</h1><p className="mt-1 text-sm text-slate-600">A live overview of your listings, rentals, and requests.</p></div>
      <div className="flex flex-wrap gap-2"><Link to="/listings/new"><Button size="sm"><Plus className="w-4 h-4" />List item</Button></Link><Button variant="outline" size="sm" onClick={handleLogout}><LogOut className="w-4 h-4" />Logout</Button></div>
    </div>
    {error && <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><span className="inline-flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</span><Button size="sm" variant="outline" onClick={loadDashboard}>Retry</Button></div>}
    {loading ? <><div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-32 rounded-2xl bg-slate-200 animate-pulse" />)}</div><div className="h-64 rounded-2xl bg-slate-200 animate-pulse" /></> : summary && <>
      <section aria-label="Overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">{statCards.map(({ key, label, icon: Icon, href, tone }) => <Link key={key} to={href} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"><div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${toneClasses[tone]}`}><Icon className="w-4 h-4" /></div><p className="mt-4 text-2xl font-bold text-slate-900">{summary.stats[key]}</p><p className="mt-1 text-xs sm:text-sm text-slate-600">{label}</p></Link>)}</section>
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6"><div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-200"><div><h2 className="font-bold text-slate-900">Recent rental activity</h2><p className="mt-1 text-sm text-slate-600">Latest requests and booking decisions.</p></div><Activity className="w-5 h-5 text-emerald-600" /></div>{summary.recentActivity.length === 0 ? <div className="p-10 text-center"><CalendarDays className="w-8 h-8 text-slate-400 mx-auto mb-3" /><p className="font-medium text-slate-900">No rental activity yet</p><p className="mt-1 text-sm text-slate-600">Your upcoming requests and listing bookings will appear here.</p></div> : <div className="divide-y divide-slate-100">{summary.recentActivity.map((booking) => <Link to={`/bookings/${booking._id}`} key={booking._id} className="block p-4 sm:px-6 hover:bg-slate-50 transition"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold text-slate-900 truncate">{booking.listing?.title || 'Listing unavailable'}</p><p className="mt-1 text-xs text-slate-600">{booking.perspective === 'owner' ? `Request from ${booking.renter?.name || 'a resident'}` : `Request to ${booking.listing?.owner?.name || 'listing owner'}`} · {formatBookingDate(booking.startDate)} – {formatBookingDate(booking.endDate)}</p><p className="mt-1 text-xs font-medium text-slate-700">{formatINR(booking.totalPrice)}</p></div><BookingStatusBadge status={booking.status} /></div></Link>)}</div>}</div>
      <aside className="space-y-6"><section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6"><div className="flex items-center gap-3"><ProfilePhoto user={profile} size="sm" /><div className="min-w-0"><h2 className="font-bold text-slate-900 truncate">{profile?.name}</h2><p className="text-xs text-slate-500 truncate">{profile?.email}</p></div></div><dl className="mt-5 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Society</dt><dd className="font-medium text-slate-900 text-right">{profile?.society || 'Not set'}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Location</dt><dd className="font-medium text-slate-900 text-right">{profile?.location || 'Not set'}</dd></div></dl><Link to="/profile" className="block mt-5"><Button className="w-full" variant="outline"><UserRound className="w-4 h-4" />Manage profile</Button></Link></section><section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6"><h2 className="font-bold text-slate-900">Quick links</h2><div className="mt-4 grid gap-2"><Link to="/my-listings"><Button className="w-full justify-start" variant="ghost"><Package className="w-4 h-4" />My Listings</Button></Link><Link to="/bookings/my"><Button className="w-full justify-start" variant="ghost"><CalendarDays className="w-4 h-4" />My Bookings</Button></Link><Link to="/booking-requests"><Button className="w-full justify-start" variant="ghost"><ListChecks className="w-4 h-4" />Booking Requests</Button></Link><Link to="/"><Button className="w-full justify-start" variant="ghost"><House className="w-4 h-4" />Explore marketplace</Button></Link></div></section></aside></section>
    </>}
  </div>;
}
