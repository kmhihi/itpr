import {
  ArrowRight,
  BedDouble,
  Car,
  CheckCircle2,
  Compass,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Utensils,
  Waves,
  Wifi
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingSearchBar } from '../components/common/BookingSearchBar';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { SystemStatusBanner } from '../components/common/SystemStatusBanner';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import { HotelPoliciesPayload, RoomTypeInfo } from '../types';
import { formatVnd, resolveImageUrl } from '../utils/formatters';

const HERO_ILLUSTRATIVE_URL =
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1800&q=80';

const ABOUT_ILLUSTRATIVE_URL =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';

const SAMPLE_AMENITIES = [
  {
    icon: Wifi,
    title: 'Wi-Fi Tốc Độ Cao',
    desc: 'Phủ sóng toàn khu vực phòng nghỉ và sảnh đón tiếp (cấu hình mẫu).'
  },
  {
    icon: Utensils,
    title: 'Nhà Hàng & Ẩm Thực',
    desc: 'Không gian ẩm thực Á – Âu chọn lọc phục vụ bữa sáng và tối (cấu hình mẫu).'
  },
  {
    icon: Sparkles,
    title: 'Spa & Trị Liệu',
    desc: 'Phòng chăm sóc thư giãn yên tĩnh theo lịch đặt trước (cấu hình mẫu).'
  },
  {
    icon: Waves,
    title: 'Bể Bơi Thư Giãn',
    desc: 'Khu vực hồ bơi ngoài trời/nước ấm theo tiêu chuẩn boutique (cấu hình mẫu).'
  },
  {
    icon: BedDouble,
    title: 'Dịch Vụ Phòng',
    desc: 'Hỗ trợ chuẩn bị phòng, giặt là và dọn phòng hằng ngày (cấu hình mẫu).'
  },
  {
    icon: Car,
    title: 'Đưa Đón Sân Bay',
    desc: 'Hỗ trợ sắp xếp xe đưa đón theo yêu cầu đặt trước (cấu hình mẫu).'
  }
];

const GALLERY_IMAGES = [
  {
    url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',
    caption: 'Không gian Suite thanh lịch (Ảnh minh họa)'
  },
  {
    url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1000&q=80',
    caption: 'Sảnh thư giãn & Ánh sáng tự nhiên (Ảnh minh họa)'
  },
  {
    url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',
    caption: 'Phòng nghỉ tối giản sang trọng (Ảnh minh họa)'
  },
  {
    url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',
    caption: 'Kiến trúc nghỉ dưỡng yên tĩnh (Ảnh minh họa)'
  }
];

export function HomePage() {
  const [roomTypes, setRoomTypes] = useState<RoomTypeInfo[]>([]);
  const [policiesData, setPoliciesData] = useState<HotelPoliciesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [typesRes, policiesRes] = await Promise.all([
        roomService.listRoomTypes(),
        roomService.getPolicies()
      ]);
      setRoomTypes(typesRes.roomTypes);
      setPoliciesData(policiesRes);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải thông tin khách sạn.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const featuredTypes = roomTypes.slice(0, 3);

  return (
    <div className="bg-ivory">
      {/* 2. Hero Banner + 3. Intro Title & Slogan */}
      <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-charcoal text-white">
        <img
          src={HERO_ILLUSTRATIVE_URL}
          alt="Không gian kiến trúc Aurora Grand Hotel (Hình ảnh minh họa)"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/55 to-charcoal/85" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 pb-28 pt-32 text-center sm:px-6 lg:px-8 fade-in-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne/60 bg-charcoal/60 px-5 py-2 text-xs uppercase tracking-[0.22em] text-champagne backdrop-blur-sm">
            Classic European Hospitality
          </div>

          <h1 className="mt-6 font-serif text-5xl font-semibold leading-tight text-white sm:text-6xl lg:text-7xl">
            {policiesData?.hotel.name ?? 'Aurora Grand Hotel'}
          </h1>

          <p className="mx-auto mt-5 max-w-3xl font-serif text-2xl italic text-ivory/95 sm:text-3xl">
            &ldquo;Sự Tĩnh Lặng Thanh Lịch — Trải Nghiệm Lưu Trú Tinh Tế &amp; Minh Bạch&rdquo;
          </p>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
            {policiesData?.hotel.description ??
              'Khách sạn boutique với 30 phòng nghỉ riêng biệt được kiểm tra tình trạng trống theo thời gian thực và biểu giá công khai minh bạch.'}
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link to="/rooms">
              <Button variant="primary" size="lg">
                Đặt phòng ngay
              </Button>
            </Link>
            <Link to="/about">
              <Button
                variant="outline"
                size="lg"
                className="border-white/60 text-white hover:border-champagne hover:bg-white/10"
              >
                Khám phá khách sạn
              </Button>
            </Link>
          </div>

          <p className="mt-7 text-xs text-ivory/75 sm:text-sm">
            {policiesData?.hotel.address ?? 'Số 1 Trịnh Văn Bô, Xuân Phương, Hà Nội'} • Hình ảnh phòng chỉ mang tính chất minh họa.
          </p>
        </div>
      </section>

      {/* 4. Booking Search Bar */}
      <section className="relative z-20 mx-auto -mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
        <BookingSearchBar />
      </section>

      {/* 5. Giới thiệu khách sạn */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-dark sm:text-sm">
              Về Aurora Grand
            </span>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-charcoal sm:text-5xl">
              Nghệ Thuật Nghỉ Dưỡng Boutique Cổ Điển &amp; Tối Giản
            </h2>
            <div className="mt-5 h-px w-20 bg-champagne" />
            <p className="mt-6 text-base leading-8 text-charcoal-light sm:text-lg">
              Lấy cảm hứng từ tinh thần hiếu khách châu Âu thanh lịch kết hợp vật liệu tự nhiên
              ấm áp (Ivory, gỗ trầm và sắc xanh thảo mộc), Aurora Grand mang đến 30 không gian
              nghỉ dưỡng biệt lập từ hạng Standard đến Royal Suite tại Số 1 Trịnh Văn Bô, Xuân
              Phương, Hà Nội.
            </p>
            <p className="mt-4 text-base leading-8 text-charcoal-light">
              Mọi đặt phòng đều được khóa giữ chính xác từng mã phòng vật lý (`P101`–`P310`), hiển
              thị trọn vẹn tiền phòng, thuế và phụ phí trước khi xác nhận.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/about">
                <Button variant="outline">Tìm hiểu câu chuyện của chúng tôi</Button>
              </Link>
              <Link to="/policies">
                <Button variant="secondary">Chính sách minh bạch</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-champagne/30 bg-white p-2.5 shadow-sm">
              <img
                src={ABOUT_ILLUSTRATIVE_URL}
                alt="Không gian nghỉ dưỡng Aurora Grand (Hình ảnh minh họa)"
                className="h-80 w-full rounded-xl object-cover sm:h-[420px]"
              />
              <span className="absolute bottom-6 left-6 rounded bg-charcoal/85 px-3.5 py-1.5 text-xs text-ivory">
                Hình ảnh minh họa không gian khách sạn
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Phòng nghỉ nổi bật (3-Column Showcase) */}
      <section className="border-y border-champagne/20 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-dark sm:text-sm">
                Bộ sưu tập phòng nghỉ
              </span>
              <h2 className="mt-2 font-serif text-4xl font-semibold text-charcoal sm:text-5xl">
                Phòng Nghỉ Nổi Bật
              </h2>
            </div>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-forest hover:text-forest-dark"
            >
              Xem toàn bộ 4 hạng phòng &amp; 30 phòng
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <IllustrativeNotice className="mt-6" />

          {loading ? (
            <div className="mt-8">
              <LoadingState message="Đang tải các hạng phòng..." />
            </div>
          ) : error ? (
            <div className="mt-8">
              <ErrorState message={error} onRetry={() => void loadData()} />
            </div>
          ) : featuredTypes.length === 0 ? (
            <div className="mt-8">
              <EmptyState title="Chưa có hạng phòng" />
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              {featuredTypes.map((rt) => {
                const primaryImage = rt.images?.[0];
                return (
                  <Card
                    key={rt.id}
                    className="group flex flex-col overflow-hidden p-0 transition duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="relative h-64 w-full overflow-hidden bg-ivory">
                      {primaryImage ? (
                        <img
                          src={resolveImageUrl(primaryImage.imageUrl)}
                          alt={primaryImage.altText || `Hình minh họa ${rt.name}`}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-charcoal-muted">
                          Chưa có ảnh minh họa
                        </div>
                      )}
                      <span className="absolute left-3.5 top-3.5 rounded bg-charcoal/85 px-3 py-1 text-xs uppercase tracking-wider text-ivory">
                        Ảnh minh họa
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-[28px] font-semibold text-charcoal">
                          Hạng {rt.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-sm text-charcoal-muted">
                          <Maximize2 className="h-4 w-4 text-champagne-dark" />
                          {rt.areaSqm} m²
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm text-charcoal-muted">
                        Tối đa {rt.maxGuests} khách • {rt.bedDescription}
                      </p>

                      <p className="mt-3 line-clamp-3 flex-1 text-[15px] leading-relaxed text-charcoal-light">
                        {rt.description}
                      </p>

                      <div className="mt-6 border-t border-champagne/25 pt-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs uppercase tracking-wider text-charcoal-muted">
                            Giá từ / đêm
                          </span>
                          <span className="font-serif text-2xl font-bold text-charcoal">
                            {formatVnd(rt.basePrice)}
                          </span>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <Link to={`/rooms?roomTypeId=${rt.id}`}>
                            <Button variant="outline" size="sm" className="w-full">
                              Xem chi tiết
                            </Button>
                          </Link>
                          <Link to={`/rooms?roomTypeId=${rt.id}`}>
                            <Button variant="primary" size="sm" className="w-full">
                              Đặt phòng
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 7. Tiện ích và dịch vụ (Sage Green Section) */}
      <section id="amenities" className="bg-sage py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-forest-dark sm:text-sm">
              Tiện ích &amp; Dịch vụ
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-charcoal sm:text-5xl">
              Chăm Sóc Trọn Vẹn Từng Khoảnh Khắc
            </h2>
            <p className="mt-3 text-sm text-charcoal-light sm:text-base">
              Danh mục tiện ích dưới đây sử dụng dữ liệu cấu hình mẫu minh họa, có thể điều chỉnh
              theo dịch vụ thực tế của khách sạn tại từng thời điểm.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_AMENITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col rounded-xl border border-forest/15 bg-white/90 p-7 transition hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-sage text-forest-dark">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-semibold text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-charcoal-light">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Trải nghiệm khách hàng & Minh bạch */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-dark sm:text-sm">
            Trải nghiệm khách hàng
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-charcoal sm:text-5xl">
            Chuẩn Mực Minh Bạch Trong Từng Lượt Lưu Trú
          </h2>
          <p className="mt-3 text-base text-charcoal-light">
            Chúng tôi không sử dụng đánh giá giả lập. Mọi nhận xét hiển thị tại từng trang phòng
            đều được hệ thống xác minh từ khách hàng đã hoàn tất trả phòng thực tế.
          </p>
        </div>

        {policiesData && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card className="flex flex-col border-champagne/30 p-7">
              <ShieldCheck className="h-7 w-7 text-forest" />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                Chính sách đặt phòng
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-charcoal-light">
                {policiesData.policies.booking}
              </p>
            </Card>
            <Card className="flex flex-col border-champagne/30 p-7">
              <CheckCircle2 className="h-7 w-7 text-forest" />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                Chính sách hủy phòng
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-charcoal-light">
                {policiesData.policies.cancellation}
              </p>
            </Card>
            <Card className="flex flex-col border-champagne/30 p-7">
              <Compass className="h-7 w-7 text-forest" />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                Chính sách hoàn tiền
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-charcoal-light">
                {policiesData.policies.refund}
              </p>
            </Card>
          </div>
        )}
      </section>

      {/* 9. Thư viện hình ảnh */}
      <section className="border-t border-champagne/25 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-dark sm:text-sm">
                Thư viện hình ảnh
              </span>
              <h2 className="mt-2 font-serif text-4xl font-semibold text-charcoal">
                Góc Nhìn Không Gian Minh Họa
              </h2>
            </div>
            <Link to="/rooms" className="text-sm font-semibold uppercase tracking-wider text-forest hover:underline">
              Khám phá phòng trống →
            </Link>
          </div>

          <IllustrativeNotice className="mt-5" />

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {GALLERY_IMAGES.map((img) => (
              <div
                key={img.url}
                className="group relative overflow-hidden rounded-xl border border-champagne/25 bg-ivory"
              >
                <img
                  src={img.url}
                  alt={img.caption}
                  className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="bg-white/95 px-4 py-3 text-sm text-charcoal-light">
                  {img.caption}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <SystemStatusBanner />
          </div>
        </div>
      </section>
    </div>
  );
}
