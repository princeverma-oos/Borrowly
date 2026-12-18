const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  completed: 'bg-sky-50 text-sky-700 border-sky-200',
};

export default function BookingStatusBadge({ status }) {
  const normalized = String(status || 'pending').toLowerCase();
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
        statusStyles[normalized] || statusStyles.pending
      }`}
    >
      {normalized}
    </span>
  );
}
