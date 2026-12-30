import { LogOut, MapPin, Menu, ShieldCheck, UserCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LUXURY_THEME } from '../assets/theme';
import { useAuth } from '../contexts/AuthContext';

const LEFT_NAV = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/about', label: 'Giới thiệu', end: false },
  { to: '/rooms', label: 'Phòng nghỉ', end: false }
];

const RIGHT_NAV = [
  { to: '/about#amenities', label: 'Tiện ích' },
  { to: '/contact', label: 'Liên hệ' }
];

export function CustomerLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isHeroTransparent = location.pathname === '/' && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navTextClass = (isActive: boolean) =>
    `whitespace-nowrap text-sm uppercase tracking-[0.12em] font-medium transition-colors duration-200 ${
      isHeroTransparent
        ? isActive
          ? 'text-champagne font-semibold'
          : 'text-white/95 hover:text-champagne'
        : isActive
          ? 'text-forest font-semibold'
          : 'text-charcoal hover:text-forest'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          isHeroTransparent
            ? 'border-b border-white/15 bg-charcoal/40 backdrop-blur-sm'
            : 'border-b border-champagne/25 bg-white/95 shadow-sm backdrop-blur'
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
          {/* Left Navigation / Mobile Toggle */}
          <div className="flex items-center">
            <button
              type="button"
              className={`rounded-lg p-2 lg:hidden ${
                isHeroTransparent ? 'text-white hover:bg-white/10' : 'text-charcoal hover:bg-sage/40'
              }`}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            <nav className="hidden items-center gap-7 lg:flex">
              {LEFT_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => navTextClass(isActive)}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Centered Brand Crest */}
          <div className="flex justify-center">
            <Link to="/" className="group flex flex-col items-center text-center">
              <div
                className={`flex items-center gap-2.5 transition-colors ${
                  isHeroTransparent ? 'text-white' : 'text-charcoal'
                }`}
              >
                <span className="h-px w-4 bg-champagne sm:w-6" />
                <span className="whitespace-nowrap font-serif text-xl font-semibold uppercase tracking-[0.2em] sm:text-2xl lg:text-[28px]">
                  {LUXURY_THEME.shortMark}
                </span>
                <span className="h-px w-4 bg-champagne sm:w-6" />
              </div>
              <span
                className={`text-[10px] uppercase tracking-[0.3em] sm:text-[11px] ${
                  isHeroTransparent ? 'text-champagne' : 'text-champagne-dark'
                }`}
              >
                Boutique Hotel
              </span>
            </Link>
          </div>

          {/* Right Navigation & Booking CTA */}
          <div className="flex items-center justify-end gap-5">
            <nav className="hidden items-center gap-6 lg:flex">
              {RIGHT_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={navTextClass(location.pathname === item.to)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="hidden items-center gap-2.5 sm:flex">
              {isAuthenticated && user ? (
                <>
                  <Link
                    to="/my-bookings"
                    className={`hidden whitespace-nowrap text-sm font-medium xl:inline-block ${
                      isHeroTransparent
                        ? 'text-white/95 hover:text-champagne'
                        : 'text-charcoal hover:text-forest'
                    }`}
                  >
                    Đơn của tôi
                  </Link>
                  <Link
                    to="/customer/dashboard"
                    title={user.fullName}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                      isHeroTransparent
                        ? 'border-white/35 text-white hover:bg-white/10'
                        : 'border-champagne/40 bg-ivory text-charcoal hover:bg-sage/40'
                    }`}
                  >
                    <UserCircle className="h-4 w-4 text-champagne" />
                    <span className="max-w-[105px] truncate">{user.fullName}</span>
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1 rounded-lg border border-champagne/60 bg-champagne-soft px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-champagne/30"
                    >
                      <ShieldCheck className="h-4 w-4 text-champagne-dark" />
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    title="Đăng xuất"
                    className={`rounded-lg p-2 transition ${
                      isHeroTransparent
                        ? 'text-white/85 hover:bg-white/10'
                        : 'text-charcoal-muted hover:bg-sage/40'
                    }`}
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className={`hidden whitespace-nowrap text-sm font-medium uppercase tracking-wider lg:inline-block ${
                    isHeroTransparent
                      ? 'text-white/95 hover:text-champagne'
                      : 'text-charcoal hover:text-forest'
                  }`}
                >
                  Đăng nhập
                </Link>
              )}

              <Link
                to="/rooms"
                className="whitespace-nowrap rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-forest-dark"
              >
                Đặt phòng
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-champagne/25 bg-white px-5 py-6 text-charcoal lg:hidden">
            <div className="flex flex-col gap-4">
              {LEFT_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `text-base uppercase tracking-wider ${
                      isActive ? 'font-bold text-forest' : 'text-charcoal'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {RIGHT_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base uppercase tracking-wider text-charcoal"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/policies"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base uppercase tracking-wider text-charcoal"
              >
                Chính sách
              </Link>
              <hr className="border-champagne/25" />
              {isAuthenticated && user ? (
                <div className="flex flex-col gap-2.5">
                  <Link
                    to="/my-bookings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-base font-medium text-forest"
                  >
                    Đơn đặt phòng của tôi
                  </Link>
                  <Link
                    to="/customer/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-base font-medium text-charcoal"
                  >
                    Tài khoản ({user.fullName})
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base font-semibold text-champagne-dark"
                    >
                      Admin Management Portal
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="mt-1 text-left text-sm font-semibold text-red-700"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg border border-charcoal/25 px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-charcoal"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-champagne px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-white"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
              <Link
                to="/rooms"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 rounded-lg bg-forest py-3 text-center text-sm font-semibold uppercase tracking-widest text-white"
              >
                Đặt phòng ngay
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Offset top padding on inner pages so fixed header never overlaps content */}
      <main className={`flex-1 ${location.pathname === '/' ? '' : 'pt-24'}`}>
        <Outlet />
      </main>

      <footer className="border-t border-champagne/30 bg-charcoal text-ivory">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-6 bg-champagne" />
                <span className="font-serif text-2xl font-semibold uppercase tracking-[0.2em] text-ivory">
                  {LUXURY_THEME.shortMark}
                </span>
              </div>
              <p className="mt-3 flex items-start gap-2 text-sm text-ivory/85">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-champagne" />
                <span>Số 1 Trịnh Văn Bô, Xuân Phương, Hà Nội</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ivory/75">
                Không gian nghỉ dưỡng boutique theo phong cách cổ điển châu Âu tối giản, minh bạch
                giá phòng, thuế, phụ phí và chính sách hoàn hủy trực tuyến.
              </p>
              <p className="mt-3 text-xs text-champagne">
                {LUXURY_THEME.illustrativeNoticeText}
              </p>
            </div>

            <div>
              <h3 className="font-serif text-lg font-semibold uppercase tracking-[0.16em] text-champagne">
                Khám phá
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ivory/85">
                <li>
                  <Link to="/about" className="hover:text-champagne">
                    Giới thiệu khách sạn
                  </Link>
                </li>
                <li>
                  <Link to="/rooms" className="hover:text-champagne">
                    Bộ sưu tập phòng nghỉ
                  </Link>
                </li>
                <li>
                  <Link to="/about#amenities" className="hover:text-champagne">
                    Tiện ích &amp; Dịch vụ
                  </Link>
                </li>
                <li>
                  <Link to="/policies" className="hover:text-champagne">
                    Chính sách đặt, hủy &amp; hoàn tiền
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-champagne">
                    Liên hệ lễ tân
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-serif text-lg font-semibold uppercase tracking-[0.16em] text-champagne">
                Thanh toán &amp; Bảo mật
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-ivory/80">
                Hỗ trợ thanh toán trực tuyến qua cổng VNPay (Sandbox/Production) và thanh toán tại
                quầy lễ tân. Hệ thống không lưu trữ số thẻ ngân hàng hay mã CVV.
              </p>
              <div className="mt-5">
                <Link
                  to="/rooms"
                  className="inline-block rounded-lg border border-champagne/60 px-4 py-2 text-sm font-medium text-champagne transition hover:bg-champagne hover:text-charcoal"
                >
                  Đặt phòng trực tuyến
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-ivory/65 sm:flex-row">
            <p>© {new Date().getFullYear()} Aurora Grand Hotel. All rights reserved.</p>
            <p>Số 1 Trịnh Văn Bô, Xuân Phương, Hà Nội</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
