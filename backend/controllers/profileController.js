import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { formatZodErrors } from '../validators/authValidator.js';
import { changePasswordSchema, updateProfileSchema } from '../validators/profileValidator.js';

function checkDbReady(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({ success: false, message: 'Database is not connected. Please configure MONGO_URI.' });
    return false;
  }
  return true;
}

/** GET /api/profile */
export async function getProfile(req, res) {
  return res.status(200).json({ success: true, user: req.user.toJSON() });
}

/** PUT /api/profile */
export async function updateProfile(req, res, next) {
  try {
    const parsed = updateProfileSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }
    if (!checkDbReady(res)) return;

    Object.assign(req.user, parsed.data);
    await req.user.save();
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: req.user.toJSON(),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'That email address is already in use.' });
    }
    return next(error);
  }
}

/** PATCH /api/profile/change-password */
export async function changePassword(req, res, next) {
  try {
    const parsed = changePasswordSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }
    if (!checkDbReady(res)) return;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'User account no longer exists.' });
    const passwordMatches = await bcrypt.compare(parsed.data.currentPassword, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = await bcrypt.hash(parsed.data.newPassword, 10);
    await user.save();
    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}
