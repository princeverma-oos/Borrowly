import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';

const SAFE_USER_FIELDS = 'name society location phone profilePhoto';
const LISTING_FIELDS = 'title images pricePerDay society location status owner';

function checkDbReady(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({ success: false, message: 'Database is not connected. Please configure MONGO_URI.' });
    return false;
  }
  return true;
}

/** GET /api/dashboard */
export async function getDashboardSummary(req, res, next) {
  try {
    if (!checkDbReady(res)) return;
    const ownedListings = await Listing.find({ owner: req.user._id }).select('_id');
    const ownedListingIds = ownedListings.map((listing) => listing._id);
    const scope = { $or: [{ renter: req.user._id }, { listing: { $in: ownedListingIds } }] };

    const [activeListings, pendingRequests, acceptedBookings, totalBookingsMade, recentBookings] = await Promise.all([
      Listing.countDocuments({ owner: req.user._id, status: 'available' }),
      Booking.countDocuments({ listing: { $in: ownedListingIds }, status: 'pending' }),
      Booking.countDocuments({ listing: { $in: ownedListingIds }, status: 'accepted' }),
      Booking.countDocuments({ renter: req.user._id }),
      Booking.find(scope)
        .populate('renter', SAFE_USER_FIELDS)
        .populate({ path: 'listing', select: LISTING_FIELDS, populate: { path: 'owner', select: SAFE_USER_FIELDS } })
        .sort({ updatedAt: -1 })
        .limit(8),
    ]);

    const recentActivity = recentBookings.map((booking) => ({
      ...booking.toJSON(),
      perspective: String(booking.renter?._id || booking.renter) === String(req.user._id) ? 'renter' : 'owner',
    }));

    return res.status(200).json({
      success: true,
      stats: { activeListings, pendingRequests, acceptedBookings, totalBookingsMade },
      recentActivity,
      profile: req.user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}
