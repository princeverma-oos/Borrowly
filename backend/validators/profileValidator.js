import { z } from 'zod';

const profilePhotoSchema = z
  .string()
  .trim()
  .max(2048, 'Profile photo URL cannot exceed 2048 characters')
  .refine(
    (value) => !value || /^https?:\/\//i.test(value),
    'Profile photo must be a valid http:// or https:// URL'
  )
  .refine(
    (value) => {
      if (!value) return true;
      try { new URL(value); return true; } catch { return false; }
    },
    'Profile photo must be a valid URL'
  );

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name cannot exceed 80 characters').optional(),
    phone: z.string().trim().regex(/^$|^[0-9+\-\s()]{7,20}$/, 'Please provide a valid phone number').optional(),
    society: z.string().trim().min(2, 'Society name must be at least 2 characters').max(120, 'Society name cannot exceed 120 characters').optional(),
    location: z.string().trim().max(160, 'Location cannot exceed 160 characters').optional(),
    profilePhoto: profilePhotoSchema.optional(),
  })
  .strict('Only name, phone, society, location, and profilePhoto can be updated')
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one profile field to update');

export const changePasswordSchema = z
  .object({
    currentPassword: z.string({ required_error: 'Current password is required' }).min(1, 'Current password is required'),
    newPassword: z.string({ required_error: 'New password is required' }).min(6, 'New password must be at least 6 characters').max(100, 'New password cannot exceed 100 characters'),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current password',
    path: ['newPassword'],
  });
