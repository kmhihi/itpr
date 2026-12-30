import { ArrowRightLeft, Check, CreditCard, Eye, LogIn, LogOut as LogOutIcon, Search, XCircle } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { adminService } from '../services/adminService';
import { extractApiErrorMessage } from '../services/apiClient';
import { bookingService } from '../services/bookingService';
import {
  AdminRoomItem,
  BookingRecord,
  BookingStatus,
  PaymentStatus
} from '../types';
import { formatDateTimeVi, formatDateVi, formatVnd, PAYMENT_METHOD_LABEL } from '../utils/formatters';

type PendingAction =
  | { type: 'CONFIRM'; booking: BookingRecord }
  | { type: 'REJECT'; booking: BookingRecord }
  | { type: 'CANCEL'; booking: BookingRecord }
  | { type: 'CHECK_IN'; booking: BookingRecord }
  | { type: 'CHECK_OUT'; booking: BookingRecord };

export function AdminBookingsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [bookingStatus, setBookingStatus] = useState<'' | BookingStatus>('');
  const [paymentStatus, setPaymentStatus] = useState<'' | PaymentStatus>('');
  const [page, setPage] = useState(1);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [allRooms, setAllRooms] = useState<AdminRoomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [submittingAction, setSubmittingAction] = useState(false);

  // Booking Detail modal
  const [detailBooking, setDetailBooking] = useState<BookingRecord | null>(null);

  // Pay at Hotel modal
  const [payModalBooking, setPayModalBooking] = useState<BookingRecord | null>(null);
  const [payNote, setPayNote] = useState('Thu tiền mặt/chuyển khoản tại quầy lễ tân');
  const [submittingPay, setSubmittingPay] = useState(false);

  // Reassign Room modal
  const [reassignBooking, setReassignBooking] = useState<BookingRecord | null>(null);
  const [oldRoomId, setOldRoomId] = useState(0);
  const [newRoomId, setNewRoomId] = useState(0);
  const [reassignReason, setReassignReason] = useState('');
  const [submittingReassign, setSubmittingReassign] = useState(false);
  const [modalError, setModalError] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [res, roomsRes] = await Promise.all([
        adminService.listBookings({
          search: search.trim() || undefined,
          bookingStatus: bookingStatus || undefined,
          paymentStatus: paymentStatus || undefined,
          page,
          limit: 10
        }),
        adminService.listRooms()
      ]);
      setBookings(res.items);
      setTotalPages(Math.max(1, res.meta.totalPages));
      setAllRooms(roomsRes.filter((r) => r.status === 'ACTIVE'));
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải danh sách đơn đặt phòng.'));
    } finally {
      setLoading(false);
    }
  }, [bookingStatus, page, paymentStatus, search]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const executePendingAction = async (reason?: string) => {
    if (!pendingAction) return;
    setSubmittingAction(true);
    setError('');
    try {
      const code = pendingAction.booking.bookingCode;
      if (pendingAction.type === 'CONFIRM') {
        await adminService.confirmBooking(code);
        setFeedback(`Đã xác nhận đơn ${code}.`);
      } else if (pendingAction.type === 'REJECT') {
        await adminService.rejectBooking(code, reason || 'Admin từ chối đơn');
        setFeedback(`Đã từ chối đơn ${code}.`);
      } else if (pendingAction.type === 'CANCEL') {
        await adminService.cancelBooking(code, reason || 'Admin hủy đơn');
        setFeedback(`Đã hủy đơn ${code}.`);
      } else if (pendingAction.type === 'CHECK_IN') {
        await adminService.checkIn(code);
        setFeedback(`Đã ghi nhận Check-in cho đơn ${code}.`);
      } else if (pendingAction.type === 'CHECK_OUT') {
        await adminService.checkOut(code);
        setFeedback(`Đã ghi nhận Check-out cho đơn ${code}.`);
      }
      setPendingAction(null);
      await loadBookings();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Thao tác thất bại.'));
      setPendingAction(null);
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleOpenDetail = async (bookingCode: string) => {
    try {
      const full = await bookingService.getBookingDetail(bookingCode);
      setDetailBooking(full);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải chi tiết đơn đặt phòng.'));
    }
  };

  const handlePayAtHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModalBooking) return;
    setModalError('');
    setSubmittingPay(true);
    try {
      await adminService.recordPayAtHotel({
        bookingCode: payModalBooking.bookingCode,
        amount: Number(payModalBooking.totalAmount),
        note: payNote.trim() || undefined
      });
      setFeedback(`Đã ghi nhận thu tiền tại khách sạn cho đơn ${payModalBooking.bookingCode}.`);
      setPayModalBooking(null);
      await loadBookings();
    } catch (err) {
      setModalError(extractApiErrorMessage(err, 'Không thể ghi nhận thanh toán.'));
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleReassignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignBooking) return;
    setModalError('');
    setSubmittingReassign(true);
    try {
      await adminService.reassignRoom(reassignBooking.bookingCode, {
        oldRoomId,
        newRoomId,
        reason: reassignReason.trim() || undefined
      });
      setFeedback(`Đã đổi phòng thành công cho đơn ${reassignBooking.bookingCode}.`);
      setReassignBooking(null);
      setReassignReason('');
      await loadBookings();
    } catch (err) {
      setModalError(extractApiErrorMessage(err, 'Không thể đổi phòng (có thể phòng mới bị trùng lịch).'));
    } finally {
      setSubmittingReassign(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Điều phối lưu trú
        </span>
        <h1 className="mt-1 text-2xl font-bold text-brown sm:text-3xl">Quản Lý Đặt Phòng</h1>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {/* Search & Filters */}
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            void loadBookings();
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Mã đơn, tên, SĐT, email..."
              className="w-full rounded-lg border border-brown/20 bg-white py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={bookingStatus}
            onChange={(e) => {
              setBookingStatus(e.target.value as '' | BookingStatus);
              setPage(1);
            }}
            className="rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
          >
            <option value="">Tất cả trạng thái đặt phòng</option>
            <option value="PENDING_PAYMENT">Chờ thanh toán</option>
            <option value="PENDING_CONFIRMATION">Chờ xác nhận</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="CHECKED_IN">Đang lưu trú</option>
            <option value="CHECKED_OUT">Đã trả phòng</option>
            <option value="CANCELLED">Đã hủy</option>
            <option value="EXPIRED">Hết hạn</option>
          </select>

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

          <Button type="submit" variant="primary" size="sm">
            Tìm kiếm / Làm mới
          </Button>
        </form>
      </Card>

      {loading ? (
        <LoadingState message="Đang tải danh sách đơn đặt phòng..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadBookings()} />
      ) : bookings.length === 0 ? (
        <EmptyState title="Không tìm thấy đơn đặt phòng nào" />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const roomCodes = b.bookingRooms.map((br) => br.room.roomCode).join(', ');
            const canReassign = ['PENDING_CONFIRMATION', 'CONFIRMED', 'CHECKED_IN'].includes(
              b.bookingStatus
            );
            const canRecordHotelPay =
              b.paymentStatus !== 'SUCCESS' &&
              b.bookingStatus !== 'CANCELLED' &&
              b.bookingStatus !== 'EXPIRED';

            return (
              <Card key={b.id} className="space-y-3">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-bold text-brown">
                        {b.bookingCode}
                      </span>
                      <BookingStatusBadge status={b.bookingStatus} />
                      <PaymentStatusBadge status={b.paymentStatus} />
                    </div>
                    <p className="mt-1 text-sm text-ink">
                      <strong>{b.guestName}</strong> ({b.guestPhone} • {b.guestEmail})
                    </p>
                    <p className="text-xs text-brown-muted">
                      Phòng: <strong className="text-brown">{roomCodes}</strong> •{' '}
                      {formatDateVi(b.checkInDate)} → {formatDateVi(b.checkOutDate)} (
                      {b.nightsCount} đêm) • {PAYMENT_METHOD_LABEL[b.paymentMethod]}
                    </p>
                  </div>

                  <div className="text-left lg:text-right">
                    <span className="text-xs text-brown-muted">Tổng đơn</span>
                    <div className="font-serif text-xl font-bold text-brown">
                      {formatVnd(b.totalAmount)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-brown/10 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleOpenDetail(b.bookingCode)}
                  >
                    <Eye className="h-4 w-4" />
                    Xem chi tiết
                  </Button>
                  {b.bookingStatus === 'PENDING_CONFIRMATION' && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setPendingAction({ type: 'CONFIRM', booking: b })}
                      >
                        <Check className="h-4 w-4" />
                        Xác nhận đơn
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setPendingAction({ type: 'REJECT', booking: b })}
                      >
                        <XCircle className="h-4 w-4" />
                        Từ chối
                      </Button>
                    </>
                  )}

                  {b.bookingStatus === 'CONFIRMED' && (
                    <Button
                      variant="gold"
                      size="sm"
                      onClick={() => setPendingAction({ type: 'CHECK_IN', booking: b })}
                    >
                      <LogIn className="h-4 w-4" />
                      Check-in
                    </Button>
                  )}

                  {b.bookingStatus === 'CHECKED_IN' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setPendingAction({ type: 'CHECK_OUT', booking: b })}
                    >
                      <LogOutIcon className="h-4 w-4" />
                      Check-out
                    </Button>
                  )}

                  {canRecordHotelPay && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setModalError('');
                        setPayModalBooking(b);
                      }}
                    >
                      <CreditCard className="h-4 w-4" />
                      Thu tiền tại quầy
                    </Button>
                  )}

                  {canReassign && b.bookingRooms.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setModalError('');
                        setReassignBooking(b);
                        setOldRoomId(b.bookingRooms[0].roomId);
                        const firstCandidate = allRooms.find(
                          (r) => r.id !== b.bookingRooms[0].roomId
                        );
                        setNewRoomId(firstCandidate?.id ?? 0);
                      }}
                    >
                      <ArrowRightLeft className="h-4 w-4" />
                      Đổi phòng
                    </Button>
                  )}

                  {['PENDING_PAYMENT', 'CONFIRMED'].includes(b.bookingStatus) && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setPendingAction({ type: 'CANCEL', booking: b })}
                    >
                      <XCircle className="h-4 w-4" />
                      Hủy đơn (Admin)
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Trang trước
              </Button>
              <span className="text-xs font-medium text-brown-muted">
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
        </div>
      )}

      {/* Confirm/Reject/Cancel/Check-in/Check-out Dialog */}
      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.type === 'CONFIRM'
            ? `Xác nhận đơn ${pendingAction.booking.bookingCode}`
            : pendingAction?.type === 'REJECT'
              ? `Từ chối đơn ${pendingAction.booking.bookingCode}`
              : pendingAction?.type === 'CANCEL'
                ? `Hủy đơn ${pendingAction.booking.bookingCode}`
                : pendingAction?.type === 'CHECK_IN'
                  ? `Xác nhận khách nhận phòng (${pendingAction.booking.bookingCode})`
                  : `Xác nhận khách trả phòng (${pendingAction?.booking.bookingCode ?? ''})`
        }
        description="Hệ thống sẽ cập nhật trạng thái trong database và ghi nhận nhật ký thao tác (Audit Log)."
        confirmLabel="Xác nhận thực hiện"
        variant={
          pendingAction?.type === 'REJECT' || pendingAction?.type === 'CANCEL'
            ? 'danger'
            : 'primary'
        }
        requireReason={pendingAction?.type === 'REJECT' || pendingAction?.type === 'CANCEL'}
        reasonLabel="Lý do từ chối / hủy đơn"
        isSubmitting={submittingAction}
        onConfirm={(reason) => executePendingAction(reason)}
        onCancel={() => setPendingAction(null)}
      />

      {/* Booking Detail Modal */}
      {detailBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[88vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brown/10 pb-3">
              <div>
                <h3 className="font-serif text-xl font-bold text-brown">
                  Chi tiết đơn {detailBooking.bookingCode}
                </h3>
                <p className="text-xs text-brown-muted">
                  Tạo lúc {formatDateTimeVi(detailBooking.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <BookingStatusBadge status={detailBooking.bookingStatus} />
                <PaymentStatusBadge status={detailBooking.paymentStatus} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl bg-white p-4 text-xs sm:grid-cols-2">
              <div className="space-y-1">
                <p><strong>Khách:</strong> {detailBooking.guestName}</p>
                <p><strong>Email:</strong> {detailBooking.guestEmail}</p>
                <p><strong>SĐT:</strong> {detailBooking.guestPhone}</p>
                <p>
                  <strong>Lưu trú:</strong> {formatDateVi(detailBooking.checkInDate)} →{' '}
                  {formatDateVi(detailBooking.checkOutDate)} ({detailBooking.nightsCount} đêm)
                </p>
                {detailBooking.specialRequests && (
                  <p><strong>Yêu cầu:</strong> {detailBooking.specialRequests}</p>
                )}
              </div>
              <div className="space-y-1">
                <p>Tiền phòng: <strong>{formatVnd(detailBooking.roomSubtotal)}</strong></p>
                <p>Thuế VAT: <strong>{formatVnd(detailBooking.taxAmount)}</strong></p>
                <p>Phí dịch vụ: <strong>{formatVnd(detailBooking.surchargeAmount)}</strong></p>
                <p className="border-t border-brown/10 pt-1 text-sm font-bold text-brown">
                  Tổng tiền: {formatVnd(detailBooking.totalAmount)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-brown">Nhật ký thao tác</h4>
              <div className="mt-2 space-y-1.5 text-xs">
                {(detailBooking.statusLogs ?? []).map((log) => (
                  <div key={log.id} className="rounded-lg border border-brown/10 bg-white px-3 py-2">
                    <div className="flex justify-between font-semibold text-brown">
                      <span>
                        {log.fromBookingStatus ? `${log.fromBookingStatus} → ` : ''}
                        {log.toBookingStatus} ({log.toPaymentStatus})
                      </span>
                      <span className="text-brown-muted">{formatDateTimeVi(log.createdAt)}</span>
                    </div>
                    <p className="text-brown-muted">
                      {log.actorRole} {log.note ? `• ${log.note}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setDetailBooking(null)}>
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pay at Hotel Modal */}
      {payModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handlePayAtHotel(e)}
            className="w-full max-w-md space-y-4 rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-brown">
              Thu tiền tại khách sạn ({payModalBooking.bookingCode})
            </h3>
            {modalError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {modalError}
              </div>
            )}
            <p className="text-sm text-brown">
              Số tiền cần thu đủ: <strong>{formatVnd(payModalBooking.totalAmount)}</strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-brown">Ghi chú giao dịch</label>
              <input
                type="text"
                value={payNote}
                onChange={(e) => setPayNote(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setPayModalBooking(null)}>
                Đóng
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={submittingPay}>
                {submittingPay ? 'Đang lưu...' : 'Xác nhận đã thu tiền'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Reassign Room Modal */}
      {reassignBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleReassignSubmit(e)}
            className="w-full max-w-md space-y-4 rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-brown">
              Đổi phòng trong đơn {reassignBooking.bookingCode}
            </h3>
            {modalError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {modalError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-brown">Phòng hiện tại</label>
              <select
                value={oldRoomId}
                onChange={(e) => setOldRoomId(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              >
                {reassignBooking.bookingRooms.map((br) => (
                  <option key={br.roomId} value={br.roomId}>
                    {br.room.roomCode} ({br.room.roomType.name})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Chuyển sang phòng mới</label>
              <select
                value={newRoomId}
                onChange={(e) => setNewRoomId(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              >
                {allRooms
                  .filter((r) => r.id !== oldRoomId)
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.roomCode} — {r.roomType.name} (Tầng {r.floor})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Lý do đổi phòng</label>
              <input
                type="text"
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                placeholder="VD: Nâng cấp phòng hoặc bảo trì đột xuất"
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setReassignBooking(null)}>
                Đóng
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={submittingReassign}>
                {submittingReassign ? 'Đang kiểm tra khóa & đổi phòng...' : 'Xác nhận đổi phòng'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
