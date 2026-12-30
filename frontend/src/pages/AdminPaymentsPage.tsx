import { CheckCircle2, Eye, RotateCcw, Search } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { adminService } from '../services/adminService';
import { extractApiErrorMessage } from '../services/apiClient';
import { PaymentMethod, PaymentRecord, PaymentStatus } from '../types';
import { formatDateTimeVi, formatVnd, PAYMENT_METHOD_LABEL } from '../utils/formatters';

export function AdminPaymentsPage() {
  const [search, setSearch] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'' | PaymentStatus>('');
  const [paymentMethod, setPaymentMethod] = useState<'' | PaymentMethod>('');
  const [page, setPage] = useState(1);

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Detail Modal
  const [detailTarget, setDetailTarget] = useState<PaymentRecord | null>(null);

  // Pay-at-hotel cash modal
  const [cashTarget, setCashTarget] = useState<PaymentRecord | null>(null);
  const [cashNote, setCashNote] = useState('Thu tiền mặt/chuyển khoản tại quầy lễ tân');
  const [cashError, setCashError] = useState('');
  const [submittingCash, setSubmittingCash] = useState(false);

  // Refund Modal
  const [refundTarget, setRefundTarget] = useState<PaymentRecord | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundError, setRefundError] = useState('');
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listPayments({
        search: search.trim() || undefined,
        paymentStatus: paymentStatus || undefined,
        paymentMethod: paymentMethod || undefined,
        page,
        limit: 12
      });
      setPayments(res.items);
      setTotalPages(Math.max(1, res.meta.totalPages));
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải danh sách giao dịch thanh toán.'));
    } finally {
      setLoading(false);
    }
  }, [page, paymentMethod, paymentStatus, search]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const handleRecordCash = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashTarget?.booking) return;
    setCashError('');
    setSubmittingCash(true);
    try {
      await adminService.recordPayAtHotel({
        bookingCode: cashTarget.booking.bookingCode,
        amount: Number(cashTarget.booking.totalAmount ?? cashTarget.amount),
        note: cashNote.trim() || undefined
      });
      setFeedback(
        `Đã ghi nhận thu tiền tại khách sạn cho đơn ${cashTarget.booking.bookingCode}.`
      );
      setCashTarget(null);
      await loadPayments();
    } catch (err) {
      setCashError(extractApiErrorMessage(err, 'Không thể ghi nhận thanh toán tiền mặt.'));
    } finally {
      setSubmittingCash(false);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget) return;
    setRefundError('');
    setSubmittingRefund(true);
    try {
      await adminService.refundPayment(refundTarget.id, {
        refundAmount: Number(refundAmount),
        reason: refundReason.trim()
      });
      setFeedback(`Đã hoàn tiền thành công cho giao dịch ${refundTarget.transactionRef}.`);
      setRefundTarget(null);
      setRefundReason('');
      await loadPayments();
    } catch (err) {
      setRefundError(extractApiErrorMessage(err, 'Không thể thực hiện hoàn tiền.'));
    } finally {
      setSubmittingRefund(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Đối soát tài chính minh bạch
        </span>
        <h1 className="mt-1 text-2xl font-bold text-brown sm:text-3xl">
          Quản Lý Thanh Toán &amp; Hoàn Tiền
        </h1>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            void loadPayments();
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Mã booking, mã giao dịch, tên khách..."
              className="w-full rounded-lg border border-brown/20 bg-white py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value as '' | PaymentStatus);
              setPage(1);
            }}
            className="rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
          >
            <option value="">Tất cả trạng thái thanh toán</option>
            <option value="UNPAID">Chưa thanh toán</option>
            <option value="PENDING">Đang xử lý</option>
            <option value="SUCCESS">Đã thanh toán</option>
            <option value="FAILED">Thất bại</option>
            <option value="REFUNDED">Đã hoàn tiền</option>
            <option value="PARTIALLY_REFUNDED">Hoàn một phần</option>
          </select>

          <select
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value as '' | PaymentMethod);
              setPage(1);
            }}
            className="rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
          >
            <option value="">Tất cả phương thức</option>
            <option value="VNPAY">VNPay</option>
            <option value="PAY_AT_HOTEL">Tại khách sạn</option>
          </select>

          <Button type="submit" variant="primary" size="sm">
            Tìm kiếm / Lọc
          </Button>
        </form>
      </Card>

      {loading ? (
        <LoadingState message="Đang tải sổ cái thanh toán..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadPayments()} />
      ) : payments.length === 0 ? (
        <EmptyState title="Chưa có giao dịch nào khớp bộ lọc" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-brown/15 bg-beige/60 text-xs uppercase text-brown-muted">
                <th className="px-4 py-3">Mã giao dịch</th>
                <th className="px-4 py-3">Đơn đặt / Khách</th>
                <th className="px-4 py-3">Phương thức</th>
                <th className="px-4 py-3">Số tiền / Hoàn</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brown/10">
              {payments.map((p) => {
                const maxRefundable = Number(p.amount) - Number(p.refundedAmount);
                const canRefund =
                  (p.paymentStatus === 'SUCCESS' || p.paymentStatus === 'PARTIALLY_REFUNDED') &&
                  maxRefundable > 0;
                const canRecordCash =
                  p.paymentStatus === 'UNPAID' &&
                  p.booking &&
                  p.booking.bookingStatus !== 'CANCELLED' &&
                  p.booking.bookingStatus !== 'EXPIRED';

                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brown">
                      {p.transactionRef}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-bold text-brown">
                        {p.booking?.bookingCode}
                      </div>
                      <div className="text-xs text-brown-muted">{p.booking?.guestName}</div>
                      {p.booking && (
                        <div className="mt-1">
                          <BookingStatusBadge status={p.booking.bookingStatus} />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">{PAYMENT_METHOD_LABEL[p.paymentMethod]}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-brown">{formatVnd(p.amount)}</div>
                      {Number(p.refundedAmount) > 0 && (
                        <div className="text-xs text-blue-800">
                          Đã hoàn: {formatVnd(p.refundedAmount)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={p.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs text-brown-muted">
                      {formatDateTimeVi(p.paidAt || p.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDetailTarget(p)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Chi tiết
                        </Button>
                        {canRecordCash && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              setCashTarget(p);
                              setCashError('');
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Thu tiền
                          </Button>
                        )}
                        {canRefund && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setRefundTarget(p);
                              setRefundAmount(String(maxRefundable));
                              setRefundReason('');
                              setRefundError('');
                            }}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Hoàn tiền
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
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
      )}

      {/* Transaction Detail & History Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl">
            <h3 className="font-serif text-xl font-bold text-brown">
              Chi tiết giao dịch {detailTarget.transactionRef}
            </h3>
            <div className="mt-4 space-y-2 rounded-xl border border-brown/10 bg-white p-4 text-xs">
              <p>
                <strong>Mã booking:</strong> {detailTarget.booking?.bookingCode} (
                {detailTarget.booking?.guestName})
              </p>
              <p>
                <strong>Phương thức:</strong> {PAYMENT_METHOD_LABEL[detailTarget.paymentMethod]}
              </p>
              <p>
                <strong>Số tiền:</strong> {formatVnd(detailTarget.amount)} •{' '}
                <strong>Đã hoàn:</strong> {formatVnd(detailTarget.refundedAmount)}
              </p>
              <p>
                <strong>Mã cổng thanh toán:</strong> {detailTarget.gatewayTransactionNo || '—'} •{' '}
                <strong>Mã phản hồi:</strong> {detailTarget.gatewayResponseCode || '—'}
              </p>
              <p>
                <strong>Chữ ký xác thực:</strong>{' '}
                {detailTarget.signatureVerified ? 'Đã xác minh' : 'Chưa / Giao dịch tại quầy'}
              </p>
              {detailTarget.recorder && (
                <p>
                  <strong>Nhân viên ghi nhận:</strong> {detailTarget.recorder.fullName}
                </p>
              )}
              <p>
                <strong>Ghi chú:</strong> {detailTarget.note || '—'}
              </p>
            </div>

            <h4 className="mt-4 text-sm font-bold text-brown">Lịch sử thay đổi trạng thái đơn</h4>
            <div className="mt-2 space-y-2">
              {(detailTarget.booking?.statusLogs ?? []).length === 0 ? (
                <p className="text-xs text-brown-muted">Không có log ghi nhận.</p>
              ) : (
                detailTarget.booking?.statusLogs?.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg border border-brown/10 bg-white p-2.5 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-brown">
                      <span>
                        {log.fromPaymentStatus ? `${log.fromPaymentStatus} → ` : ''}
                        {log.toPaymentStatus} ({log.toBookingStatus})
                      </span>
                      <span className="text-brown-muted">{formatDateTimeVi(log.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-brown-muted">
                      Tác nhân: {log.actorRole} {log.note ? `• ${log.note}` : ''}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setDetailTarget(null)}>
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pay-at-hotel cash confirm modal */}
      {cashTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleRecordCash(e)}
            className="w-full max-w-md space-y-4 rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-brown">
              Ghi nhận thu tiền tại khách sạn ({cashTarget.booking?.bookingCode})
            </h3>
            {cashError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {cashError}
              </div>
            )}
            <p className="text-sm text-brown">
              Số tiền thu đủ:{' '}
              <strong>
                {formatVnd(cashTarget.booking?.totalAmount ?? cashTarget.amount)}
              </strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-brown">Ghi chú thu ngân</label>
              <input
                type="text"
                value={cashNote}
                onChange={(e) => setCashNote(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setCashTarget(null)}>
                Đóng
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={submittingCash}>
                {submittingCash ? 'Đang ghi nhận...' : 'Xác nhận đã thu tiền'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Refund Modal */}
      {refundTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleRefundSubmit(e)}
            className="w-full max-w-md space-y-4 rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-brown">
              Hoàn tiền giao dịch {refundTarget.transactionRef}
            </h3>
            {refundError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {refundError}
              </div>
            )}
            <p className="text-xs text-brown-muted">
              Tối đa có thể hoàn:{' '}
              <strong>
                {formatVnd(Number(refundTarget.amount) - Number(refundTarget.refundedAmount))}
              </strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-brown">Số tiền hoàn (VND)</label>
              <input
                type="number"
                required
                min={1000}
                max={Number(refundTarget.amount) - Number(refundTarget.refundedAmount)}
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Lý do hoàn tiền</label>
              <textarea
                rows={2}
                required
                minLength={3}
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="VD: Khách hủy trước 48h theo chính sách"
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setRefundTarget(null)}>
                Đóng
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={submittingRefund}>
                {submittingRefund ? 'Đang xử lý...' : 'Xác nhận hoàn tiền'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
