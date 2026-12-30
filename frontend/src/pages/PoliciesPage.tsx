import { CheckCircle2, Clock, ShieldCheck, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import { HotelPoliciesPayload, RoomTypeInfo } from '../types';
import { formatVnd } from '../utils/formatters';

export function PoliciesPage() {
  const [policiesData, setPoliciesData] = useState<HotelPoliciesPayload | null>(null);
  const [roomTypes, setRoomTypes] = useState<RoomTypeInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [pRes, rtRes] = await Promise.all([
        roomService.getPolicies(),
        roomService.listRoomTypes()
      ]);
      setPoliciesData(pRes);
      setRoomTypes(rtRes.roomTypes);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải chính sách khách sạn.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingState message="Đang tải chính sách công khai..." />
      </div>
    );
  }

  if (error || !policiesData) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <ErrorState message={error || 'Không tìm thấy dữ liệu chính sách.'} onRetry={() => void load()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Minh bạch &amp; Bảo vệ quyền lợi khách hàng
        </span>
        <h1 className="mt-1 text-3xl font-bold text-brown">
          Chính Sách Đặt Phòng, Hủy Phòng &amp; Hoàn Tiền
        </h1>
        <p className="mt-2 text-sm text-brown-muted">
          Áp dụng thống nhất cho toàn bộ giao dịch đặt phòng tại {policiesData.hotel.name}.
        </p>
      </div>

      <IllustrativeNotice />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2.5 text-brown">
            <Clock className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Giờ nhận &amp; trả phòng</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-ink/85">
            <li>• Giờ nhận phòng (Check-in): từ {policiesData.hotel.checkInTime}</li>
            <li>• Giờ trả phòng (Check-out): trước {policiesData.hotel.checkOutTime}</li>
            <li>• Ngày trả phòng của khách trước có thể là ngày nhận phòng của khách tiếp theo.</li>
          </ul>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5 text-brown">
            <ShieldCheck className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Chính sách đặt phòng &amp; giữ chỗ</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink/85">
            {policiesData.policies.booking}
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5 text-brown">
            <CheckCircle2 className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Chính sách hủy phòng</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink/85">
            {policiesData.policies.cancellation}
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5 text-brown">
            <Wallet className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Chính sách thanh toán &amp; hoàn tiền</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink/85">
            {policiesData.policies.refund} Hệ thống chỉ xác nhận thanh toán trực tuyến sau khi nhận
            tín hiệu xác thực chữ ký từ cổng thanh toán VNPay.
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-bold text-brown">Biểu phí &amp; Chính sách theo từng hạng phòng</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-brown/15 text-xs uppercase text-brown-muted">
                <th className="py-2.5 pr-4">Hạng phòng</th>
                <th className="py-2.5 pr-4">Giá cơ bản/đêm</th>
                <th className="py-2.5 pr-4">Thuế VAT / Phí DV</th>
                <th className="py-2.5 pr-4">Sức chứa tối đa</th>
                <th className="py-2.5">Chính sách hủy riêng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brown/10">
              {roomTypes.map((rt) => (
                <tr key={rt.id}>
                  <td className="py-3 pr-4 font-semibold text-brown">{rt.name}</td>
                  <td className="py-3 pr-4 font-medium">{formatVnd(rt.basePrice)}</td>
                  <td className="py-3 pr-4 text-brown-muted">
                    {rt.taxRate}% VAT + {rt.serviceFeeRate}% phí DV
                  </td>
                  <td className="py-3 pr-4 text-brown-muted">
                    {rt.maxAdults} người lớn, tổng {rt.maxGuests} khách
                  </td>
                  <td className="py-3 text-xs text-brown-muted">{rt.cancellationPolicy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-end">
          <Link to="/rooms">
            <Button variant="primary">Tìm phòng trống ngay</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
