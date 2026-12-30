import { AlertTriangle, CheckCircle2, Clock, CreditCard, RefreshCw, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { bookingService } from '../services/bookingService';
import { VnpayReturnView } from '../types';
import {
  formatDateTimeVi,
  formatDateVi,
  formatVnd,
  PAYMENT_METHOD_LABEL
} from '../utils/formatters';

export function VnpayReturnPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [data, setData] = useState<VnpayReturnView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retrying, setRetrying] = useState(false);

  const verifyStatus = useCallback(async () => {
    if (!location.search) {
      setError('Thiếu tham số trả về từ cổng thanh toán VNPay.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await bookingService.verifyVnpayReturn(location.search);
      setData(res);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể đối soát trạng thái giao dịch VNPay.'));
    } finally {
      setLoading(false);
    }
  }, [location.search]);

  useEffect(() => {
    void verifyStatus();
  }, [verifyStatus]);

  const handleRetryPayment = async () => {
    if (!data) return;
    setRetrying(true);
    try {
      const res = await bookingService.createVnpayUrl(data.bookingCode);
      if (res.mode === 'SANDBOX_SIMULATOR') {
        const parsed = new URL(res.paymentUrl);
        navigate(`${parsed.pathname}${parsed.search}`);
      } else {
        window.location.href = res.paymentUrl;
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tạo lại liên kết thanh toán.'));
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <LoadingState message="Đang đối soát kết quả thanh toán thực tế từ cơ sở dữ liệu..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <ErrorState message={error || 'Không tìm thấy giao dịch.'} onRetry={() => void verifyStatus()} />
      </div>
    );
  }

  const isPaid = data.authoritativePaymentStatus === 'SUCCESS';
  const isPending = data.authoritativePaymentStatus === 'PENDING';
  const canRetry =
    !isPaid && data.authoritativeBookingStatus === 'PENDING_PAYMENT';

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-12">
      {data.isSandboxMode && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Kết quả trên từ <strong>chế độ Sandbox thử nghiệm</strong> (chưa phải thanh toán tiền thật).
          </span>
        </div>
      )}

      <Card className="text-center">
        {isPaid ? (
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" />
        ) : isPending ? (
          <Clock className="mx-auto h-14 w-14 text-amber-600" />
        ) : (
          <XCircle className="mx-auto h-14 w-14 text-red-700" />
        )}

        <h1 className="mt-3 text-2xl font-bold text-brown">
          {isPaid
            ? 'Thanh Toán Thành Công'
            : isPending
              ? 'Đang Chờ Xác Nhận Từ Cổng Thanh Toán (IPN)'
              : 'Thanh Toán Thất Bại / Chưa Hoàn Tất'}
        </h1>

        <p className="mt-2 text-xs text-brown-muted">
          Trạng thái hiển thị được đọc trực tiếp từ cơ sở dữ liệu sau khi xác minh chữ ký webhook —
          không tự xác nhận từ tham số URL trình duyệt.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-brown/10 bg-cream p-4 text-left text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-brown-muted">Mã booking</span>
            <p className="font-mono font-bold text-brown">{data.bookingCode}</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Thông tin phòng</span>
            <p className="font-semibold text-brown">
              {data.rooms.map((r) => `${r.roomCode} (${r.roomTypeName})`).join(', ')}
            </p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Ngày nhận / trả phòng</span>
            <p className="font-medium text-brown">
              {formatDateVi(data.checkInDate)} → {formatDateVi(data.checkOutDate)}
            </p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Số đêm</span>
            <p className="font-medium text-brown">{data.nightsCount} đêm</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Phương thức thanh toán</span>
            <p className="font-medium text-brown">{PAYMENT_METHOD_LABEL[data.paymentMethod]}</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Tổng tiền giao dịch</span>
            <p className="font-serif text-lg font-bold text-brown">{formatVnd(data.amount)}</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Trạng thái đặt phòng</span>
            <div className="mt-0.5">
              <BookingStatusBadge status={data.authoritativeBookingStatus} />
            </div>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Trạng thái thanh toán</span>
            <div className="mt-0.5">
              <PaymentStatusBadge status={data.authoritativePaymentStatus} />
            </div>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Mã giao dịch</span>
            <p className="font-mono text-xs text-brown">{data.transactionRef}</p>
          </div>
          <div>
            <span className="text-xs text-brown-muted">Xác thực chữ ký phản hồi</span>
            <p
              className={
                data.signatureValid
                  ? 'text-xs font-semibold text-emerald-700'
                  : 'text-xs font-semibold text-red-700'
              }
            >
              {data.signatureValid ? 'Hợp lệ (HMAC-SHA512)' : 'Không hợp lệ / Cần kiểm tra'}
            </p>
          </div>
          {data.paidAt && (
            <div className="sm:col-span-2">
              <span className="text-xs text-brown-muted">Thời gian thanh toán: </span>
              <span className="font-medium text-brown">{formatDateTimeVi(data.paidAt)}</span>
            </div>
          )}
          {data.note && (
            <div className="sm:col-span-2 text-xs text-brown-muted">Ghi chú: {data.note}</div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="outline" size="sm" onClick={() => void verifyStatus()}>
            <RefreshCw className="h-4 w-4" />
            Làm mới trạng thái
          </Button>
          {canRetry && (
            <Button
              variant="gold"
              size="sm"
              disabled={retrying}
              onClick={() => void handleRetryPayment()}
            >
              <CreditCard className="h-4 w-4" />
              {retrying ? 'Đang tạo liên kết...' : 'Thanh toán lại'}
            </Button>
          )}
          <Link to={`/bookings/${data.bookingCode}`}>
            <Button variant="primary" size="sm">
              Xem chi tiết đơn {data.bookingCode}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
