import { AlertTriangle, ArrowLeft, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { extractApiErrorMessage } from '../services/apiClient';
import { bookingService } from '../services/bookingService';
import { formatVnd } from '../utils/formatters';

export function VnpaySandboxPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const bookingCode = searchParams.get('bookingCode') || '';
  const txnRef = searchParams.get('txnRef') || '';
  const amount = Number(searchParams.get('amount') || 0);

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleSimulate = async (outcome: 'SUCCESS' | 'FAILED') => {
    if (!bookingCode) return;
    setError('');
    setProcessing(true);
    try {
      const res = await bookingService.simulateSandboxVnpay(bookingCode, outcome);
      navigate(`/payment/vnpay-return?${res.returnQuery}`, { replace: true });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể gửi webhook Sandbox IPN.'));
    } finally {
      setProcessing(false);
    }
  };

  if (!bookingCode || !txnRef) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <Card className="text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-700" />
          <h1 className="mt-3 text-xl font-bold text-brown">Thiếu thông tin giao dịch Sandbox</h1>
          <Link to="/my-bookings" className="mt-4 inline-block">
            <Button variant="primary" size="sm">
              Về đơn đặt phòng của tôi
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 py-12">
      <Link
        to={`/payment/${bookingCode}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brown hover:text-gold-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại trang thanh toán
      </Link>

      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-bold uppercase tracking-wide">
            Chế độ Adapter Sandbox Thử Nghiệm (Chưa thể thanh toán tiền thật)
          </p>
          <p className="mt-1 leading-relaxed">
            Máy chủ hiện chưa cấu hình tài khoản merchant VNPay thật trong <code>.env</code>. Mọi
            thao tác dưới đây chỉ gửi webhook ký HMAC-SHA512 trong môi trường Development để kiểm
            thử quy trình IPN &amp; đối soát database, hoàn toàn không hoạt động ở môi trường Production.
          </p>
        </div>
      </div>

      <Card>
        <h1 className="font-serif text-2xl font-bold text-brown">
          Cổng Mô Phỏng VNPay Sandbox
        </h1>
        <p className="mt-1 text-xs text-brown-muted">
          Không thu thập số thẻ ngân hàng hay mã CVV.
        </p>

        <div className="mt-5 space-y-2.5 rounded-xl border border-brown/10 bg-cream p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-brown-muted">Mã booking</span>
            <span className="font-mono font-bold text-brown">{bookingCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-brown-muted">Mã giao dịch (vnp_TxnRef)</span>
            <span className="font-mono text-xs text-brown">{txnRef}</span>
          </div>
          <div className="flex justify-between border-t border-brown/10 pt-2">
            <span className="text-brown-muted">Số tiền thanh toán</span>
            <span className="font-serif text-xl font-bold text-brown">{formatVnd(amount)}</span>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button
            variant="primary"
            disabled={processing}
            onClick={() => void handleSimulate('SUCCESS')}
          >
            <CheckCircle2 className="h-4 w-4" />
            {processing ? 'Đang xử lý IPN...' : 'Mô phỏng Thành công (00)'}
          </Button>
          <Button
            variant="danger"
            disabled={processing}
            onClick={() => void handleSimulate('FAILED')}
          >
            <XCircle className="h-4 w-4" />
            {processing ? 'Đang xử lý IPN...' : 'Mô phỏng Thất bại (24)'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
