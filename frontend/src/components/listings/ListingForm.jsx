import { useState } from 'react';
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { LISTING_CATEGORIES, LISTING_STATUSES } from '../../utils/constants';
import Button from '../common/Button';
import Input from '../common/Input';

export default function ListingForm({
  initialValues = {},
  onSubmit,
  submitting = false,
  submitLabel = 'Publish Listing',
  serverError = '',
}) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    category: initialValues.category || LISTING_CATEGORIES[0],
    pricePerDay: initialValues.pricePerDay ?? '',
    society: initialValues.society || '',
    location: initialValues.location || '',
    status: initialValues.status || 'available',
    images: Array.isArray(initialValues.images) ? initialValues.images : [],
  });

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageError, setImageError] = useState('');
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleAddImage = () => {
    const url = imageUrlInput.trim();
    if (!url) return;

    if (form.images.length >= 6) {
      setImageError('You can add a maximum of 6 image URLs.');
      return;
    }

    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setImageError('Image URL must start with http:// or https://');
        return;
      }
    } catch {
      setImageError('Please enter a valid image URL.');
      return;
    }

    if (form.images.includes(url)) {
      setImageError('This image URL has already been added.');
      return;
    }

    setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    setImageUrlInput('');
    setImageError('');
  };

  const handleRemoveImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters';
    }
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters';
    }
    const price = Number(form.pricePerDay);
    if (!form.pricePerDay || Number.isNaN(price) || price <= 0) {
      nextErrors.pricePerDay = 'Daily price must be greater than 0';
    }
    if (form.society.trim().length < 2) {
      nextErrors.society = 'Society name is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      pricePerDay: Number(form.pricePerDay),
      society: form.society.trim(),
      location: form.location.trim(),
      status: form.status,
      images: form.images,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {serverError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Input
            id="listing-title"
            name="title"
            label="Item or space title *"
            placeholder="e.g. JBL PartyBox Bluetooth Speaker"
            value={form.title}
            onChange={handleChange}
            error={errors.title}
          />
        </div>

        <div>
          <label
            htmlFor="listing-category"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Category *
          </label>
          <select
            id="listing-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            {LISTING_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="listing-price"
          name="pricePerDay"
          type="number"
          min="1"
          step="1"
          label="Rental price per day (₹) *"
          placeholder="e.g. 350"
          value={form.pricePerDay}
          onChange={handleChange}
          error={errors.pricePerDay}
        />

        <Input
          id="listing-society"
          name="society"
          label="Society name *"
          placeholder="e.g. Greenwood Residency"
          value={form.society}
          onChange={handleChange}
          error={errors.society}
        />

        <Input
          id="listing-location"
          name="location"
          label="Tower / Locality (optional)"
          placeholder="e.g. Tower B, Sector 62"
          value={form.location}
          onChange={handleChange}
          error={errors.location}
        />

        <div className="sm:col-span-2">
          <label
            htmlFor="listing-description"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Description *
          </label>
          <textarea
            id="listing-description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe item condition, included accessories, pickup instructions, or parking dimensions..."
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 ${
              errors.description ? 'border-rose-400' : 'border-slate-300'
            }`}
          />
          {errors.description && (
            <p className="text-xs text-rose-600 font-medium mt-1">
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="listing-status"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Availability status
          </label>
          <select
            id="listing-status"
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            {LISTING_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st === 'available' ? 'Available for rent' : 'Unavailable'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Image URLs Section */}
      <div className="space-y-3 pt-2 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <label
            htmlFor="listing-image-url"
            className="block text-sm font-medium text-slate-700"
          >
            Image URLs ({form.images.length}/6)
          </label>
          <span className="text-xs text-slate-500">Paste direct image links</span>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <ImagePlus className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="listing-image-url"
              type="url"
              value={imageUrlInput}
              onChange={(e) => {
                setImageUrlInput(e.target.value);
                if (imageError) setImageError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddImage();
                }
              }}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleAddImage}
            disabled={form.images.length >= 6}
          >
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </div>

        {imageError && (
          <p className="text-xs text-rose-600 font-medium">{imageError}</p>
        )}

        {form.images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
            {form.images.map((url, index) => (
              <div
                key={url}
                className="relative group rounded-xl border border-slate-200 overflow-hidden bg-slate-100 aspect-[16/10]"
              >
                <img
                  src={url}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/80 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                  aria-label="Remove image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-2 flex justify-end">
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}

