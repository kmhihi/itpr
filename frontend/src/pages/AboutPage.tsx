import { BedDouble, Car, Clock, MapPin, ShieldCheck, Sparkles, Utensils, Waves, Wifi } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import { HotelPoliciesPayload } from '../types';

const AMENITY_ITEMS = [
  { icon: Wifi, name: 'Wi-Fi Tốc Độ Cao', note: 'Phủ sóng toàn khu vực khách sạn (mẫu)' },
  { icon: Utensils, name: 'Nhà Hàng & Ẩm Thực', note: 'Phục vụ bữa sáng & thực đơn chọn lọc (mẫu)' },
  { icon: Sparkles, name: 'Spa & Chăm Sóc Thư Giãn', note: 'Trị liệu theo lịch hẹn trước (mẫu)' },
  { icon: Waves, name: 'Khu Vực Bể Bơi', note: 'Không gian thư giãn dành riêng cho khách lưu trú (mẫu)' },
  { icon: BedDouble, name: 'Dịch Vụ Phòng & Buồng Phòng', note: 'Hỗ trợ chuẩn bị phòng theo yêu cầu (mẫu)' },
  { icon: Car, name: 'Đưa Đón Sân Bay', note: 'Đặt trước với bộ phận lễ tân (mẫu)' }
];

export function AboutPage() {
  const [data, setData] = useState<HotelPoliciesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInfo = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await roomService.getPolicies();
      setData(res);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải thông tin giới thiệu khách sạn.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadInfo();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14">
        <LoadingState message="Đang tải thông tin khách sạn..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14">
        <ErrorState message={error} onRetry={() => void loadInfo()} />
      </div>
    );
  }

  return (
    <div className="bg-ivory">
      <section className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-dark sm:text-sm">
              Giới thiệu Aurora Grand Hotel
            </span>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal sm:text-5xl">
              {data.hotel.name}
            </h1>
            <p className="mt-5 text-base leading-8 text-charcoal-light sm:text-lg">
              {data.hotel.description}
            </p>
            <div className="mt-6 space-y-2.5 text-base text-charcoal">
              <p className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 shrink-0 text-forest" />
                <span>{data.hotel.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-5 w-5 shrink-0 text-forest" />
                <span>
                  Nhận phòng: {data.hotel.checkInTime} • Trả phòng: {data.hotel.checkOutTime}
                </span>
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/rooms">
                <Button variant="primary">Xem danh sách phòng</Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline">Liên hệ lễ tân</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-champagne/30 bg-white p-2.5 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80"
                alt="Không gian sảnh đón tiếp Aurora Grand (Hình ảnh minh họa)"
                className="h-80 w-full rounded-xl object-cover sm:h-96"
              />
            </div>
            <IllustrativeNotice className="mt-4" />
          </div>
        </div>

        {/* Amenities band */}
        <section id="amenities" className="rounded-2xl bg-sage p-6 sm:p-10">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-forest-dark sm:text-sm">
              Tiện ích &amp; Dịch vụ
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
              Không Gian Dịch Vụ Tinh Tế
            </h2>
            <p className="mt-2 text-sm text-charcoal-light">
              Danh mục dịch vụ mẫu phục vụ minh họa cấu hình hệ thống khách sạn.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AMENITY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.name} className="rounded-xl border border-forest/15 bg-white/90 p-6">
                  <Icon className="h-6 w-6 text-forest" />
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-charcoal-light">{item.note}</p>
                </div>
              );
            })}
          </div>
        </section>

        <Card className="p-7">
          <div className="flex items-center gap-2.5 text-charcoal">
            <ShieldCheck className="h-6 w-6 text-forest" />
            <h2 className="font-serif text-3xl font-semibold">Cam kết minh bạch &amp; bảo mật</h2>
          </div>
          <p className="mt-3 text-base leading-relaxed text-charcoal-light">
            Hệ thống bảo vệ toàn diện dữ liệu cá nhân khách hàng, tính giá tại máy chủ, ngăn đặt
            phòng trùng đồng thời bằng giao dịch khóa hàng MySQL và tách biệt rõ ràng trạng thái
            đặt phòng với trạng thái thanh toán.
          </p>
          <div className="mt-5">
            <Link to="/policies">
              <Button variant="secondary" size="sm">
                Xem đầy đủ chính sách đặt, hủy &amp; hoàn tiền
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
