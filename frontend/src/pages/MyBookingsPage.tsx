import { CalendarDays, ChevronLeft, ChevronRight, Eye, List, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadges';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StatusStates';
import { extractApiErrorMessage } from '../services/apiClient';
import { bookingService } from '../services/bookingService';
import { BookingRecord, BookingStatus, CustomerCalendarEvent } from '../types';
import {
  addDaysIso,
  formatDateVi,
  formatVnd,
  PAYMENT_METHOD_LABEL,
  todayIso
} from '../utils/formatters';

const STATUS_TABS: Array<{ value: '' | BookingStatus; label: string }> = [
  { value: '', label: 'Tất cả' },
  { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'PENDING_CONFIRMATION', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'CHECKED_IN', label: 'Đang lưu trú' },
  { value: 'CHECKED_OUT', label: 'Đã trả phòng' },
  { value: 'CANCELLED', label: 'Đã hủy' },
  { value: 'EXPIRED', label: 'Hết hạn' }
];

const CANCELLABLE_STATUSES: BookingStatus[] = [
  'PENDING_PAYMENT',
  'PENDING_CONFIRMATION',
  'CONFIRMED'
];

export function MyBookingsPage() {
  const [viewMode, setViewMode] = useState<'LIST' | 'CALENDAR'>('LIST');
  const [statusFilter, setStatusFilter] = useState<'' | BookingStatus>('');
  const [page, setPage] = useState(1);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [calendarEvents, setCalendarEvents] = useState<CustomerCalendarEvent[]>([]);
  const [calendarScope, setCalendarScope] = useState<'DAY' | 'WEEK' | 'MONTH'>('MONTH');
  const [focusDate, setFocusDate] = useState(todayIso());
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (viewMode === 'LIST') {
        const res = await bookingService.listMyBookings({
          status: statusFilter || undefined,
          page,
          limit: 8
        });
        setBookings(res.items);
        setTotalPages(Math.max(1, res.meta.totalPages));
      } else {
        const events = await bookingService.getMyBookingsCalendar();
        setCalendarEvents(events);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải danh sách đặt phòng.'));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, viewMode]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async (reason?: string) => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingService.cancelMyBooking(cancelTarget.bookingCode, reason);
      setActionMessage(`Đã hủy đơn ${cancelTarget.bookingCode} theo chính sách.`);
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể hủy đơn đặt phòng.'));
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const monthGrid = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(Date.UTC(year, month, 1));
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const startWeekday = (firstDay.getUTCDay() + 6) % 7; // Monday = 0
    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < startWeekday; i += 1) cells.push({ iso: null, day: null });
    for (let d = 1; d <= daysInMonth; d += 1) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ iso: `${year}-${mm}-${dd}`, day: d });
    }
    return cells;
  }, [calendarMonth]);

  const shiftMonth = (delta: number) => {
    setCalendarMonth((prev) => {
      const dt = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
            Quản lý đặt phòng cá nhân
          </span>
          <h1 className="mt-1 text-3xl font-bold text-brown">Đơn Đặt Phòng Của Tôi</h1>
          <p className="mt-1 text-sm text-brown-muted">
            Theo dõi riêng biệt trạng thái đặt phòng và trạng thái thanh toán cho mọi chuyến lưu trú.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-brown/15 bg-beige/60 p-1">
          <button
            type="button"
            onClick={() => setViewMode('LIST')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              viewMode === 'LIST' ? 'bg-brown text-cream' : 'text-brown hover:bg-white/60'
            }`}
          >
            <List className="h-4 w-4" />
            Danh sách
          </button>
          <button
            type="button"
            onClick={() => setViewMode('CALENDAR')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              viewMode === 'CALENDAR' ? 'bg-brown text-cream' : 'text-brown hover:bg-white/60'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Lịch lưu trú
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {actionMessage}
        </div>
      )}

      {viewMode === 'LIST' && (
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value || 'ALL'}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.value
                  ? 'border-brown bg-brown text-cream'
                  : 'border-brown/20 bg-white text-brown hover:bg-beige'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <LoadingState message="Đang tải đơn đặt phòng của bạn..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadBookings()} />
      ) : viewMode === 'LIST' ? (
        bookings.length === 0 ? (
          <EmptyState
            title="Bạn chưa có đơn đặt phòng nào"
            description="Hãy khám phá các phòng trống theo ngày bạn dự định lưu trú."
            actionLabel="Tìm phòng trống"
            onAction={() => {
              window.location.href = '/rooms';
            }}
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const roomCodes = booking.bookingRooms.map((br) => br.room.roomCode).join(', ');
              const canCancel = CANCELLABLE_STATUSES.includes(booking.bookingStatus);
              return (
                <Card key={booking.id} className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-brown">
                        {booking.bookingCode}
                      </span>
                      <BookingStatusBadge status={booking.bookingStatus} />
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </div>

                    <p className="text-sm font-medium text-ink">
                      Phòng: <span className="font-semibold text-brown">{roomCodes}</span> •{' '}
                      {formatDateVi(booking.checkInDate)} → {formatDateVi(booking.checkOutDate)} (
                      {booking.nightsCount} đêm)
                    </p>

                    <p className="text-xs text-brown-muted">
                      Phương thức: {PAYMENT_METHOD_LABEL[booking.paymentMethod]} • Khách:{' '}
                      {booking.adultsCount} người lớn, {booking.childrenCount} trẻ em
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 md:items-end">
                    <div className="text-left md:text-right">
                      <span className="text-xs text-brown-muted">Tổng thanh toán</span>
                      <div className="font-serif text-xl font-bold text-brown">
                        {formatVnd(booking.totalAmount)}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link to={`/bookings/${booking.bookingCode}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                          Chi tiết
                        </Button>
                      </Link>
                      {canCancel && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <XCircle className="h-4 w-4" />
                          Hủy đơn
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Trang trước
                </Button>
                <span className="text-xs font-medium text-brown-muted">
                  Trang {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Trang sau
                </Button>
              </div>
            )}
          </div>
        )
      ) : (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-brown/15 bg-beige/60 p-1">
              {(
                [
                  ['DAY', 'Ngày'],
                  ['WEEK', 'Tuần'],
                  ['MONTH', 'Tháng']
                ] as const
              ).map(([scope, label]) => (
                <button
                  key={scope}
                  type="button"
                  onClick={() => setCalendarScope(scope)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    calendarScope === scope ? 'bg-brown text-cream' : 'text-brown hover:bg-white/60'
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
                onClick={() => {
                  if (calendarScope === 'MONTH') shiftMonth(-1);
                  else setFocusDate((d) => addDaysIso(d, calendarScope === 'WEEK' ? -7 : -1));
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="min-w-[140px] text-center text-sm font-bold text-brown">
                {calendarScope === 'MONTH'
                  ? `Tháng ${calendarMonth.month + 1}/${calendarMonth.year}`
                  : calendarScope === 'WEEK'
                    ? `${formatDateVi(focusDate)} → ${formatDateVi(addDaysIso(focusDate, 6))}`
                    : `Ngày ${formatDateVi(focusDate)}`}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (calendarScope === 'MONTH') shiftMonth(1);
                  else setFocusDate((d) => addDaysIso(d, calendarScope === 'WEEK' ? 7 : 1));
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {calendarScope === 'DAY' ? (
            <div className="space-y-3">
              {(() => {
                const dayEvents = calendarEvents.filter(
                  (ev) => ev.start <= focusDate && ev.end > focusDate
                );
                return dayEvents.length === 0 ? (
                  <p className="rounded-lg bg-beige/40 p-6 text-center text-sm text-brown-muted">
                    Không có lịch lưu trú nào trong ngày {formatDateVi(focusDate)}.
                  </p>
                ) : (
                  dayEvents.map((ev) => (
                    <Link
                      key={ev.id}
                      to={`/bookings/${ev.bookingCode}`}
                      className="flex items-center justify-between rounded-xl border border-brown/15 bg-cream p-4 hover:border-gold"
                    >
                      <div>
                        <p className="font-semibold text-brown">{ev.title}</p>
                        <p className="text-xs text-brown-muted">
                          {formatDateVi(ev.start)} → {formatDateVi(ev.end)}
                        </p>
                      </div>
                      <span className="font-serif text-base font-bold text-brown">
                        {formatVnd(ev.totalAmount)}
                      </span>
                    </Link>
                  ))
                );
              })()}
            </div>
          ) : calendarScope === 'WEEK' ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
              {Array.from({ length: 7 }, (_, idx) => addDaysIso(focusDate, idx)).map((iso) => {
                const dayEvents = calendarEvents.filter((ev) => ev.start <= iso && ev.end > iso);
                return (
                  <div
                    key={iso}
                    className="min-h-[110px] rounded-lg border border-brown/10 bg-cream/50 p-2"
                  >
                    <div className="text-xs font-bold text-brown">{formatDateVi(iso).slice(0, 5)}</div>
                    <div className="mt-1.5 space-y-1">
                      {dayEvents.map((ev) => (
                        <Link
                          key={ev.id}
                          to={`/bookings/${ev.bookingCode}`}
                          className="block truncate rounded bg-brown px-1.5 py-1 text-[10px] font-medium text-gold"
                        >
                          {ev.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-brown-muted">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => (
                  <div key={w} className="py-1">
                    {w}
                  </div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1.5">
                {monthGrid.map((cell, idx) => {
                  if (!cell.iso || !cell.day) {
                    return <div key={`empty-${idx}`} className="min-h-[82px] rounded-lg bg-beige/30" />;
                  }
                  const dayEvents = calendarEvents.filter(
                    (ev) => ev.start <= cell.iso! && ev.end > cell.iso!
                  );
                  return (
                    <div
                      key={cell.iso}
                      className="min-h-[82px] rounded-lg border border-brown/10 bg-cream/50 p-1.5"
                    >
                      <div className="text-right text-[11px] font-semibold text-brown-muted">
                        {cell.day}
                      </div>
                      <div className="mt-1 space-y-1">
                        {dayEvents.map((ev) => (
                          <Link
                            key={ev.id}
                            to={`/bookings/${ev.bookingCode}`}
                            className="block truncate rounded bg-brown px-1.5 py-0.5 text-[10px] font-medium text-gold hover:bg-brown-light"
                            title={`${ev.title} (${ev.start} -> ${ev.end})`}
                          >
                            {ev.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={`Xác nhận hủy đơn ${cancelTarget?.bookingCode ?? ''}`}
        description="Hệ thống áp dụng chính sách hoàn tiền theo thời điểm hủy (miễn phí trước 48h, 72h với Suite; 50% từ 24-48h; không hoàn tiền dưới 24h)."
        confirmLabel="Xác nhận hủy đơn"
        requireReason
        reasonLabel="Lý do hủy đơn"
        reasonPlaceholder="Ví dụ: Thay đổi lịch trình công tác..."
        isSubmitting={cancelling}
        onConfirm={(reason) => handleConfirmCancel(reason)}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
