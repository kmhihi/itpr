import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';
import { Button } from './Button';
import { Card } from './Card';
import { LoadingState } from './StatusStates';

export function ProtectedRoute({
  children,
  requiredRole
}: {
  children: React.ReactNode;
  requiredRole?: UserRole;
}) {
  const { user, isAuthenticated, isAuthReady } = useAuth();
  const location = useLocation();

  if (!isAuthReady) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <LoadingState message="Đang xác thực phiên đăng nhập..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card className="text-center">
          <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-red-700" />
          <h1 className="text-xl font-bold text-brown">Không có quyền truy cập</h1>
          <p className="mt-2 text-sm text-brown-muted">
            Khu vực này chỉ dành cho tài khoản quản trị viên (ADMIN).
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/">
              <Button variant="primary">Về trang chủ</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
