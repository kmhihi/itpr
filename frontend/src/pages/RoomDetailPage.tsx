import { ArrowLeft, BedDouble, CalendarDays, CheckCircle2, Star, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { RoomStatusBadge } from '../components/common/StatusBadges';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import { PublicRoomDetail, RoomCalendarRange } from '../types';
import {
  addDaysIso,
  formatDateVi,
  formatVnd,
  resolveImageUrl,
  todayIso
} from '../utils/formatters';

function hasRangeConflict(
  ranges: RoomCalendarRange[],
  checkIn: string,
  checkOut: string
): boolean {
  if (!checkIn || !checkOut || checkOut <= checkIn) return true;
  return ranges.some((r) => r.startDate < checkOut && r.endDate > checkIn);
}

export function RoomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const roomId = Number(id);

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || addDaysIso(todayIso(), 1));
  const [checkOut, setCheckOut] = useState(
    searchParams.get('checkOut') || addDaysIso(todayIso(), 3)
  );
  const [adults, setAdults] = useState(Number(searchParams.get('adults') || 2));
  const [children, setChildren] = useState(Number(searchParams.get('children') || 0));

  const [detail, setDetail] = useState<PublicRoomDetail | null>(null);
  const [calendarRanges, setCalendarRanges] = useState<RoomCalendarRange[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const calendarFrom = todayIso();
  const calendarTo = addDaysIso(calendarFrom, 35);

  const loadDetail = useCallback(async () => {
    if (!roomId || Number.isNaN(roomId)) {
      setError('Mã phòng không hợp lệ.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [roomRes, calRes] = await Promise.all([
        roomService.getRoomDetail(roomId),
        roomService.getRoomPublicCalendar(roomId, calendarFrom, calendarTo)
      ]);
      setDetail(roomRes);
      setCalendarRanges(calRes.unavailableRanges);
      setActiveImageIdx(0);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải thông tin chi tiết phòng.'));
    } finally {
      setLoading(false);
    }
  }, [calendarFrom, calendarTo, roomId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const calendarDays = useMemo(() => {
    return Array.from({ length: 30 }, (_, idx) => {
      const iso = addDaysIso(calendarFrom, idx);
      const nextDay = addDaysIso(iso, 1);
      const blocking = calendarRanges.find((r) => r.startDate < nextDay && r.endDate > iso);
      return {
        iso,
        dayLabel: formatDateVi(iso).slice(0, 5),
        blocked: Boolean(blocking),
        blockType: blocking?.type
      };
    });
  }, [calendarFrom, calendarRanges]);

  const isSelectedRangeConflicting = useMemo(
    () => hasRangeConflict(calendarRanges, checkIn, checkOut),
    [calendarRanges, checkIn, checkOut]
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingState message="Đang tải chi tiết phòng và lịch trống..." />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <ErrorState message={error || 'Không tìm thấy phòng.'} onRetry={() => void loadDetail()} />
      </div>
    );
  }

  const activeImage = detail.images[activeImageIdx] ?? detail.images[0];

  const handleBookNow = () => {
    const query = new URLSearchParams({
      roomIds: String(detail.id),
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children)
    });
    navigate(`/booking/checkout?${query.toString()}`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/rooms"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brown hover:text-gold-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách phòng
      </Link>

      {detail.hasIllustrativeImages && <IllustrativeNotice />}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Gallery + Specs + Calendar + Reviews */}
        <div className="space-y-6 lg:col-span-2">
          {/* Image Gallery */}
          <Card className="overflow-hidden p-0">
            <div className="relative h-72 bg-beige sm:h-96">
              {activeImage ? (
                <img
                  src={resolveImageUrl(activeImage.imageUrl)}
                  alt={activeImage.altText || `Hình minh họa phòng ${detail.roomCode}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-brown-muted">
                  Chưa có hình ảnh minh họa
                </div>
              )}
              {activeImage?.isIllustrative !== false && (
                <span className="absolute bottom-3 left-3 rounded bg-black/75 px-3 py-1 text-xs text-cream">
                  Hình ảnh minh họa hạng {detail.roomType.name}
                </span>
              )}
            </div>
            {detail.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto bg-beige/40 p-3">
                {detail.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === activeImageIdx ? 'border-gold-dark' : 'border-transparent opacity-75'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt={img.altText || `Ảnh ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </Card>

          {/* Info & Amenities */}
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-brown sm:text-3xl">
                  Phòng {detail.roomCode} — {detail.roomType.name}
                </h1>
                <p className="mt-1 text-sm text-brown-muted">
                  Tầng {detail.floor} • {detail.roomType.areaSqm} m² • {detail.roomType.bedDescription}
                </p>
              </div>
              <RoomStatusBadge status={detail.status} />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink/90">{detail.roomType.description}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-beige/60 p-4 text-sm sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gold-dark" />
                <span>Tối đa {detail.roomType.maxGuests} khách</span>
              </div>
              <div className="flex items-center gap-2">
                <BedDouble className="h-4 w-4 text-gold-dark" />
                <span>{detail.roomType.bedCount} giường</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-gold-dark" />
                <span>
                  Thuế {detail.roomType.taxRate}% + DV {detail.roomType.serviceFeeRate}%
                </span>
              </div>
            </div>

            <h2 className="mt-6 text-lg font-bold text-brown">Tiện nghi phòng</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {detail.roomType.amenities.map((am) => (
                <span
                  key={am}
                  className="rounded-lg border border-brown/15 bg-cream px-3 py-1.5 text-xs font-medium text-brown"
                >
                  {am}
                </span>
              ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-brown/10 pt-4 text-xs text-brown-muted">
              <p>
                <strong className="text-brown">Nhận / Trả phòng:</strong>{' '}
                {detail.roomType.checkinPolicy}
              </p>
              <p>
                <strong className="text-brown">Chính sách hủy:</strong>{' '}
                {detail.roomType.cancellationPolicy}
              </p>
            </div>
          </Card>

          {/* Real-time Availability Calendar (Next 30 days) */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-gold-dark" />
                <h2 className="text-lg font-bold text-brown">
                  Lịch Tình Trạng Phòng {detail.roomCode} (30 ngày tới)
                </h2>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-emerald-200 border border-emerald-400" />
                  Còn trống
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-red-200 border border-red-400" />
                  Đã đặt / Bảo trì
                </span>
              </div>
            </div>
            <p className="mt-1 text-xs text-brown-muted">
              Dữ liệu ẩn danh chỉ hiển thị khoảng ngày bận — không tiết lộ thông tin khách hàng khác.
            </p>

            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-10">
              {calendarDays.map((day) => (
                <div
                  key={day.iso}
                  title={`${formatDateVi(day.iso)}: ${day.blocked ? 'Đã có lịch/khóa' : 'Còn trống'}`}
                  className={`rounded-lg border p-2 text-center text-xs ${
                    day.blocked
                      ? 'border-red-300 bg-red-100/90 text-red-900'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  <div className="font-semibold">{day.dayLabel}</div>
                  <div className="mt-0.5 text-[10px]">{day.blocked ? 'Bận' : 'Trống'}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Verified Stay Reviews */}
          <Card>
            <h2 className="text-lg font-bold text-brown">
              Đánh giá từ khách đã lưu trú ({detail.reviews.length})
            </h2>
            {detail.reviews.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Chưa có đánh giá nào"
                  description="Chỉ khách hàng đã hoàn tất trả phòng (CHECKED_OUT) mới có thể gửi đánh giá xác thực."
                />
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {detail.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-brown/10 bg-cream/60 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-brown">{rev.authorName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark">
                        <Star className="h-3.5 w-3.5 fill-gold text-gold-dark" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-ink/90">{rev.comment}</p>
                    <p className="mt-1 text-[11px] text-brown-muted">{formatDateVi(rev.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Booking Card */}
        <div>
          <Card className="sticky top-24 border-gold/40">
            <div className="border-b border-brown/10 pb-4">
              <span className="text-xs uppercase tracking-wide text-brown-muted">Giá mỗi đêm</span>
              <div className="mt-1 font-serif text-2xl font-bold text-brown">
                {formatVnd(detail.effectivePrice)}
              </div>
              <p className="mt-1 text-xs text-brown-muted">
                Chưa bao gồm {detail.roomType.taxRate}% VAT và {detail.roomType.serviceFeeRate}% phí dịch vụ.
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-brown">Ngày nhận phòng</label>
                <input
                  type="date"
                  min={todayIso()}
                  value={checkIn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCheckIn(val);
                    if (checkOut <= val) setCheckOut(addDaysIso(val, 1));
                  }}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brown">Ngày trả phòng</label>
                <input
                  type="date"
                  min={addDaysIso(checkIn, 1)}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-brown">Người lớn</label>
                  <select
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-2.5 py-2 text-sm"
                  >
                    {Array.from({ length: detail.roomType.maxAdults }, (_, idx) => idx + 1).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n} người
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brown">Trẻ em</label>
                  <select
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-2.5 py-2 text-sm"
                  >
                    {Array.from({ length: detail.roomType.maxChildren + 1 }, (_, idx) => idx).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n} trẻ em
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              {detail.status !== 'ACTIVE' ? (
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                  Phòng này hiện đang bảo trì hoặc tạm khóa không thể đặt.
                </div>
              ) : isSelectedRangeConflicting ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  Khoảng ngày {formatDateVi(checkIn)} – {formatDateVi(checkOut)} trùng lịch bận của phòng. Vui lòng chọn ngày khác.
                </div>
              ) : (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  Phòng còn trống cho khoảng ngày bạn chọn. Kiểm tra tổng giá minh bạch ở bước tiếp theo.
                </div>
              )}

              <Button
                variant="primary"
                className="w-full"
                disabled={detail.status !== 'ACTIVE' || isSelectedRangeConflicting}
                onClick={handleBookNow}
              >
                Tiếp tục đặt phòng này
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
