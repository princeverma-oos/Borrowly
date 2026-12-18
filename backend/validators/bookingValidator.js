import { z } from 'zod';

const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value) {
  if (!dateOnlyPattern.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const bookingDateSchema = z
  .string({ required_error: 'A rental date is required' })
  .trim()
  .refine(isRealDate, 'Dates must use the YYYY-MM-DD format');

export const createBookingSchema = z
  .object({
    listingId: z
      .string({ required_error: 'Listing ID is required' })
      .trim()
      .regex(/^[a-f\d]{24}$/i, 'Invalid listing ID format'),
    startDate: bookingDateSchema,
    endDate: bookingDateSchema,
  })
  .refine(
    (data) => new Date(`${data.endDate}T00:00:00.000Z`) > new Date(`${data.startDate}T00:00:00.000Z`),
    {
      message: 'End date must be after start date',
      path: ['endDate'],
    }
  );
