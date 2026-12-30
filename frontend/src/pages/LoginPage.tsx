import { Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useAuth } from '../contexts/AuthContext';
import { extractApiErrorMessage } from '../services/apiClient';
import { authService } from '../services/authService';
import { isStaticDemoMode } from '../services/staticDemoAdapter';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await authService.login({ email: email.trim(), password });
      setSession(result.user, result.accessToken);
      if (fromPath?.pathname) {
        navigate(`${fromPath.pathname}${fromPath.search ?? ''}`, { replace: true });
      } else if (result.user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Đăng nhập thất bại. Vui lòng kiểm tra thông tin.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setSubmitting(true);
    try {
      const result = await authService.login({ email: demoEmail, password: demoPassword });
      setSession(result.user, result.accessToken);
      if (fromPath?.pathname) {
        navigate(`${fromPath.pathname}${fromPath.search ?? ''}`, { replace: true });
      } else if (result.user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể đăng nhập tài khoản Demo.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card>
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-brown">Đăng nhập</h1>
          <p className="mt-1 text-sm text-brown-muted">
            Truy cập lịch sử đặt phòng và quản lý lưu trú của bạn tại Aurora Grand Hotel.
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
              Mật khẩu
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-brown/20 bg-cream/60 py-2 pl-9 pr-3 text-sm text-ink focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-brown-muted">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-semibold text-gold-dark hover:underline">
            Đăng ký ngay
          </Link>
        </p>

        {isStaticDemoMode && (
          <div className="mt-6 rounded-xl border border-champagne/40 bg-champagne-soft/60 p-4 text-xs text-charcoal">
            <p className="font-bold uppercase tracking-wider text-forest-dark">
              Đăng nhập nhanh (Static Prototype Demo)
            </p>
            <p className="mt-1 text-charcoal-light">
              Bấm 1 nút bên dưới để trải nghiệm vai trò Khách hàng hoặc Quản trị viên (không cần SQL):
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleQuickDemoLogin('minhanh.sample@example.test', 'CustomerDev@2026!')}
                className="rounded-lg border border-forest/30 bg-white px-3 py-2 text-left font-semibold text-forest hover:bg-sage/40"
              >
                Khách hàng mẫu
                <span className="block text-[11px] font-normal text-charcoal-muted">
                  minhanh.sample@example.test
                </span>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleQuickDemoLogin('admin@auroragrand.test', 'AdminDev@2026!')}
                className="rounded-lg border border-champagne/60 bg-charcoal px-3 py-2 text-left font-semibold text-champagne hover:bg-charcoal-light"
              >
                Quản trị viên (Admin)
                <span className="block text-[11px] font-normal text-ivory/80">
                  admin@auroragrand.test
                </span>
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
