import { BedDouble, CalendarDays, Loader2, Search, Users } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractApiErrorMessage } from '../../services/apiClient';
import { roomService } from '../../services/roomService';
import { addDaysIso, todayIso } from '../../utils/formatters';
import { Button } from './Button';

interface BookingSearchBarProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialRoomsCount?: number;
  initialAdults?: number;
  initialChildren?: number;
  className?: string;
}

export function BookingSearchBar({
  initialCheckIn,
  initialCheckOut,
  initialRoomsCount = 1,
  initialAdults = 2,
  initialChildren = 0,
  className = ''
}: BookingSearchBarProps) {
  const navigate = useNavigate();

  const [checkIn, setCheckIn] = useState(initialCheckIn || addDaysIso(todayIso(), 1));
  const [checkOut, setCheckOut] = useState(initialCheckOut || addDaysIso(todayIso(), 3));
  const [roomsCount, setRoomsCount] = useState(initialRoomsCount);
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);

  const [checking, setChecking] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  const [liveNotice, setLiveNotice] = useState('');

  const handleCheckAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    setAvailabilityError('');
    setLiveNotice('');

    if (checkOut <= checkIn) {
      setAvailabilityError('Ngày trả phòng phải sau ngày nhận phòng.');
      return;
    }

    setChecking(true);
    try {
      const perRoomAdults = Math.max(1, Math.ceil(adults / roomsCount));
      const perRoomChildren = Math.max(0, Math.ceil(children / roomsCount));
      const res = await roomService.searchRooms({
        checkIn,
        checkOut,
        adults: perRoomAdults,
        children: perRoomChildren
      });

      const params = new URLSearchParams({
        checkIn,
        checkOut,
        rooms: String(roomsCount),
        adults: String(adults),
        children: String(children)
      });

      if (res.rooms.length === 0) {
        setAvailabilityError(
          'Hiện chưa còn phòng trống phù hợp cho khoảng ngày và số khách này. Vui lòng thử ngày khác.'
        );
        return;
      }

      if (res.rooms.length < roomsCount) {
        setLiveNotice(
          `Hiện chỉ còn ${res.rooms.length} phòng trống (bạn đang tìm ${roomsCount} phòng). Đang chuyển sang danh sách phòng để bạn lựa chọn...`
        );
      }

      navigate(`/rooms?${params.toString()}`);
    } catch (err) {
      setAvailabilityError(
        extractApiErrorMessage(err, 'Không thể kiểm tra phòng trống từ máy chủ.')
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-champagne/35 bg-white p-6 shadow-[0_14px_45px_rgba(48,53,47,0.12)] sm:p-7 ${className}`}
    >
      <form
        onSubmit={(e) => void handleCheckAvailability(e)}
        className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Ngày nhận phòng
          </label>
          <div className="relative mt-2">
            <CalendarDays className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-champagne-dark" />
            <input
              type="date"
              required
              min={todayIso()}
              value={checkIn}
              onChange={(e) => {
                const nextIn = e.target.value;
                setCheckIn(nextIn);
                if (checkOut <= nextIn) setCheckOut(addDaysIso(nextIn, 1));
              }}
              className="h-11 w-full rounded-lg border border-champagne/40 bg-ivory/50 pl-9 pr-3 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Ngày trả phòng
          </label>
          <div className="relative mt-2">
            <CalendarDays className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-champagne-dark" />
            <input
              type="date"
              required
              min={addDaysIso(checkIn, 1)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="h-11 w-full rounded-lg border border-champagne/40 bg-ivory/50 pl-9 pr-3 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Số phòng
          </label>
          <div className="relative mt-2">
            <BedDouble className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-champagne-dark" />
            <select
              value={roomsCount}
              onChange={(e) => setRoomsCount(Number(e.target.value))}
              className="h-11 w-full rounded-lg border border-champagne/40 bg-ivory/50 pl-9 pr-3 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} phòng
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Người lớn
          </label>
          <div className="relative mt-2">
            <Users className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-champagne-dark" />
            <select
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="h-11 w-full rounded-lg border border-champagne/40 bg-ivory/50 pl-9 pr-3 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <option key={n} value={n}>
                  {n} người lớn
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Trẻ em
          </label>
          <select
            value={children}
            onChange={(e) => setChildren(Number(e.target.value))}
            className="mt-2 h-11 w-full rounded-lg border border-champagne/40 bg-ivory/50 px-3 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none"
          >
            {[0, 1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} trẻ em
              </option>
            ))}
          </select>
        </div>

        <div>
          <Button type="submit" variant="primary" className="h-11 w-full text-sm font-semibold" disabled={checking}>
            {checking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang kiểm tra...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Kiểm tra phòng
              </>
            )}
          </Button>
        </div>
      </form>

      {availabilityError && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          {availabilityError}
        </p>
      )}
      {liveNotice && (
        <p className="mt-3 rounded-lg border border-champagne/40 bg-ivory px-4 py-2.5 text-sm text-charcoal">
          {liveNotice}
        </p>
      )}
    </div>
  );
}
