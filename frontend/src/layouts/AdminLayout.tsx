import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LUXURY_THEME } from '../assets/theme';
import { useAuth } from '../contexts/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard & Báo cáo', icon: LayoutDashboard, end: true },
  { to: '/admin/calendar', label: 'Booking Calendar', icon: CalendarDays, end: false },
  { to: '/admin/bookings', label: 'Quản lý Đặt phòng', icon: ClipboardList, end: false },
  { to: '/admin/rooms', label: 'Phòng & Loại phòng', icon: BedDouble, end: false },
  { to: '/admin/payments', label: 'Thanh toán & Hoàn tiền', icon: CreditCard, end: false },
  { to: '/admin/customers', label: 'Khách hàng & Tài khoản', icon: Users, end: false }
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-forest text-white font-semibold shadow-sm' : 'text-ivory/85 hover:bg-white/10'
    }`;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-charcoal text-ivory md:flex">
        <div>
          <div className="border-b border-white/10 px-5 py-4">
            <span className="block font-serif text-base font-bold tracking-wider text-champagne">
              {LUXURY_THEME.brandName}
            </span>
            <span className="text-xs text-ivory/70">Admin Management Portal</span>
          </div>

          <nav className="flex flex-col gap-1.5 p-3">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 p-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium text-gold hover:bg-brown-light"
          >
            <ArrowLeft className="h-4 w-4" />
            Về trang Khách hàng
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium text-cream/80 hover:bg-brown-light hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content Area with Top Header */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-brown/10 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-lg p-1.5 text-brown hover:bg-beige md:hidden"
              aria-label="Mở menu quản trị"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                Hệ thống quản trị khách sạn
              </span>
              <p className="text-sm font-bold text-brown md:hidden">{LUXURY_THEME.brandName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 rounded-lg border border-brown/15 bg-cream px-3 py-1.5 text-xs">
                <ShieldCheck className="h-4 w-4 text-gold-dark" />
                <span className="font-semibold text-brown">{user.fullName}</span>
                <span className="rounded bg-brown px-1.5 py-0.5 text-[10px] font-bold text-gold">
                  {user.role}
                </span>
              </div>
            )}
            <Link
              to="/"
              className="hidden items-center gap-1 rounded-lg border border-brown/20 px-3 py-1.5 text-xs font-medium text-brown hover:bg-beige sm:inline-flex"
            >
              Website khách
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1 rounded-lg border border-brown/20 px-2.5 py-1.5 text-xs font-medium text-brown hover:bg-beige md:hidden"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <nav className="border-b border-brown/10 bg-brown p-3 text-cream md:hidden">
            <div className="flex flex-col gap-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={navClass}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>
        )}

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
