import { BookingStatus, PaymentMethod, PaymentStatus, RoomStatus } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveImageUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${SERVER_ORIGIN}${url}`;
  }
  return `${SERVER_ORIGIN}/${url}`;
}

export function formatVnd(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return '0 ₫';
  return `${Math.round(num).toLocaleString('vi-VN')} ₫`;
}

export function formatDateOnlyIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayIso(): string {
  return formatDateOnlyIso(new Date());
}

export function addDaysIso(baseIso: string, offsetDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + offsetDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatDateVi(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const datePart = dateStr.slice(0, 10);
  const [y, m, d] = datePart.split('-');
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}

export function formatDateTimeVi(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  PENDING_PAYMENT: {
    label: 'Chờ thanh toán',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300'
  },
  PENDING_CONFIRMATION: {
    label: 'Chờ xác nhận',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300'
  },
  CHECKED_IN: {
    label: 'Đang lưu trú',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300'
  },
  CHECKED_OUT: {
    label: 'Đã trả phòng',
    badgeClass: 'bg-stone-200 text-stone-800 border-stone-300'
  },
  CANCELLED: {
    label: 'Đã hủy',
    badgeClass: 'bg-red-100 text-red-900 border-red-300'
  },
  EXPIRED: {
    label: 'Hết hạn giữ chỗ',
    badgeClass: 'bg-zinc-200 text-zinc-700 border-zinc-300'
  }
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  UNPAID: {
    label: 'Chưa thanh toán',
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-300'
  },
  PENDING: {
    label: 'Đang xử lý thanh toán',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300'
  },
  SUCCESS: {
    label: 'Đã thanh toán',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300'
  },
  FAILED: {
    label: 'Thanh toán thất bại',
    badgeClass: 'bg-red-100 text-red-900 border-red-300'
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300'
  },
  PARTIALLY_REFUNDED: {
    label: 'Hoàn tiền một phần',
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300'
  }
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  VNPAY: 'VNPay (Trực tuyến)',
  PAY_AT_HOTEL: 'Thanh toán tại khách sạn'
};

export const ROOM_STATUS_META: Record<RoomStatus, { label: string; badgeClass: string }> = {
  ACTIVE: {
    label: 'Sẵn sàng',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300'
  },
  MAINTENANCE: {
    label: 'Bảo trì',
    badgeClass: 'bg-zinc-200 text-zinc-800 border-zinc-300'
  },
  DISCONTINUED: {
    label: 'Ngừng khai thác',
    badgeClass: 'bg-red-100 text-red-900 border-red-300'
  }
};
