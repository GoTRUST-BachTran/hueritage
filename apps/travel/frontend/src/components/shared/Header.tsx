import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Globe, User, Heart } from 'lucide-react';
import { useState } from 'react';

const navLinks = [
  { to: '/', label: 'Trang chủ' },
  { to: '/tours', label: 'Tour & Hoạt động' },
  { to: '/destinations', label: 'Điểm đến' },
  { to: '/about', label: 'Về chúng tôi' },
  { to: '/contact', label: 'Liên hệ' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tours?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
      {/* Top bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:h-[72px]">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-1">
          <span className="text-2xl font-bold">
            <span className="text-primary-600">Hue</span>
            <span className="text-navy-900">ritage</span>
          </span>
        </Link>

        {/* Search bar — desktop */}
        <form onSubmit={handleSearch} className="relative hidden max-w-xl flex-1 lg:block">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm tour, hoạt động, điểm đến..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          <button className="hidden rounded-full p-2.5 text-navy-700 hover:bg-gray-100 sm:flex" title="Ngôn ngữ">
            <Globe className="h-5 w-5" />
          </button>
          <Link to="/wishlist" className="hidden rounded-full p-2.5 text-navy-700 hover:bg-gray-100 sm:flex" title="Yêu thích">
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            to="/login"
            className="hidden items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-gray-50 sm:inline-flex"
          >
            <User className="h-4 w-4" />
            Đăng nhập
          </Link>

          {/* Mobile toggle */}
          <button
            className="rounded-full p-2.5 text-navy-700 hover:bg-gray-100 lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop nav links */}
      <nav className="hidden border-t bg-white lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-navy-600 hover:border-gray-300 hover:text-navy-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t bg-white lg:hidden">
          {/* Mobile search */}
          <form onSubmit={handleSearch} className="border-b p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm tour, hoạt động..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none"
              />
            </div>
          </form>

          <nav className="px-2 pb-4">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-4 py-3 text-sm font-medium ${
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-navy-700 hover:bg-gray-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="my-2 border-t" />
            <Link
              to="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-navy-700 hover:bg-gray-50"
            >
              <Heart className="h-4 w-4" /> Yêu thích
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-navy-700 hover:bg-gray-50"
            >
              <User className="h-4 w-4" /> Đăng nhập
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
