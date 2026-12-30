import { CalendarCheck, KeyRound, UserCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { useAuth } from '../contexts/AuthContext';
import { extractApiErrorMessage } from '../services/apiClient';
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';
import { BookingRecord } from '../types';
import { formatDateVi, formatVnd } from '../utils/formatters';

export function CustomerDashboardPage() {
  const { updateUser } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const loadProfileAndSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const [me, myBookings] = await Promise.all([
        authService.getMe(),
        bookingService.listMyBookings({ page: 1, limit: 3 })
      ]);
      setFullName(me.fullName);
      setPhone(me.phone ?? '');
      setEmail(me.email);
      setRecentBookings(myBookings.items);
      updateUser(me);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải hồ sơ cá nhân.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfileAndSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage('');
    setProfileError('');
    setSavingProfile(true);
    try {
      const updated = await authService.updateMe({
        fullName: fullName.trim(),
        phone: phone.trim() ? phone.trim() : null
      });
      updateUser(updated);
      setProfileMessage('Đã cập nhật thông tin tài khoản.');
    } catch (err) {
      setProfileError(extractApiErrorMessage(err, 'Không thể cập nhật thông tin.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordError('');
    if (newPassword.length < 8) {
      setPasswordError('Mật khẩu mới phải có tối thiểu 8 ký tự.');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setPasswordMessage('Đổi mật khẩu thành công.');
    } catch (err) {
      setPasswordError(extractApiErrorMessage(err, 'Không thể đổi mật khẩu.'));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingState message="Đang tải tài khoản khách hàng..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <ErrorState message={error} onRetry={() => void loadProfileAndSummary()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Không gian khách hàng
        </span>
        <h1 className="mt-1 text-3xl font-bold text-brown">Tài Khoản &amp; Hồ Sơ Cá Nhân</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Profile Form */}
        <Card>
          <div className="flex items-center gap-2 text-brown">
            <UserCheck className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Thông tin cá nhân</h2>
          </div>

          {profileMessage && (
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900">
              {profileMessage}
            </div>
          )}
          {profileError && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
              {profileError}
            </div>
          )}

          <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-brown">Email đăng nhập</label>
              <input
                type="email"
                disabled
                value={email}
                className="mt-1 w-full rounded-lg border border-brown/15 bg-beige/50 px-3 py-2 text-sm text-brown-muted"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Họ và tên</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Số điện thoại</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={savingProfile}>
              {savingProfile ? 'Đang lưu...' : 'Lưu thông tin'}
            </Button>
          </form>
        </Card>

        {/* Change Password */}
        <Card>
          <div className="flex items-center gap-2 text-brown">
            <KeyRound className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Bảo mật &amp; Đổi mật khẩu</h2>
          </div>

          {passwordMessage && (
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900">
              {passwordMessage}
            </div>
          )}
          {passwordError && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
              {passwordError}
            </div>
          )}

          <form onSubmit={(e) => void handleChangePassword(e)} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-brown">Mật khẩu hiện tại</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">
                Mật khẩu mới (tối thiểu 8 ký tự)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit" variant="outline" size="sm" disabled={savingPassword}>
              {savingPassword ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
            </Button>
          </form>
        </Card>
      </div>

      {/* Recent Bookings */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-brown">
            <CalendarCheck className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Đơn đặt phòng gần đây</h2>
          </div>
          <Link to="/my-bookings" className="text-xs font-semibold text-gold-dark hover:underline">
            Xem tất cả →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="mt-4 text-sm text-brown-muted">Bạn chưa có đơn đặt phòng nào.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {recentBookings.map((b) => (
              <Link
                key={b.id}
                to={`/bookings/${b.bookingCode}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brown/10 bg-cream/60 p-3.5 transition hover:border-gold"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-brown">{b.bookingCode}</span>
                    <BookingStatusBadge status={b.bookingStatus} />
                    <PaymentStatusBadge status={b.paymentStatus} />
                  </div>
                  <p className="mt-1 text-xs text-brown-muted">
                    Phòng {b.bookingRooms.map((br) => br.room.roomCode).join(', ')} •{' '}
                    {formatDateVi(b.checkInDate)} → {formatDateVi(b.checkOutDate)}
                  </p>
                </div>
                <span className="font-serif text-base font-bold text-brown">
                  {formatVnd(b.totalAmount)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
