import { Lock, Mail, Phone, User } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useAuth } from '../contexts/AuthContext';
import { extractApiErrorMessage } from '../services/apiClient';
import { authService } from '../services/authService';

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Xác nhận mật khẩu chưa khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password
      });
      setSession(result.user, result.accessToken);
      navigate('/', { replace: true });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tạo tài khoản. Vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card>
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-brown">Đăng ký tài khoản</h1>
          <p className="mt-1 text-sm text-brown-muted">
            Tạo tài khoản khách hàng để đặt phòng và theo dõi lịch lưu trú minh bạch.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-brown">
              Họ và tên
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full rounded-lg border border-brown/20 bg-cream/60 py-2 pl-9 pr-3 text-sm text-ink focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-brown">
              Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full rounded-lg border border-brown/20 bg-cream/60 py-2 pl-9 pr-3 text-sm text-ink focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-brown">
              Số điện thoại
            </label>
            <div className="relative mt-1.5">
              <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="tel"
                minLength={8}
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0901234567"
                className="w-full rounded-lg border border-brown/20 bg-cream/60 py-2 pl-9 pr-3 text-sm text-ink focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-brown">
              Mật khẩu (tối thiểu 8 ký tự)
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-brown/20 bg-cream/60 py-2 pl-9 pr-3 text-sm text-ink focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-brown">
              Xác nhận mật khẩu
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-brown/20 bg-cream/60 py-2 pl-9 pr-3 text-sm text-ink focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-brown-muted">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-gold-dark hover:underline">
            Đăng nhập
          </Link>
        </p>
      </Card>
    </div>
  );
}
