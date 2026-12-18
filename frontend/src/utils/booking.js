export function todayDateInput() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dateFromInput(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

export function getRentalDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  return Math.round((dateFromInput(endDate) - dateFromInput(startDate)) / 86400000);
}

export function formatBookingDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}
