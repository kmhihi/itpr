import { ArrowLeft, CreditCard, MessageSquarePlus, Star, XCircle } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { bookingService } from '../services/bookingService';
import { BookingRecord, BookingStatus } from '../types';
import {
  formatDateTimeVi,
  formatDateVi,
  formatVnd,
  PAYMENT_METHOD_LABEL,
  resolveImageUrl
} from '../utils/formatters';

const CANCELLABLE_STATUSES: BookingStatus[] = [
  'PENDING_PAYMENT',
  'PENDING_CONFIRMATION',
  'CONFIRMED'
];

export function BookingDetailPage() {
  const { code } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!code) return;
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.getBookingDetail(code);
      setBooking(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải thông tin đơn đặt phòng.'));
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handlePayWithVnpay = async () => {
    if (!booking) return;
    setActionError('');
    setPaying(true);
    try {
      const res = await bookingService.createVnpayUrl(booking.bookingCode);
      if (res.mode === 'SANDBOX_SIMULATOR') {
        const parsed = new URL(res.paymentUrl);
        navigate(`${parsed.pathname}${parsed.search}`);
      } else {
        window.location.href = res.paymentUrl;
      }
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Không thể khởi tạo liên kết thanh toán VNPay.'));
    } finally {
      setPaying(false);
    }
  };

  const handleConfirmCancel = async (reason?: string) => {
    if (!booking) return;
    setCancelling(true);
    setActionError('');
    try {
      await bookingService.cancelMyBooking(booking.bookingCode, reason);
      setFeedback('Đơn đặt phòng đã được hủy thành công.');
      setCancelModalOpen(false);
      await loadDetail();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Không thể hủy đơn đặt phòng.'));
      setCancelModalOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setActionError('');
    setSubmittingReview(true);
    try {
      await bookingService.submitReview(booking.bookingCode, {
        rating,
        comment: comment.trim()
      });
      setFeedback('Cảm ơn bạn đã gửi đánh giá sau lưu trú.');
      setComment('');
      await loadDetail();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Không thể gửi đánh giá.'));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingState message="Đang tải chi tiết đơn đặt phòng..." />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <ErrorState message={error || 'Không tìm thấy đơn đặt phòng.'} onRetry={() => void loadDetail()} />
      </div>
    );
  }

  const canPayVnpay =
    booking.paymentMethod === 'VNPAY' &&
    booking.bookingStatus === 'PENDING_PAYMENT' &&
    (!booking.holdExpiresAt || new Date(booking.holdExpiresAt).getTime() > Date.now());
  const canCancel = CANCELLABLE_STATUSES.includes(booking.bookingStatus);
  const canReview = booking.bookingStatus === 'CHECKED_OUT' && !booking.review;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/my-bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brown hover:text-gold-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách đơn
      </Link>

      {searchParams.get('created') === '1' && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Đặt phòng thành công! Bộ phận lễ tân sẽ kiểm tra và gửi email xác nhận cho bạn.
        </div>
      )}

      {searchParams.get('vnpayPending') === '1' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Đơn đặt phòng đã được giữ chỗ (PENDING_PAYMENT). Cổng thanh toán VNPay hiện chưa được cấu hình khóa sandbox trên máy chủ này.
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {actionError}
        </div>
      )}

      <Card>
        <div className="flex flex-col justify-between gap-4 border-b border-brown/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              Mã đơn đặt phòng
            </span>
            <h1 className="mt-1 font-mono text-2xl font-bold text-brown">{booking.bookingCode}</h1>
            <p className="mt-1 text-xs text-brown-muted">
              Tạo lúc: {formatDateTimeVi(booking.createdAt)} • Chấp nhận chính sách:{' '}
              {formatDateTimeVi(booking.policyAcceptedAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.bookingStatus} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        {booking.holdExpiresAt && booking.bookingStatus === 'PENDING_PAYMENT' && (
          <div className="mt-4 rounded-lg border border-purple-200 bg-purple-50 px-4 py-2.5 text-xs text-purple-900">
            Hạn giữ chỗ thanh toán VNPay đến: <strong>{formatDateTimeVi(booking.holdExpiresAt)}</strong>.
            Quá thời hạn này hệ thống sẽ tự động giải phóng phòng.
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2 text-sm">
            <h2 className="font-serif text-base font-bold text-brown">Thông tin khách &amp; lưu trú</h2>
            <p><span className="text-brown-muted">Khách lưu trú:</span> {booking.guestName}</p>
            <p><span className="text-brown-muted">Email:</span> {booking.guestEmail}</p>
            <p><span className="text-brown-muted">Điện thoại:</span> {booking.guestPhone}</p>
            <p>
              <span className="text-brown-muted">Ngày nhận / trả phòng:</span>{' '}
              <strong>{formatDateVi(booking.checkInDate)}</strong> →{' '}
              <strong>{formatDateVi(booking.checkOutDate)}</strong> ({booking.nightsCount} đêm)
            </p>
            <p>
              <span className="text-brown-muted">Số khách:</span> {booking.adultsCount} người lớn,{' '}
              {booking.childrenCount} trẻ em
            </p>
            {booking.specialRequests && (
              <p><span className="text-brown-muted">Yêu cầu đặc biệt:</span> {booking.specialRequests}</p>
            )}
            {booking.cancellationReason && (
              <p className="text-red-800">
                <span className="font-semibold">Lý do hủy:</span> {booking.cancellationReason}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-brown/10 bg-cream p-4 text-sm">
            <h2 className="font-serif text-base font-bold text-brown">Chi tiết giá minh bạch</h2>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-brown-muted">
                <span>Tiền phòng ({booking.nightsCount} đêm)</span>
                <span>{formatVnd(booking.roomSubtotal)}</span>
              </div>
              <div className="flex justify-between text-brown-muted">
                <span>Thuế VAT</span>
                <span>{formatVnd(booking.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-brown-muted">
                <span>Phí dịch vụ</span>
                <span>{formatVnd(booking.surchargeAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-brown/15 pt-2 text-base font-bold text-brown">
                <span>Tổng cộng</span>
                <span>{formatVnd(booking.totalAmount)}</span>
              </div>
              <p className="pt-1 text-xs text-brown-muted">
                Phương thức: {PAYMENT_METHOD_LABEL[booking.paymentMethod]}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {canPayVnpay && (
            <Button variant="gold" size="sm" disabled={paying} onClick={() => void handlePayWithVnpay()}>
              <CreditCard className="h-4 w-4" />
              {paying ? 'Đang tạo link VNPay...' : 'Thanh toán qua VNPay'}
            </Button>
          )}
          {canCancel && (
            <Button variant="danger" size="sm" onClick={() => setCancelModalOpen(true)}>
              <XCircle className="h-4 w-4" />
              Hủy đặt phòng
            </Button>
          )}
        </div>
      </Card>

      {/* Booked Rooms */}
      <Card>
        <h2 className="text-lg font-bold text-brown">Danh sách phòng đã đặt</h2>
        <IllustrativeNotice className="mt-3" />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {booking.bookingRooms.map((br) => {
            const img = br.room.roomType.roomImages?.[0];
            return (
              <div
                key={br.id}
                className="flex items-center gap-4 rounded-xl border border-brown/10 bg-cream/50 p-3"
              >
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-beige">
                  {img ? (
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt={`Ảnh minh họa ${br.room.roomCode}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] text-brown-muted">
                      Ảnh minh họa
                    </div>
                  )}
                </div>
                <div className="text-sm">
                  <p className="font-bold text-brown">
                    Phòng {br.room.roomCode} — {br.room.roomType.name}
                  </p>
                  <p className="text-xs text-brown-muted">Tầng {br.room.floor}</p>
                  <p className="mt-1 text-xs font-medium text-brown">
                    {formatVnd(br.pricePerNight)}/đêm • Tạm tính: {formatVnd(br.subtotal)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Verified Review Section */}
      {booking.bookingStatus === 'CHECKED_OUT' && (
        <Card>
          <div className="flex items-center gap-2 text-brown">
            <MessageSquarePlus className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Đánh giá kỳ lưu trú của bạn</h2>
          </div>
          {booking.review ? (
            <div className="mt-3 rounded-xl border border-brown/10 bg-cream p-4">
              <div className="flex items-center gap-1 text-sm font-semibold text-gold-dark">
                <Star className="h-4 w-4 fill-gold text-gold-dark" />
                {booking.review.rating}/5 sao
              </div>
              <p className="mt-2 text-sm text-ink">{booking.review.comment}</p>
            </div>
          ) : canReview ? (
            <form onSubmit={(e) => void handleSubmitReview(e)} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-brown">Số sao đánh giá</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="mt-1 rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((s) => (
                    <option key={s} value={s}>
                      {s} sao
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Nhận xét thực tế</label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm lưu trú của bạn..."
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <Button type="submit" variant="primary" size="sm" disabled={submittingReview}>
                {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá xác thực'}
              </Button>
            </form>
          ) : null}
        </Card>
      )}

      {/* Payments & Audit Trail */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <h2 className="text-base font-bold text-brown">Lịch sử giao dịch thanh toán</h2>
          <div className="mt-3 space-y-2.5 text-xs">
            {booking.payments.map((p) => (
              <div key={p.id} className="rounded-lg border border-brown/10 bg-cream/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-brown">{p.transactionRef}</span>
                  <PaymentStatusBadge status={p.paymentStatus} />
                </div>
                <p className="mt-1 text-brown">
                  Số tiền: <strong>{formatVnd(p.amount)}</strong>
                  {Number(p.refundedAmount) > 0 && ` • Đã hoàn: ${formatVnd(p.refundedAmount)}`}
                </p>
                {p.note && <p className="mt-0.5 text-brown-muted">{p.note}</p>}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-brown">Nhật ký trạng thái đơn</h2>
          <div className="mt-3 space-y-2.5 text-xs">
            {(booking.statusLogs ?? []).map((log) => (
              <div key={log.id} className="rounded-lg border border-brown/10 bg-cream/60 p-3">
                <div className="flex justify-between text-brown">
                  <span className="font-semibold">
                    {log.fromBookingStatus ? `${log.fromBookingStatus} → ` : ''}
                    {log.toBookingStatus}
                  </span>
                  <span className="text-brown-muted">{formatDateTimeVi(log.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-brown-muted">
                  Tác nhân: {log.actorRole} {log.note ? `• ${log.note}` : ''}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={cancelModalOpen}
        title={`Xác nhận hủy đơn ${booking.bookingCode}`}
        description="Hệ thống áp dụng chính sách hoàn tiền theo thời điểm hủy trước giờ nhận phòng 14:00."
        confirmLabel="Xác nhận hủy"
        requireReason
        reasonLabel="Lý do hủy"
        isSubmitting={cancelling}
        onConfirm={(reason) => handleConfirmCancel(reason)}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
}
