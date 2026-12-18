import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ImageOff, MapPin, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatINR } from '../../utils/constants';

export default function ListingCard({ listing }) {
  const [imgError, setImgError] = useState(false);
  const coverImage = listing.images?.[0];
  const isAvailable = listing.status === 'available';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        to={`/listings/${listing._id}`}
        className="group block bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 transition-all h-full flex flex-col"
      >
        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
          {coverImage && !imgError ? (
            <img
              src={coverImage}
              alt={listing.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5 bg-slate-100">
              <ImageOff className="w-7 h-7" />
              <span className="text-xs font-medium">No preview image</span>
            </div>
          )}

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-slate-800 shadow-sm backdrop-blur-sm">
              {listing.category}
            </span>
          </div>

          <div className="absolute top-3 right-3">
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${
                isAvailable
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-700 text-white'
              }`}
            >
              {isAvailable ? 'Available' : 'Unavailable'}
            </span>
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
                {listing.title}
              </h3>
            </div>

            <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
              {listing.description}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 truncate">
                <Building2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{listing.society}</span>
              </span>
              {listing.location && (
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{listing.location}</span>
                </span>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 truncate">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{listing.owner?.name || 'Resident'}</span>
              </span>
              <p className="text-base font-bold text-slate-900 shrink-0">
                {formatINR(listing.pricePerDay)}
                <span className="text-xs font-medium text-slate-500">/day</span>
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

