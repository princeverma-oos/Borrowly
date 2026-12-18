import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import { formatZodErrors } from '../validators/authValidator.js';
import { createBookingSchema } from '../validators/bookingValidator.js';

const SAFE_USER_FIELDS = 'name society location phone profilePhoto';
const LISTING_FIELDS = 'title images pricePerDay society location status owner';

function checkDbReady(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is not connected. Please configure MONGO_URI.',
    });
    return false;
  }
  return true;
}

function toUtcDate(dateOnly) {
  return new Date(`${dateOnly}T00:00:00.000Z`);
}

function startOfToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function hasRole(userId, booking, role) {
  if (role === 'renter') return String(booking.renter?._id || booking.renter) === String(userId);
  return String(booking.listing?.owner?._id || booking.listing?.owner) === String(userId);
}

async function populateBooking(booking) {
  return booking.populate([
    { path: 'renter', select: SAFE_USER_FIELDS },
    {
      path: 'listing',
      select: LISTING_FIELDS,
      populate: { path: 'owner', select: SAFE_USER_FIELDS },
    },
  ]);
}

async function findPopulatedBooking(id) {
  return Booking.findById(id)
    .populate('renter', SAFE_USER_FIELDS)
    .populate({
      path: 'listing',
      select: LISTING_FIELDS,
      populate: { path: 'owner', select: SAFE_USER_FIELDS },
    });
}

function validateBookingId(id, res) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ success: false, message: 'Invalid booking ID format.' });
    return false;
  }
  return true;
}

/**
 * POST /api/bookings
 * Rental dates use an exclusive end date: duration = endDate - startDate.
 */
export async function createBooking(req, res, next) {
  try {
    const parsed = createBookingSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    const { listingId, startDate: startDateOnly, endDate: endDateOnly } = parsed.data;
    const startDate = toUtcDate(startDateOnly);
    const endDate = toUtcDate(endDateOnly);
    if (startDate < startOfToday()) {
      return res.status(400).json({
        success: false,
        message: 'Start date must be today or later.',
      });
    }

    if (!checkDbReady(res)) return;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    if (String(listing.owner) === String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You cannot book your own listing.',
      });
    }
    if (listing.status !== 'available') {
      return res.status(409).json({
        success: false,
        message: 'This listing is currently unavailable for booking.',
      });
    }

    const durationDays = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24));
    const booking = await Booking.create({
      listing: listing._id,
      renter: req.user._id,
      startDate,
      endDate,
      totalPrice: durationDays * listing.pricePerDay,
      status: 'pending',
    });
    await populateBooking(booking);

    return res.status(201).json({
      success: true,
      message: 'Booking request sent to the listing owner.',
      booking,
    });
  } catch (error) {
    return next(error);
  }
}

/** GET /api/bookings/my */
export async function getMyBookings(req, res, next) {
  try {
    if (!checkDbReady(res)) return;
    const bookings = await Booking.find({ renter: req.user._id })
      .populate({
        path: 'listing',
        select: LISTING_FIELDS,
        populate: { path: 'owner', select: SAFE_USER_FIELDS },
      })
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, bookings });
  } catch (error) {
    return next(error);
  }
}

/** GET /api/bookings/requests */
export async function getBookingRequests(req, res, next) {
  try {
    if (!checkDbReady(res)) return;
    const listings = await Listing.find({ owner: req.user._id }).select('_id');
    const listingIds = listings.map((listing) => listing._id);
    const bookings = await Booking.find({ listing: { $in: listingIds } })
      .populate('renter', SAFE_USER_FIELDS)
      .populate({ path: 'listing', select: LISTING_FIELDS })
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, bookings });
  } catch (error) {
    return next(error);
  }
}

/** GET /api/bookings/:id */
export async function getBookingById(req, res, next) {
  try {
    if (!validateBookingId(req.params.id, res) || !checkDbReady(res)) return;
    const booking = await findPopulatedBooking(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    if (!hasRole(req.user._id, booking, 'renter') && !hasRole(req.user._id, booking, 'owner')) {
      return res.status(403).json({ success: false, message: 'You are not authorized to view this booking.' });
    }
    return res.status(200).json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}

/** PATCH /api/bookings/:id/accept */
export async function acceptBooking(req, res, next) {
  try {
    if (!validateBookingId(req.params.id, res) || !checkDbReady(res)) return;
    const booking = await findPopulatedBooking(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    if (!hasRole(req.user._id, booking, 'owner')) {
      return res.status(403).json({ success: false, message: 'Only the listing owner can accept this request.' });
    }
    if (booking.status !== 'pending') {
      return res.status(409).json({ success: false, message: 'Only pending booking requests can be accepted.' });
    }

    const overlap = await Booking.exists({
      _id: { $ne: booking._id },
      listing: booking.listing._id,
      status: 'accepted',
      startDate: { $lt: booking.endDate },
      endDate: { $gt: booking.startDate },
    });
    if (overlap) {
      return res.status(409).json({
        success: false,
        message: 'This request overlaps an already accepted booking.',
      });
    }

    booking.status = 'accepted';
    await booking.save();
    return res.status(200).json({ success: true, message: 'Booking request accepted.', booking });
  } catch (error) {
    return next(error);
  }
}

/** PATCH /api/bookings/:id/reject */
export async function rejectBooking(req, res, next) {
  try {
    if (!validateBookingId(req.params.id, res) || !checkDbReady(res)) return;
    const booking = await findPopulatedBooking(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    if (!hasRole(req.user._id, booking, 'owner')) {
      return res.status(403).json({ success: false, message: 'Only the listing owner can reject this request.' });
    }
    if (booking.status !== 'pending') {
      return res.status(409).json({ success: false, message: 'Only pending booking requests can be rejected.' });
    }
    booking.status = 'rejected';
    await booking.save();
    return res.status(200).json({ success: true, message: 'Booking request rejected.', booking });
  } catch (error) {
    return next(error);
  }
}

/** PATCH /api/bookings/:id/cancel */
export async function cancelBooking(req, res, next) {
  try {
    if (!validateBookingId(req.params.id, res) || !checkDbReady(res)) return;
    const booking = await findPopulatedBooking(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    if (!hasRole(req.user._id, booking, 'renter')) {
      return res.status(403).json({ success: false, message: 'Only the renter can cancel this booking.' });
    }
    if (booking.status !== 'pending') {
      return res.status(409).json({ success: false, message: 'Only pending booking requests can be cancelled.' });
    }
    booking.status = 'cancelled';
    await booking.save();
    return res.status(200).json({ success: true, message: 'Booking request cancelled.', booking });
  } catch (error) {
    return next(error);
  }
}
