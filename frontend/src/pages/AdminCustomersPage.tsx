import { History, Lock, Search, ShieldCheck, Unlock, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { adminService } from '../services/adminService';
import { extractApiErrorMessage } from '../services/apiClient';
import {
  AdminAccountItem,
  AdminCustomerDetail,
  AdminCustomerItem,
  BookingStatusLogItem,
  UserRole
} from '../types';
import { formatDateTimeVi, formatDateVi, formatVnd } from '../utils/formatters';

export function AdminCustomersPage() {
  const [tab, setTab] = useState<'CUSTOMERS' | 'ACCOUNTS' | 'LOGS'>('CUSTOMERS');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'' | UserRole>('');
  const [page, setPage] = useState(1);

  const [customers, setCustomers] = useState<AdminCustomerItem[]>([]);
  const [accounts, setAccounts] = useState<AdminAccountItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [logs, setLogs] = useState<BookingStatusLogItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomerDetail | null>(null);

  const [accountTarget, setAccountTarget] = useState<AdminAccountItem | null>(null);
  const [togglingAccount, setTogglingAccount] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (tab === 'CUSTOMERS') {
        const res = await adminService.listCustomers({
          search: search.trim() || undefined,
          page,
          limit: 12
        });
        setCustomers(res.items);
        setTotalPages(Math.max(1, res.meta.totalPages));
      } else if (tab === 'ACCOUNTS') {
        const res = await adminService.listAccounts({
          search: search.trim() || undefined,
          role: roleFilter || undefined,
          page,
          limit: 12
        });
        setAccounts(res.items);
        setTotalPages(Math.max(1, res.meta.totalPages));
      } else {
        const res = await adminService.listStatusLogs(100);
        setLogs(res);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải dữ liệu khách hàng & tài khoản.'));
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, search, tab]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCustomerDetail = async (id: number) => {
    try {
      const detail = await adminService.getCustomerDetail(id);
      setSelectedCustomer(detail);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải lịch sử khách hàng.'));
    }
  };

  const handleToggleAccountStatus = async () => {
    if (!accountTarget) return;
    setTogglingAccount(true);
    setError('');
    try {
      const nextActive = !accountTarget.isActive;
      await adminService.updateAccountStatus(accountTarget.id, nextActive);
      setFeedback(
        nextActive
          ? `Đã mở khóa tài khoản ${accountTarget.email}.`
          : `Đã khóa tài khoản ${accountTarget.email}.`
      );
      setAccountTarget(null);
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể thay đổi trạng thái tài khoản.'));
      setAccountTarget(null);
    } finally {
      setTogglingAccount(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
            Hồ sơ khách hàng, phân quyền &amp; Truy vết bảo mật
          </span>
          <h1 className="mt-1 text-2xl font-bold text-brown sm:text-3xl">
            Khách Hàng, Tài Khoản &amp; Nhật Ký
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('CUSTOMERS');
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === 'CUSTOMERS'
                ? 'bg-brown text-cream'
                : 'border border-brown/20 bg-white text-brown hover:bg-beige'
            }`}
          >
            <Users className="h-4 w-4" />
            Khách hàng
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('ACCOUNTS');
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === 'ACCOUNTS'
                ? 'bg-brown text-cream'
                : 'border border-brown/20 bg-white text-brown hover:bg-beige'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Tài khoản &amp; Quyền
          </button>
          <button
            type="button"
            onClick={() => setTab('LOGS')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === 'LOGS'
                ? 'bg-brown text-cream'
                : 'border border-brown/20 bg-white text-brown hover:bg-beige'
            }`}
          >
            <History className="h-4 w-4" />
            Nhật ký trạng thái
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {(tab === 'CUSTOMERS' || tab === 'ACCOUNTS') && (
        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              void loadData();
            }}
            className="flex flex-wrap gap-3"
          >
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo họ tên, email, số điện thoại..."
                className="w-full rounded-lg border border-brown/20 bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
            {tab === 'ACCOUNTS' && (
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value as '' | UserRole);
                  setPage(1);
                }}
                className="rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              >
                <option value="">Tất cả vai trò</option>
                <option value="CUSTOMER">CUSTOMER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            )}
            <Button type="submit" variant="primary" size="sm">
              Tìm kiếm
            </Button>
          </form>
        </Card>
      )}

      {loading ? (
        <LoadingState message="Đang tải dữ liệu..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadData()} />
      ) : tab === 'CUSTOMERS' ? (
        customers.length === 0 ? (
          <EmptyState title="Không tìm thấy khách hàng nào" />
        ) : (
          <Card className="overflow-x-auto p-0">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-brown/15 bg-beige/60 text-xs uppercase text-brown-muted">
                  <th className="px-4 py-3">Mã KH</th>
                  <th className="px-4 py-3">Họ và tên</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Số điện thoại</th>
                  <th className="px-4 py-3">Số đơn đặt</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                  <th className="px-4 py-3 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brown/10">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-mono text-xs text-brown-muted">KH-{c.id}</td>
                    <td className="px-4 py-3 font-semibold text-brown">{c.fullName}</td>
                    <td className="px-4 py-3 text-xs">{c.email}</td>
                    <td className="px-4 py-3 text-xs">{c.phone || '—'}</td>
                    <td className="px-4 py-3 font-medium">{c._count.bookings}</td>
                    <td className="px-4 py-3 text-xs text-brown-muted">
                      {formatDateVi(c.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => void openCustomerDetail(c.id)}>
                        Xem lịch sử
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 border-t border-brown/10 py-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Trang trước
                </Button>
                <span className="text-xs text-brown-muted">
                  Trang {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Trang sau
                </Button>
              </div>
            )}
          </Card>
        )
      ) : tab === 'ACCOUNTS' ? (
        accounts.length === 0 ? (
          <EmptyState title="Không tìm thấy tài khoản nào" />
        ) : (
          <Card className="overflow-x-auto p-0">
            <div className="border-b border-brown/10 bg-cream/70 px-4 py-2.5 text-xs text-brown-muted">
              Chính sách bảo mật: Không hiển thị mật khẩu; người dùng không thể tự cấp quyền ADMIN; tài khoản ADMIN được bảo vệ khỏi thao tác khóa ngang cấp.
            </div>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-brown/15 bg-beige/60 text-xs uppercase text-brown-muted">
                  <th className="px-4 py-3">ID / Họ tên</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Bảo mật đăng nhập</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brown/10">
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-brown-muted">#{acc.id}</span>{' '}
                      <span className="font-semibold text-brown">{acc.fullName}</span>
                    </td>
                    <td className="px-4 py-3 text-xs">{acc.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          acc.role === 'ADMIN'
                            ? 'bg-brown text-gold'
                            : 'bg-beige text-brown'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          acc.isActive
                            ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                            : 'border-red-300 bg-red-100 text-red-900'
                        }`}
                      >
                        {acc.isActive ? 'Đang hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-brown-muted">
                      Sai MK: {acc.failedLoginAttempts}
                      {acc.lockedUntil && ` • Tạm khóa tới ${formatDateTimeVi(acc.lockedUntil)}`}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {acc.role === 'ADMIN' ? (
                        <span className="text-xs text-brown-muted">Quản trị viên (Được bảo vệ)</span>
                      ) : (
                        <Button
                          variant={acc.isActive ? 'danger' : 'primary'}
                          size="sm"
                          onClick={() => setAccountTarget(acc)}
                        >
                          {acc.isActive ? (
                            <>
                              <Lock className="h-3.5 w-3.5" />
                              Khóa
                            </>
                          ) : (
                            <>
                              <Unlock className="h-3.5 w-3.5" />
                              Mở khóa
                            </>
                          )}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 border-t border-brown/10 py-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Trang trước
                </Button>
                <span className="text-xs text-brown-muted">
                  Trang {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Trang sau
                </Button>
              </div>
            )}
          </Card>
        )
      ) : logs.length === 0 ? (
        <EmptyState title="Chưa có nhật ký thay đổi trạng thái" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-brown/15 bg-beige/60 uppercase text-brown-muted">
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Mã đơn</th>
                <th className="px-4 py-3">Trạng thái đơn</th>
                <th className="px-4 py-3">Trạng thái thanh toán</th>
                <th className="px-4 py-3">Tác nhân</th>
                <th className="px-4 py-3">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brown/10">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 text-brown-muted">
                    {formatDateTimeVi(log.createdAt)}
                  </td>
                  <td className="px-4 py-2.5 font-mono font-bold text-brown">
                    {log.booking?.bookingCode}
                  </td>
                  <td className="px-4 py-2.5">
                    {log.fromBookingStatus ? `${log.fromBookingStatus} → ` : ''}
                    <strong>{log.toBookingStatus}</strong>
                  </td>
                  <td className="px-4 py-2.5">
                    {log.fromPaymentStatus ? `${log.fromPaymentStatus} → ` : ''}
                    <strong>{log.toPaymentStatus}</strong>
                  </td>
                  <td className="px-4 py-2.5">
                    {log.actorRole}
                    {log.actor ? ` (${log.actor.fullName})` : ''}
                  </td>
                  <td className="px-4 py-2.5 text-brown-muted">{log.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl">
            <h3 className="font-serif text-xl font-bold text-brown">
              Hồ sơ khách hàng KH-{selectedCustomer.id}: {selectedCustomer.fullName}
            </h3>
            <p className="mt-1 text-xs text-brown-muted">
              {selectedCustomer.email} • {selectedCustomer.phone || 'Chưa có SĐT'}
            </p>

            <h4 className="mt-5 text-sm font-bold text-brown">
              Lịch sử đặt phòng ({selectedCustomer.bookings.length} đơn)
            </h4>
            <div className="mt-3 space-y-2.5">
              {selectedCustomer.bookings.length === 0 ? (
                <p className="text-xs text-brown-muted">Khách hàng chưa có đơn đặt nào.</p>
              ) : (
                selectedCustomer.bookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brown/10 bg-white p-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-brown">{b.bookingCode}</span>
                      <p className="mt-0.5 text-brown-muted">
                        Phòng {b.bookingRooms.map((br) => br.room.roomCode).join(', ')} •{' '}
                        {formatDateVi(b.checkInDate)} → {formatDateVi(b.checkOutDate)}
                      </p>
                      <div className="mt-1 flex gap-1.5">
                        <BookingStatusBadge status={b.bookingStatus} />
                        <PaymentStatusBadge status={b.paymentStatus} />
                      </div>
                    </div>
                    <span className="font-serif text-sm font-bold text-brown">
                      {formatVnd(b.totalAmount)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setSelectedCustomer(null)}>
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(accountTarget)}
        title={
          accountTarget?.isActive
            ? `Khóa tài khoản ${accountTarget.email}`
            : `Mở khóa tài khoản ${accountTarget?.email ?? ''}`
        }
        description={
          accountTarget?.isActive
            ? 'Tài khoản bị khóa sẽ không thể đăng nhập hoặc thực hiện giao dịch mới.'
            : 'Tài khoản sẽ được kích hoạt lại và đặt lại bộ đếm đăng nhập sai.'
        }
        confirmLabel={accountTarget?.isActive ? 'Xác nhận khóa' : 'Xác nhận mở khóa'}
        variant={accountTarget?.isActive ? 'danger' : 'primary'}
        isSubmitting={togglingAccount}
        onConfirm={() => handleToggleAccountStatus()}
        onCancel={() => setAccountTarget(null)}
      />
    </div>
  );
}
