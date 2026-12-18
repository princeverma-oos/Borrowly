import { z } from 'zod';
import {
  LISTING_CATEGORIES,
  LISTING_STATUSES,
} from '../models/Listing.js';

const imageUrlSchema = z
  .string()
  .trim()
  .url('Each image must be a valid URL (http:// or https://)')
  .refine(
    (url) => url.startsWith('http://') || url.startsWith('https://'),
    'Image URLs must start with http:// or https://'
  );

const baseListingFields = {
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description cannot exceed 2000 characters'),
  category: z.enum(LISTING_CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${LISTING_CATEGORIES.join(', ')}`,
    }),
  }),
  pricePerDay: z.coerce
    .number({ invalid_type_error: 'Price per day must be a valid number' })
    .positive('Price per day must be greater than 0')
    .max(1000000, 'Price per day is unreasonably high'),
  society: z
    .string({ required_error: 'Society name is required' })
    .trim()
    .min(2, 'Society name must be at least 2 characters')
    .max(120, 'Society name cannot exceed 120 characters'),
  location: z
    .string()
    .trim()
    .max(160, 'Location cannot exceed 160 characters')
    .optional()
    .default(''),
  images: z
    .array(imageUrlSchema)
    .max(6, 'A listing can have at most 6 images')
    .optional()
    .default([]),
  status: z
    .enum(LISTING_STATUSES, {
      errorMap: () => ({
        message: `Status must be one of: ${LISTING_STATUSES.join(', ')}`,
      }),
    })
    .optional()
    .default('available'),
};

export const createListingSchema = z.object(baseListingFields);

export const updateListingSchema = z
  .object({
    title: baseListingFields.title.optional(),
    description: baseListingFields.description.optional(),
    category: baseListingFields.category.optional(),
    pricePerDay: baseListingFields.pricePerDay.optional(),
    society: baseListingFields.society.optional(),
    location: z
      .string()
      .trim()
      .max(160, 'Location cannot exceed 160 characters')
      .optional(),
    images: z
      .array(imageUrlSchema)
      .max(6, 'A listing can have at most 6 images')
      .optional(),
    status: z
      .enum(LISTING_STATUSES, {
        errorMap: () => ({
          message: `Status must be one of: ${LISTING_STATUSES.join(', ')}`,
        }),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const listingQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().optional(),
    society: z.string().trim().max(120).optional(),
    minPrice: z.coerce
      .number({ invalid_type_error: 'minPrice must be a valid number' })
      .min(0, 'minPrice cannot be negative')
      .optional(),
    maxPrice: z.coerce
      .number({ invalid_type_error: 'maxPrice must be a valid number' })
      .min(0, 'maxPrice cannot be negative')
      .optional(),
    sort: z
      .enum(['newest', 'price_asc', 'price_desc', 'price-asc', 'price-desc'])
      .optional()
      .default('newest'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(12),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: 'minPrice cannot be greater than maxPrice',
      path: ['minPrice'],
    }
  );

