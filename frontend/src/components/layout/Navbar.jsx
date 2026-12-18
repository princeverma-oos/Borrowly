import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Building2, LogOut, Menu, Plus, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Button from '../common/Button';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-emerald-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <Building2 className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Borrow<span className="text-emerald-600">ly</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>
            Explore
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/my-listings" className={navLinkClass}>
                My Listings
              </NavLink>
              <NavLink to="/bookings/my" className={navLinkClass}>
                My Bookings
              </NavLink>
              <NavLink to="/booking-requests" className={navLinkClass}>
                Requests
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
            </>
          )}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link to="/listings/new">
                <Button variant="primary" size="sm">
                  <Plus className="w-4 h-4" />
                  List Item
                </Button>
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center">
                  {user?.name?.charAt(0)?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
                  {user?.society && (
                    <p className="text-[11px] text-slate-500">{user.society}</p>
                  )}
                </div>
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <NavLink
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-sm font-medium text-slate-700"
          >
            Explore
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink
                to="/my-listings"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                My Listings
              </NavLink>
              <NavLink
                to="/listings/new"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-emerald-600"
              >
                + List an Item
              </NavLink>
              <NavLink
                to="/bookings/my"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                My Bookings
              </NavLink>
              <NavLink
                to="/booking-requests"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                Booking Requests
              </NavLink>
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                Profile
              </NavLink>
              <NavLink
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                Dashboard ({user?.name})
              </NavLink>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </>
          ) : (
            <div className="flex gap-2 pt-1">
              <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">
                  Log in
                </Button>
              </Link>
              <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" size="sm" className="w-full">
                  Sign up
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

