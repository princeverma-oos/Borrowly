import { Router } from 'express';
import {
  createListing,
  deleteListing,
  getListingById,
  getListings,
  getMyListings,
  updateListing,
} from '../controllers/listingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getListings);
router.get('/my', protect, getMyListings);
router.get('/:id', getListingById);
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.delete('/:id', protect, deleteListing);

export default router;

