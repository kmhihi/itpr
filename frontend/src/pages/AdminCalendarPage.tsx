import { CalendarDays, ChevronLeft, ChevronRight, Lock, Unlock } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { adminService } from '../services/adminService';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import {
  AdminCalendarResponse,
  AdminCalendarRoom,
  AdminCalendarTimelineBlock,
  AdminCalendarTimelineBooking,
  CalendarColorCode,
  RoomTypeInfo
} from '../types';
import { addDaysIso, formatDateVi, formatVnd, todayIso } from '../utils/formatters';

const CELL_COLOR_CLASSES: Record<CalendarColorCode, string> = {
  GREEN: 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100',
  RED: 'bg-red-500 border-red-600 text-white hover:bg-red-600',
  YELLOW: 'bg-amber-400 border-amber-500 text-brown hover:bg-amber-500',
  GRAY: 'bg-zinc-400 border-zinc-500 text-white hover:bg-zinc-500',
  PURPLE: 'bg-purple-500 border-purple-600 text-white hover:bg-purple-600'
};

export function AdminCalendarPage() {
  const [fromDate, setFromDate] = useState(todayIso());
  const [daysSpan, setDaysSpan] = useState(7);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [floor, setFloor] = useState('');
  const [roomTypeId, setRoomTypeId] = useState('');
  const [bookingStatus, setBookingStatus] = useState('');

  const [allRoomOptions, setAllRoomOptions] = useState<Array<{ id: number; roomCode: string; roomTypeName: string }>>([]);
  const [roomTypes, setRoomTypes] = useState<RoomTypeInfo[]>([]);
  const [calendar, setCalendar] = useState<AdminCalendarResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Modal state for Booking inspection or Creating Room Block
  const [selectedBooking, setSelectedBooking] = useState<{
    room: AdminCalendarRoom;
    event: AdminCalendarTimelineBooking;
  } | null>(null);
  const [blockToUnlock, setBlockToUnlock] = useState<{
    room: AdminCalendarRoom;
    event: AdminCalendarTimelineBlock;
  } | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockRoomId, setBlockRoomId] = useState<number>(0);
  const [blockStartDate, setBlockStartDate] = useState(todayIso());
  const [blockEndDate, setBlockEndDate] = useState(addDaysIso(todayIso(), 2));
  const [blockType, setBlockType] = useState<'MAINTENANCE' | 'INSPECTION' | 'ADMIN_HOLD'>(
    'MAINTENANCE'
  );
  const [blockReason, setBlockReason] = useState('');
  const [creatingBlock, setCreatingBlock] = useState(false);
  const [blockError, setBlockError] = useState('');

  const toDate = useMemo(() => addDaysIso(fromDate, daysSpan), [fromDate, daysSpan]);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [calRes, rtRes, roomsRes] = await Promise.all([
        adminService.getMasterCalendar({
          from: fromDate,
          to: toDate,
          roomId: selectedRoomId ? Number(selectedRoomId) : undefined,
          floor: floor ? Number(floor) : undefined,
          roomTypeId: roomTypeId ? Number(roomTypeId) : undefined,
          bookingStatus: bookingStatus
            ? (bookingStatus as 'PENDING_PAYMENT' | 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'CHECKED_IN')
            : undefined
        }),
        roomService.listRoomTypes(),
        adminService.listRooms()
      ]);
      setCalendar(calRes);
      setRoomTypes(rtRes.roomTypes);
      setAllRoomOptions(
        roomsRes
          .filter((r) => r.status !== 'DISCONTINUED')
          .map((r) => ({ id: r.id, roomCode: r.roomCode, roomTypeName: r.roomType.name }))
      );
      if (calRes.rooms.length > 0 && blockRoomId === 0) {
        setBlockRoomId(calRes.rooms[0].roomId);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải Booking Calendar tổng thể.'));
    } finally {
      setLoading(false);
    }
  }, [blockRoomId, bookingStatus, floor, fromDate, roomTypeId, selectedRoomId, toDate]);

  useEffect(() => {
    void loadCalendar();
  }, [loadCalendar]);

  const dateColumns = useMemo(
    () => Array.from({ length: daysSpan }, (_, idx) => addDaysIso(fromDate, idx)),
    [daysSpan, fromDate]
  );

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setBlockError('');
    setCreatingBlock(true);
    try {
      await adminService.createRoomBlock({
        roomId: blockRoomId,
        startDate: blockStartDate,
        endDate: blockEndDate,
        blockType,
        reason: blockReason.trim()
      });
      setBlockModalOpen(false);
      setBlockReason('');
      setFeedback('Đã tạo lịch khóa/bảo trì phòng thành công.');
      await loadCalendar();
    } catch (err) {
      setBlockError(extractApiErrorMessage(err, 'Không thể khóa phòng (có thể bị trùng lịch đặt).'));
    } finally {
      setCreatingBlock(false);
    }
  };

  const handleConfirmUnlock = async () => {
    if (!blockToUnlock) return;
    setUnlocking(true);
    try {
      await adminService.deactivateRoomBlock(blockToUnlock.event.blockId);
      setFeedback(`Đã mở khóa lịch cho phòng ${blockToUnlock.room.roomCode}.`);
      setBlockToUnlock(null);
      await loadCalendar();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể mở khóa lịch phòng.'));
      setBlockToUnlock(null);
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
            Ma trận điều phối 30 phòng vật lý
          </span>
          <h1 className="mt-1 text-2xl font-bold text-brown sm:text-3xl">
            Master Booking Calendar (5 Màu)
          </h1>
          <p className="mt-1 text-sm text-brown-muted">
            Bấm vào ô trống để khóa bảo trì phòng, bấm vào ô đơn đặt để xem chi tiết, hoặc bấm vào ô xám để mở khóa.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setBlockError('');
            setBlockModalOpen(true);
          }}
        >
          <Lock className="h-4 w-4" />
          Khóa / Bảo trì phòng
        </Button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {/* Filters & Legend */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brown/10 pb-3">
          <div className="inline-flex rounded-xl border border-brown/15 bg-beige/60 p-1">
            {(
              [
                [1, 'Theo Ngày'],
                [7, 'Theo Tuần (7 ngày)'],
                [14, '2 Tuần'],
                [30, 'Theo Tháng (30 ngày)']
              ] as const
            ).map(([span, label]) => (
              <button
                key={span}
                type="button"
                onClick={() => setDaysSpan(span)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  daysSpan === span ? 'bg-brown text-cream' : 'text-brown hover:bg-white/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFromDate(addDaysIso(fromDate, -daysSpan))}
            >
              <ChevronLeft className="h-4 w-4" />
              Trước
            </Button>
            <Button variant="outline" size="sm" onClick={() => setFromDate(todayIso())}>
              Hôm nay
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFromDate(addDaysIso(fromDate, daysSpan))}
            >
              Sau
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-semibold text-brown">Từ ngày</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown">Phạm vi phòng</label>
            <select
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
            >
              <option value="">Toàn bộ khách sạn</option>
              {allRoomOptions.map((rm) => (
                <option key={rm.id} value={rm.id}>
                  Riêng phòng {rm.roomCode} ({rm.roomTypeName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown">Tầng</label>
            <select
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
            >
              <option value="">Tất cả tầng</option>
              <option value="1">Tầng 1 (P101–P110)</option>
              <option value="2">Tầng 2 (P201–P210)</option>
              <option value="3">Tầng 3 (P301–P310)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown">Hạng phòng</label>
            <select
              value={roomTypeId}
              onChange={(e) => setRoomTypeId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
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
            <label className="block text-xs font-semibold text-brown">Trạng thái đơn</label>
            <select
              value={bookingStatus}
              onChange={(e) => setBookingStatus(e.target.value)}
              className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
            >
              <option value="">Tất cả đơn hoạt động</option>
              <option value="CONFIRMED">Đã xác nhận</option>
              <option value="CHECKED_IN">Đang lưu trú</option>
              <option value="PENDING_CONFIRMATION">Chờ xác nhận</option>
              <option value="PENDING_PAYMENT">Chờ thanh toán</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-brown/10 pt-3 text-xs">
          {(
            [
              ['GREEN', 'Phòng trống', 'bg-emerald-200 border-emerald-400'],
              ['RED', 'Đã xác nhận / Đang ở', 'bg-red-500 border-red-600'],
              ['YELLOW', 'Chờ xác nhận', 'bg-amber-400 border-amber-500'],
              ['PURPLE', 'Chờ thanh toán / Giữ chỗ', 'bg-purple-500 border-purple-600'],
              ['GRAY', 'Bảo trì / Khóa lịch', 'bg-zinc-400 border-zinc-500']
            ] as const
          ).map(([code, label, swatch]) => (
            <span key={code} className="inline-flex items-center gap-1.5 text-brown">
              <span className={`h-3.5 w-3.5 rounded border ${swatch}`} />
              <span>{calendar?.legend?.[code] ?? label}</span>
            </span>
          ))}
        </div>
      </Card>

      {loading ? (
        <LoadingState message="Đang đồng bộ Booking Calendar từ MySQL..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadCalendar()} />
      ) : !calendar || calendar.rooms.length === 0 ? (
        <EmptyState title="Không có phòng nào khớp bộ lọc" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-brown/15 bg-beige/70">
                <th className="sticky left-0 z-10 min-w-[145px] bg-beige px-3 py-2.5 font-bold text-brown">
                  Phòng / Hạng
                </th>
                {dateColumns.map((iso) => (
                  <th
                    key={iso}
                    className="min-w-[68px] border-l border-brown/10 px-1.5 py-2 text-center font-semibold text-brown"
                  >
                    {formatDateVi(iso).slice(0, 5)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brown/10">
              {calendar.rooms.map((room) => (
                <tr key={room.roomId} className="hover:bg-cream/50">
                  <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-brown shadow-[1px_0_0_rgba(44,30,22,0.1)]">
                    <div className="font-bold">{room.roomCode}</div>
                    <div className="text-[10px] text-brown-muted">
                      T{room.floor} • {room.roomTypeName}
                    </div>
                  </td>

                  {dateColumns.map((dayIso) => {
                    const nextDayIso = addDaysIso(dayIso, 1);
                    const matching = room.timelineEvents.find(
                      (ev) => ev.startDate < nextDayIso && ev.endDate > dayIso
                    );

                    const color: CalendarColorCode = matching
                      ? matching.color
                      : room.roomStatus === 'MAINTENANCE'
                        ? 'GRAY'
                        : 'GREEN';

                    return (
                      <td key={dayIso} className="border-l border-brown/10 p-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (!matching) {
                              setBlockRoomId(room.roomId);
                              setBlockStartDate(dayIso);
                              setBlockEndDate(nextDayIso);
                              setBlockError('');
                              setBlockModalOpen(true);
                            } else if (matching.kind === 'BOOKING') {
                              setSelectedBooking({ room, event: matching });
                            } else {
                              setBlockToUnlock({ room, event: matching });
                            }
                          }}
                          title={
                            matching
                              ? matching.kind === 'BOOKING'
                                ? `${matching.bookingCode} (${matching.bookingStatus})`
                                : `Khóa (${matching.blockType}): ${matching.reason}`
                              : `${room.roomCode} trống ngày ${formatDateVi(dayIso)}`
                          }
                          className={`block h-8 w-full truncate rounded border px-1 text-[10px] font-semibold transition ${CELL_COLOR_CLASSES[color]}`}
                        >
                          {matching
                            ? matching.kind === 'BOOKING'
                              ? matching.bookingCode.slice(-6)
                              : 'KHÓA'
                            : ''}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Selected Booking Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl">
            <div className="flex items-center gap-2 text-brown">
              <CalendarDays className="h-5 w-5 text-gold-dark" />
              <h3 className="font-serif text-lg font-bold">
                Đơn {selectedBooking.event.bookingCode}
              </h3>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p>
                <strong>Phòng:</strong> {selectedBooking.room.roomCode} (
                {selectedBooking.room.roomTypeName})
              </p>
              <p>
                <strong>Lưu trú:</strong> {formatDateVi(selectedBooking.event.startDate)} →{' '}
                {formatDateVi(selectedBooking.event.endDate)}
              </p>
              <p>
                <strong>Tổng tiền:</strong> {formatVnd(selectedBooking.event.totalAmount)}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <BookingStatusBadge status={selectedBooking.event.bookingStatus} />
                <PaymentStatusBadge status={selectedBooking.event.paymentStatus} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedBooking(null)}>
                Đóng
              </Button>
              <Link to={`/admin/bookings?search=${selectedBooking.event.bookingCode}`}>
                <Button variant="primary" size="sm">
                  Xử lý trong Quản lý đơn
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Create Room Block Modal */}
      {blockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleCreateBlock(e)}
            className="w-full max-w-md space-y-4 rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-brown">
              Khóa lịch / Bảo trì phòng
            </h3>
            {blockError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                {blockError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-brown">Phòng</label>
              <select
                value={blockRoomId}
                onChange={(e) => setBlockRoomId(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              >
                {calendar?.rooms.map((r) => (
                  <option key={r.roomId} value={r.roomId}>
                    {r.roomCode} — {r.roomTypeName}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brown">Từ ngày</label>
                <input
                  type="date"
                  min={todayIso()}
                  required
                  value={blockStartDate}
                  onChange={(e) => setBlockStartDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Đến ngày (trả)</label>
                <input
                  type="date"
                  min={addDaysIso(blockStartDate, 1)}
                  required
                  value={blockEndDate}
                  onChange={(e) => setBlockEndDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Loại khóa</label>
              <select
                value={blockType}
                onChange={(e) =>
                  setBlockType(e.target.value as 'MAINTENANCE' | 'INSPECTION' | 'ADMIN_HOLD')
                }
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              >
                <option value="MAINTENANCE">Bảo trì kỹ thuật (MAINTENANCE)</option>
                <option value="INSPECTION">Kiểm tra định kỳ (INSPECTION)</option>
                <option value="ADMIN_HOLD">Giữ phòng nội bộ (ADMIN_HOLD)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Lý do</label>
              <input
                type="text"
                required
                minLength={3}
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="VD: Bảo dưỡng điều hòa định kỳ"
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setBlockModalOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={creatingBlock}>
                {creatingBlock ? 'Đang khóa...' : 'Xác nhận khóa lịch'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Unlock Block Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(blockToUnlock)}
        title={`Mở khóa lịch phòng ${blockToUnlock?.room.roomCode ?? ''}`}
        description={`Loại: ${blockToUnlock?.event.blockType ?? ''} — ${blockToUnlock?.event.reason ?? ''}. Bạn có muốn mở lại phòng để khách đặt?`}
        confirmLabel="Mở khóa phòng"
        variant="primary"
        isSubmitting={unlocking}
        onConfirm={() => handleConfirmUnlock()}
        onCancel={() => setBlockToUnlock(null)}
      />
      {blockToUnlock && <Unlock className="hidden" />}
    </div>
  );
}
