import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import { HotelPoliciesPayload } from '../types';

export function ContactPage() {
  const [data, setData] = useState<HotelPoliciesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const loadContactInfo = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await roomService.getPolicies();
      setData(res);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải thông tin liên hệ khách sạn.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadContactInfo();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSentNotice(true);
    setSenderName('');
    setSenderEmail('');
    setSubject('');
    setMessage('');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14">
        <LoadingState message="Đang tải thông tin liên hệ..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14">
        <ErrorState message={error} onRetry={() => void loadContactInfo()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-dark sm:text-sm">
          Hỗ trợ &amp; Kết nối
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal sm:text-5xl">
          Liên Hệ {data.hotel.name}
        </h1>
        <p className="mt-3 text-base text-charcoal-light">
          Bộ phận Lễ tân &amp; Tư vấn đặt phòng sẵn sàng hỗ trợ thông tin về phòng nghỉ, lịch trống
          và chính sách lưu trú.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="space-y-5 md:col-span-2">
          <Card className="space-y-4 p-7">
            <h2 className="font-serif text-2xl font-semibold text-charcoal">Thông tin liên hệ</h2>
            <div className="space-y-3.5 text-base text-charcoal-light">
              <p className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-forest" />
                <span>{data.hotel.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-forest" />
                <span>{data.hotel.phone}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-forest" />
                <span>{data.hotel.email}</span>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="h-5 w-5 shrink-0 text-forest" />
                <span>
                  Check-in {data.hotel.checkInTime} / Check-out {data.hotel.checkOutTime}
                </span>
              </p>
            </div>
          </Card>

          <div className="rounded-xl border border-forest/15 bg-sage p-5 text-sm leading-relaxed text-charcoal">
            <strong>Lưu ý môi trường thử nghiệm:</strong> Địa chỉ và số tổng đài trên thuộc bộ dữ
            liệu cấu hình phát triển của hệ thống. Không sử dụng để liên hệ giao dịch thật.
          </div>
        </div>

        <Card className="p-7 md:col-span-3">
          <h2 className="font-serif text-3xl font-semibold text-charcoal">Gửi yêu cầu tư vấn</h2>
          {sentNotice && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-forest/30 bg-sage/60 p-4 text-sm text-charcoal">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
              <span>
                Đã ghi nhận nội dung liên hệ mẫu trên giao diện. Để đặt phòng thực tế theo thời
                gian thực, bạn có thể chọn phòng trực tiếp tại mục Phòng nghỉ hoặc liên hệ email{' '}
                <strong>{data.hotel.email}</strong>.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                  Họ và tên
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                  Email liên hệ
                </label>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                Chủ đề
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="VD: Tư vấn đặt nhiều phòng cho gia đình"
                className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                Nội dung tin nhắn
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <Button type="submit" variant="primary">
              <Send className="h-4 w-4" />
              Gửi lời nhắn
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
