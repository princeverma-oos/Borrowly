export const LISTING_CATEGORIES = [
  'Electronics',
  'Home Appliances',
  'Parking & Spaces',
  'Furniture',
  'Other Items',
];

export const LISTING_STATUSES = ['available', 'unavailable'];

export function formatINR(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

