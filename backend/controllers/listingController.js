import mongoose from 'mongoose';
import Listing, { LISTING_CATEGORIES } from '../models/Listing.js';
import { formatZodErrors } from '../validators/authValidator.js';
import {
  createListingSchema,
  listingQuerySchema,
  updateListingSchema,
} from '../validators/listingValidator.js';

const SAFE_OWNER_FIELDS = 'name society location phone profilePhoto';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSortOption(sort) {
  switch (sort) {
    case 'price_asc':
    case 'price-asc':
      return { pricePerDay: 1, createdAt: -1 };
    case 'price_desc':
    case 'price-desc':
      return { pricePerDay: -1, createdAt: -1 };
    case 'newest':
    default:
      return { createdAt: -1 };
  }
}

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

/**
 * GET /api/listings
 * Fetch all available listings with search, filtering, sorting, and pagination.
 */
export async function getListings(req, res, next) {
  try {
    const parsed = listingQuerySchema.safeParse(req.query || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid query parameters',
        errors: formatZodErrors(parsed.error),
      });
    }

    const { search, category, society, minPrice, maxPrice, sort, page, limit } =
      parsed.data;

    if (category && category !== 'All' && !LISTING_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Supported categories: ${LISTING_CATEGORIES.join(', ')}`,
      });
    }

    if (!checkDbReady(res)) return;

    const filter = { status: 'available' };

    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: safeSearch }, { description: safeSearch }];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (society) {
      filter.society = new RegExp(escapeRegex(society), 'i');
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerDay = {};
      if (minPrice !== undefined) filter.pricePerDay.$gte = minPrice;
      if (maxPrice !== undefined) filter.pricePerDay.$lte = maxPrice;
    }

    const skip = (page - 1) * limit;
    const sortOption = getSortOption(sort);

    const [listings, total] = await Promise.all([
      Listing.find(filter)
        .populate('owner', SAFE_OWNER_FIELDS)
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Listing.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      success: true,
      listings,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/listings/my
 * Fetch all listings owned by the authenticated user (available and unavailable).
 */
export async function getMyListings(req, res, next) {
  try {
    if (!checkDbReady(res)) return;

    const listings = await Listing.find({ owner: req.user._id })
      .populate('owner', SAFE_OWNER_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      listings,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/listings/:id
 * Fetch a single listing by ID with safe owner details.
 */
export async function getListingById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid listing ID format.',
      });
    }

    if (!checkDbReady(res)) return;

    const listing = await Listing.findById(id).populate(
      'owner',
      SAFE_OWNER_FIELDS
    );

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found.',
      });
    }

    return res.status(200).json({
      success: true,
      listing,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/listings
 * Create a new listing owned by the authenticated user.
 */
export async function createListing(req, res, next) {
  try {
    const parsed = createListingSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    if (!checkDbReady(res)) return;

    const { title, description, category, pricePerDay, society, location, images, status } =
      parsed.data;

    // Owner is always derived from the authenticated user, never req.body.
    const listing = await Listing.create({
      title,
      description,
      category,
      pricePerDay,
      society,
      location,
      images,
      status,
      owner: req.user._id,
    });

    await listing.populate('owner', SAFE_OWNER_FIELDS);

    return res.status(201).json({
      success: true,
      message: 'Listing created successfully.',
      listing,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/listings/:id
 * Update an existing listing owned by the authenticated user.
 */
export async function updateListing(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid listing ID format.',
      });
    }

    if (req.body && Object.prototype.hasOwnProperty.call(req.body, 'owner')) {
      return res.status(400).json({
        success: false,
        message: 'Owner cannot be modified.',
      });
    }

    const parsed = updateListingSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    if (!checkDbReady(res)) return;

    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found.',
      });
    }

    if (String(listing.owner) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this listing.',
      });
    }

    Object.assign(listing, parsed.data);
    await listing.save();
    await listing.populate('owner', SAFE_OWNER_FIELDS);

    return res.status(200).json({
      success: true,
      message: 'Listing updated successfully.',
      listing,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/listings/:id
 * Delete an existing listing owned by the authenticated user.
 */
export async function deleteListing(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid listing ID format.',
      });
    }

    if (!checkDbReady(res)) return;

    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found.',
      });
    }

    if (String(listing.owner) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this listing.',
      });
    }

    await listing.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Listing deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

