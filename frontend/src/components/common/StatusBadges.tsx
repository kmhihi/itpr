import { BookingStatus, PaymentStatus, RoomStatus } from '../../types';
import {
  BOOKING_STATUS_META,
  PAYMENT_STATUS_META,
  ROOM_STATUS_META
} from '../../utils/formatters';

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const meta = BOOKING_STATUS_META[status] ?? {
    label: status,
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-300'
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status] ?? {
    label: status,
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-300'
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function RoomStatusBadge({ status }: { status: RoomStatus }) {
  const meta = ROOM_STATUS_META[status] ?? {
    label: status,
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-300'
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
