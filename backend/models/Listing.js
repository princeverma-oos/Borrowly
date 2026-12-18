import mongoose from 'mongoose';

export const LISTING_CATEGORIES = [
  'Electronics',
  'Home Appliances',
  'Parking & Spaces',
  'Furniture',
  'Other Items',
];

export const LISTING_STATUSES = ['available', 'unavailable'];

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Listing title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Listing description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: LISTING_CATEGORIES,
        message: '{VALUE} is not a supported category',
      },
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Price per day is required'],
      validate: {
        validator: (value) => typeof value === 'number' && value > 0,
        message: 'Price per day must be greater than 0',
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Listing owner is required'],
    },
    society: {
      type: String,
      required: [true, 'Society name is required'],
      trim: true,
      maxlength: [120, 'Society name cannot exceed 120 characters'],
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [160, 'Location cannot exceed 160 characters'],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 6,
        message: 'A listing can have at most 6 images',
      },
    },
    status: {
      type: String,
      enum: {
        values: LISTING_STATUSES,
        message: '{VALUE} is not a valid listing status',
      },
      default: 'available',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

listingSchema.index({ owner: 1, createdAt: -1 });
listingSchema.index({ category: 1, status: 1 });
listingSchema.index({ society: 1, status: 1 });
listingSchema.index({ pricePerDay: 1 });
listingSchema.index({ title: 'text', description: 'text', society: 'text' });

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;

