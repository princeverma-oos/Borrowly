import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../services/api';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    society: '',
    phone: '',
    location: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }
    if (form.society.trim().length < 2) {
      nextErrors.society = 'Society name is required';
    }
    if (
      form.phone.trim() &&
      !/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())
    ) {
      nextErrors.phone = 'Please enter a valid phone number';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        society: form.society.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(
        getApiErrorMessage(error, 'Could not complete registration.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-sm p-8"
      >
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Join your neighbourhood marketplace
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Create a Borrowly account to rent, borrow, and share everyday essentials nearby.
          </p>
        </div>

        {serverError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            id="reg-name"
            name="name"
            label="Full name *"
            placeholder="Prince Verma"
            icon={User}
            value={form.name}
            onChange={handleChange}
            error={errors.name}
            autoComplete="name"
          />

          <Input
            id="reg-email"
            name="email"
            type="email"
            label="Email address *"
            placeholder="you@example.com"
            icon={Mail}
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
          />

          <div className="relative">
            <Input
              id="reg-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              label="Password *"
              placeholder="Minimum 6 characters"
              icon={Lock}
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="new-password"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Input
            id="reg-society"
            name="society"
            label="Residential society *"
            placeholder="e.g. Greenwood Residency"
            icon={Building}
            value={form.society}
            onChange={handleChange}
            error={errors.society}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="reg-phone"
              name="phone"
              type="tel"
              label="Phone (optional)"
              placeholder="+91 98765 43210"
              icon={Phone}
              value={form.phone}
              onChange={handleChange}
              error={errors.phone}
              autoComplete="tel"
            />

            <Input
              id="reg-location"
              name="location"
              label="Locality / City (optional)"
              placeholder="e.g. Sector 62, Noida"
              icon={MapPin}
              value={form.location}
              onChange={handleChange}
              error={errors.location}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full mt-2"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

