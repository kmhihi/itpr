import {
  BedDouble,
  Check,
  Filter,
  Maximize2,
  Plus,
  Search,
  ShoppingBag,
  Users,
  X
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { RoomStatusBadge } from '../components/common/StatusBadges';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import { PublicRoomItem, RoomTypeInfo } from '../types';
import { addDaysIso, formatVnd, resolveImageUrl, todayIso } from '../utils/formatters';

export function RoomsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const defaultCheckIn = searchParams.get('checkIn') || addDaysIso(todayIso(), 1);
  const defaultCheckOut = searchParams.get('checkOut') || addDaysIso(todayIso(), 3);
  const targetRoomsCount = Math.max(1, Number(searchParams.get('rooms') || 1));

  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [adults, setAdults] = useState(Number(searchParams.get('adults') || 2));
  const [children, setChildren] = useState(Number(searchParams.get('children') || 0));
  const [roomTypeId, setRoomTypeId] = useState(searchParams.get('roomTypeId') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [amenities, setAmenities] = useState('');
  const [includeUnavailable, setIncludeUnavailable] = useState(false);

  const [roomTypes, setRoomTypes] = useState<RoomTypeInfo[]>([]);
  const [rooms, setRooms] = useState<PublicRoomItem[]>([]);
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const perRoomAdults = Math.max(1, Math.ceil(adults / targetRoomsCount));
      const perRoomChildren = Math.max(0, Math.ceil(children / targetRoomsCount));
      const [typesRes, roomsRes] = await Promise.all([
        roomService.listRoomTypes(),
        roomService.searchRooms({
          checkIn: checkIn || undefined,
          checkOut: checkOut || undefined,
          adults: perRoomAdults,
          children: perRoomChildren,
          roomTypeId: roomTypeId ? Number(roomTypeId) : undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          amenities: amenities.trim() || undefined,
          includeUnavailable
        })
      ]);
      setRoomTypes(typesRes.roomTypes);
      setRooms(roomsRes.rooms);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tìm kiếm danh sách phòng.'));
    } finally {
      setLoading(false);
    }
  }, [
    adults,
    amenities,
    checkIn,
    checkOut,
    children,
    includeUnavailable,
    maxPrice,
    minPrice,
    roomTypeId,
    targetRoomsCount
  ]);

  useEffect(() => {
    void fetchRooms();
  }, [fetchRooms]);

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (checkIn) next.set('checkIn', checkIn);
    if (checkOut) next.set('checkOut', checkOut);
    next.set('rooms', String(targetRoomsCount));
    next.set('adults', String(adults));
    next.set('children', String(children));
    if (roomTypeId) next.set('roomTypeId', roomTypeId);
    setSearchParams(next);
    void fetchRooms();
  };

  const toggleSelectRoom = (roomId: number) => {
    setSelectedRoomIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  };

  const selectedRoomsList = useMemo(
    () => rooms.filter((r) => selectedRoomIds.includes(r.id)),
    [rooms, selectedRoomIds]
  );

  const proceedToCheckout = (roomIdsToBook: number[]) => {
    if (roomIdsToBook.length === 0) return;
    const query = new URLSearchParams({
      roomIds: roomIdsToBook.join(','),
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children)
    });
    navigate(`/booking/checkout?${query.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-dark sm:text-sm">
          Bộ sưu tập 30 phòng vật lý
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal sm:text-5xl">
          Phòng Nghỉ &amp; Tình Trạng Trống
        </h1>
        <p className="mt-3 text-base leading-relaxed text-charcoal-light">
          Mỗi phòng sở hữu mã định danh vật lý riêng (`P101`–`P310`), được kiểm tra trùng lịch và
          bảo trì trực tiếp theo thời gian thực.
        </p>
      </div>

      {/* Filter Panel */}
      <Card className="border-champagne/30 bg-white">
        <form onSubmit={handleApplyFilter} className="space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-charcoal">
            <Filter className="h-4 w-4 text-forest" />
            Bộ lọc tìm phòng trống
          </div>

          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Ngày nhận phòng
              </label>
              <input
                type="date"
                min={todayIso()}
                value={checkIn}
                onChange={(e) => {
                  const val = e.target.value;
                  setCheckIn(val);
                  if (checkOut <= val) setCheckOut(addDaysIso(val, 1));
                }}
                className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Ngày trả phòng
              </label>
              <input
                type="date"
                min={addDaysIso(checkIn, 1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Số khách
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <select
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="h-11 rounded-lg border border-champagne/40 bg-ivory/40 px-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} người lớn
                    </option>
                  ))}
                </select>
                <select
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  className="h-11 rounded-lg border border-champagne/40 bg-ivory/40 px-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} trẻ em
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Hạng phòng
              </label>
              <select
                value={roomTypeId}
                onChange={(e) => setRoomTypeId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
              >
                <option value="">Tất cả hạng phòng</option>
                {roomTypes.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Giá tối thiểu (VND)
              </label>
              <input
                type="number"
                min={0}
                step={100000}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="VD: 1000000"
                className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Giá tối đa (VND)
              </label>
              <input
                type="number"
                min={0}
                step={100000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="VD: 5500000"
                className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Tiện nghi (từ khóa)
              </label>
              <input
                type="text"
                value={amenities}
                onChange={(e) => setAmenities(e.target.value)}
                placeholder="VD: Ban công, Bồn tắm"
                className="mt-1.5 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={includeUnavailable}
                  onChange={(e) => setIncludeUnavailable(e.target.checked)}
                  className="h-4 w-4 rounded border-champagne/50 text-forest focus:ring-forest"
                />
                Hiển thị cả phòng đã có lịch
              </label>
              <Button type="submit" variant="primary" className="h-11 w-full text-sm font-semibold">
                <Search className="h-4 w-4" />
                Kiểm tra phòng
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <IllustrativeNotice />

      {/* Selected multi-room bar */}
      {selectedRoomIds.length > 0 && (
        <div className="sticky bottom-4 z-30 flex flex-col items-start justify-between gap-3 rounded-xl border border-champagne/60 bg-charcoal p-5 text-ivory shadow-xl sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-champagne" />
            <div>
              <p className="text-base font-semibold">
                Đã chọn {selectedRoomIds.length}
                {targetRoomsCount > 1 ? ` / ${targetRoomsCount}` : ''} phòng:{' '}
                {selectedRoomsList.map((r) => r.roomCode).join(', ')}
              </p>
              <p className="text-sm text-ivory/75">
                {checkIn} → {checkOut} ({adults} người lớn, {children} trẻ em)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="border-ivory/35 text-ivory hover:bg-white/10"
              onClick={() => setSelectedRoomIds([])}
            >
              <X className="h-4 w-4" />
              Bỏ chọn
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => proceedToCheckout(selectedRoomIds)}
            >
              Tiếp tục đặt phòng ({selectedRoomIds.length})
            </Button>
          </div>
        </div>
      )}

      {/* Results — 3-Column Spacious Luxury Cards */}
      {loading ? (
        <LoadingState message="Đang kiểm tra phòng trống theo thời gian thực..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchRooms()} />
      ) : rooms.length === 0 ? (
        <EmptyState
          title="Không có phòng phù hợp"
          description="Thử thay đổi ngày nhận/trả phòng, số khách hoặc bỏ bớt bộ lọc tiện nghi."
          actionLabel="Đặt lại bộ lọc"
          onAction={() => {
            setRoomTypeId('');
            setMinPrice('');
            setMaxPrice('');
            setAmenities('');
            setIncludeUnavailable(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => {
            const primaryImg = room.images?.[0];
            const isSelected = selectedRoomIds.includes(room.id);
            return (
              <Card
                key={room.id}
                className="group flex flex-col overflow-hidden p-0 transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-64 overflow-hidden bg-ivory">
                  {primaryImg ? (
                    <img
                      src={resolveImageUrl(primaryImg.imageUrl)}
                      alt={primaryImg.altText || `Hình minh họa phòng ${room.roomCode}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-charcoal-muted">
                      Chưa có ảnh minh họa
                    </div>
                  )}
                  <div className="absolute left-3.5 top-3.5 flex gap-1.5">
                    <span className="rounded bg-charcoal/90 px-3 py-1 text-xs font-semibold tracking-wider text-champagne">
                      {room.roomCode}
                    </span>
                    <span className="rounded bg-white/95 px-3 py-1 text-xs font-medium text-charcoal">
                      Tầng {room.floor}
                    </span>
                  </div>
                  {room.hasIllustrativeImages && (
                    <span className="absolute bottom-2.5 right-2.5 rounded bg-charcoal/80 px-2.5 py-1 text-xs text-ivory">
                      Ảnh minh họa
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-[26px] font-semibold leading-snug text-charcoal">
                        Phòng {room.roomCode} — {room.roomType.name}
                      </h2>
                      <p className="mt-1 flex items-center gap-2 text-sm text-charcoal-muted">
                        <span className="inline-flex items-center gap-1">
                          <Maximize2 className="h-4 w-4 text-champagne-dark" />
                          {room.roomType.areaSqm} m²
                        </span>
                        <span>•</span>
                        <span>{room.roomType.bedDescription}</span>
                      </p>
                    </div>
                    {room.isAvailable ? (
                      <RoomStatusBadge status="ACTIVE" />
                    ) : (
                      <span className="shrink-0 rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-900">
                        Đã có lịch
                      </span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-charcoal-light">
                    {room.roomType.description}
                  </p>

                  <div className="mt-3.5 flex items-center gap-5 text-sm text-charcoal-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-forest" />
                      Tối đa {room.roomType.maxGuests} khách
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BedDouble className="h-4 w-4 text-forest" />
                      {room.roomType.bedCount} giường
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {room.roomType.amenities.slice(0, 4).map((am) => (
                      <span
                        key={am}
                        className="rounded-md bg-sage/60 px-2.5 py-1 text-xs font-medium text-charcoal"
                      >
                        {am}
                      </span>
                    ))}
                  </div>

                  <p className="mt-3.5 text-xs leading-relaxed text-charcoal-muted">
                    {room.roomType.cancellationPolicy}
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="border-t border-champagne/25 pt-4">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs uppercase tracking-wider text-charcoal-muted">
                          Giá mỗi đêm
                        </span>
                        <span className="font-serif text-2xl font-bold text-charcoal">
                          {formatVnd(room.effectivePrice)}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <Link
                          to={`/rooms/${room.id}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`}
                        >
                          <Button variant="outline" size="sm" className="w-full">
                            Xem chi tiết
                          </Button>
                        </Link>
                        <Button
                          variant={isSelected ? 'gold' : 'primary'}
                          size="sm"
                          disabled={!room.isAvailable}
                          onClick={() => toggleSelectRoom(room.id)}
                        >
                          {isSelected ? (
                            <>
                              <Check className="h-4 w-4" />
                              Đã chọn
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" />
                              Đặt phòng
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
