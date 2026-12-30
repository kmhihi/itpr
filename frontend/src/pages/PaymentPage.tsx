import { ArrowLeft, CheckCircle2, Clock, CreditCard, Hotel, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { bookingService } from '../services/bookingService';
import { BookingRecord } from '../types';
import {
  formatDateTimeVi,
  formatDateVi,
  formatVnd,
  PAYMENT_METHOD_LABEL
} from '../utils/formatters';

export function PaymentPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [initiating, setInitiating] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadBooking = useCallback(async () => {
    if (!code) return;
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.getBookingDetail(code);
      setBooking(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải thông tin thanh toán đơn đặt phòng.'));
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  const handleLaunchVnpay = async () => {
    if (!booking) return;
    setActionError('');
    setInitiating(true);
    try {
      const res = await bookingService.createVnpayUrl(booking.bookingCode);
      if (res.mode === 'SANDBOX_SIMULATOR') {
        const parsed = new URL(res.paymentUrl);
        navigate(`${parsed.pathname}${parsed.search}`);
      } else {
        window.location.href = res.paymentUrl;
      }
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Không thể khởi tạo cổng thanh toán VNPay.'));
    } finally {
      setInitiating(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <LoadingState message="Đang tải thông tin thanh toán..." />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          message={error || 'Không tìm thấy đơn đặt phòng.'}
          onRetry={() => void loadBooking()}
        />
      </div>
    );
  }

  const isExpired =
    booking.bookingStatus === 'EXPIRED' ||
    (booking.bookingStatus === 'PENDING_PAYMENT' &&
      Boolean(booking.holdExpiresAt) &&
      new Date(booking.holdExpiresAt!).getTime() <= Date.now());

  const canPayOnline =
    booking.paymentMethod === 'VNPAY' &&
    booking.bookingStatus === 'PENDING_PAYMENT' &&
    !isExpired;

  const latestPayment = booking.payments[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/bookings/${booking.bookingCode}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brown hover:text-gold-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Xem chi tiết đơn {booking.bookingCode}
      </Link>

      <Card className="border-gold/40">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brown/10 pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              Thông tin thanh toán đơn đặt phòng
            </span>
            <h1 className="mt-1 font-mono text-2xl font-bold text-brown">{booking.bookingCode}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <BookingStatusBadge status={booking.bookingStatus} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        {/* All 8 required summary items */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-cream p-4 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-brown-muted">Mã booking</span>
            <p className="font-mono font-bold text-brown">{booking.bookingCode}</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Thông tin phòng</span>
            <p className="font-semibold text-brown">
              {booking.bookingRooms
                .map((br) => `${br.room.roomCode} (${br.room.roomType.name})`)
                .join(', ')}
            </p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Ngày nhận / trả phòng</span>
            <p className="font-medium text-brown">
              {formatDateVi(booking.checkInDate)} → {formatDateVi(booking.checkOutDate)}
            </p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Số đêm</span>
            <p className="font-medium text-brown">{booking.nightsCount} đêm</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Phương thức thanh toán</span>
            <p className="font-medium text-brown">{PAYMENT_METHOD_LABEL[booking.paymentMethod]}</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Tổng thanh toán (gồm thuế &amp; phí)</span>
            <p className="font-serif text-xl font-bold text-brown">
              {formatVnd(booking.totalAmount)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-brown/10 bg-beige/40 p-4 text-xs text-brown-muted space-y-1">
          <div className="flex justify-between">
            <span>Tiền phòng tạm tính:</span>
            <strong className="text-brown">{formatVnd(booking.roomSubtotal)}</strong>
          </div>
          <div className="flex justify-between">
            <span>Thuế VAT:</span>
            <strong className="text-brown">{formatVnd(booking.taxAmount)}</strong>
          </div>
          <div className="flex justify-between">
            <span>Phí dịch vụ:</span>
            <strong className="text-brown">{formatVnd(booking.surchargeAmount)}</strong>
          </div>
          {latestPayment && (
            <div className="flex justify-between border-t border-brown/10 pt-1.5">
              <span>Mã giao dịch gần nhất:</span>
              <span className="font-mono text-brown">{latestPayment.transactionRef}</span>
            </div>
          )}
        </div>

        {booking.paymentMethod === 'PAY_AT_HOTEL' && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <Hotel className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">Đơn thanh toán tại khách sạn đã được ghi nhận</p>
              <p className="mt-1 text-xs">
                Trạng thái thanh toán hiện tại là <strong>Chưa thanh toán (UNPAID)</strong>. Lễ tân
                sẽ xác nhận đơn và ghi nhận thanh toán khi bạn làm thủ tục nhận phòng trực tiếp tại
                quầy.
              </p>
            </div>
          </div>
        )}

        {booking.paymentMethod === 'VNPAY' && booking.paymentStatus === 'SUCCESS' && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">Thanh toán đã được xác thực thành công</p>
              <p className="mt-1 text-xs">
                Cảm ơn bạn đã hoàn tất thanh toán. Phòng đã được xác nhận chắc chắn.
              </p>
            </div>
          </div>
        )}

        {booking.paymentMethod === 'VNPAY' && booking.bookingStatus === 'PENDING_PAYMENT' && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4 text-xs text-purple-900">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-purple-700" />
            <div>
              <p className="font-semibold">
                {isExpired
                  ? 'Đã hết thời gian giữ chỗ thanh toán'
                  : `Đang giữ chỗ thanh toán đến ${formatDateTimeVi(booking.holdExpiresAt)}`}
              </p>
              <p className="mt-1">
                Trạng thái chỉ chuyển sang Đã thanh toán sau khi máy chủ xác minh chữ ký callback
                IPN hợp lệ từ cổng thanh toán.
              </p>
            </div>
          </div>
        )}

        {actionError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            {actionError}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs text-brown-muted">
            <ShieldCheck className="h-4 w-4 text-gold-dark" />
            Không lưu trữ số thẻ ngân hàng hoặc mã CVV trên hệ thống khách sạn.
          </p>

          <div className="flex flex-wrap gap-2">
            {canPayOnline && (
              <Button
                variant="gold"
                size="sm"
                disabled={initiating}
                onClick={() => void handleLaunchVnpay()}
              >
                <CreditCard className="h-4 w-4" />
                {initiating ? 'Đang chuyển cổng thanh toán...' : 'Tiến hành thanh toán VNPay'}
              </Button>
            )}
            <Link to={`/bookings/${booking.bookingCode}`}>
              <Button variant="primary" size="sm">
                Quản lý đơn đặt phòng
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
