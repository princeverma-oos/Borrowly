import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import {
  registerSchema,
  loginSchema,
  formatZodErrors,
} from '../validators/authValidator.js';

/**
 * POST /api/auth/register
 * Registers a new resident user, hashes password with bcryptjs, and issues a JWT.
 */
export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Please configure MONGO_URI.',
      });
    }

    const { name, email, password, phone, society, location } = parsed.data;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      society,
      location,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates an existing user and returns a JWT and safe user profile.
 */
export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Please configure MONGO_URI.',
      });
    }

    const { email, password } = parsed.data;

    // Password uses select: false on the schema, so explicitly request it here.
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user attached by protect middleware.
 */
export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

