export type UserRole = 'CUSTOMER' | 'ADMIN';

export type RoomStatus = 'ACTIVE' | 'MAINTENANCE' | 'DISCONTINUED';

export type PaymentMethod = 'VNPAY' | 'PAY_AT_HOTEL';

export type BookingStatus =
  | 'PENDING_PAYMENT'
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELLED'
  | 'EXPIRED';

export type PaymentStatus =
  | 'UNPAID'
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedData<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface HealthData {
  backend: {
    status: 'UP';
    orm?: string;
    environment: string;
    uptimeSeconds: number;
  };
  database: {
    status: 'CONNECTED' | 'DISCONNECTED';
    latencyMs: number;
    errorMessage?: string;
  };
  responseTimeMs: number;
  timestamp: string;
}

export interface RoomImageItem {
  id: number;
  roomTypeId: number;
  roomId: number | null;
  imageUrl: string;
  isIllustrative: boolean;
  isPrimary: boolean;
  displayOrder: number;
  altText: string | null;
}

export interface RoomTypeInfo {
  id: number;
  name: string;
  slug: string;
  description: string;
  basePrice?: number;
  taxRate: number;
  serviceFeeRate: number;
  maxAdults: number;
  maxChildren: number;
  maxGuests: number;
  bedCount: number;
  bedDescription: string;
  areaSqm: number;
  amenities: string[];
  checkinPolicy: string;
  cancellationPolicy: string;
  roomCount?: number;
  images?: RoomImageItem[];
}

export interface HotelPoliciesPayload {
  hotel: {
    name: string;
    tagline: string;
    address: string;
    phone: string;
    email: string;
    checkInTime: string;
    checkOutTime: string;
    description: string;
  };
  policies: {
    booking: string;
    cancellation: string;
    refund: string;
  };
  illustrativeImagesNotice: string;
}

export interface PublicRoomItem {
  id: number;
  roomCode: string;
  floor: number;
  status: RoomStatus;
  effectivePrice: number;
  isAvailable: boolean;
  hasIllustrativeImages: boolean;
  illustrativeNotice: string | null;
  images: RoomImageItem[];
  roomType: RoomTypeInfo;
}

export interface RoomReviewItem {
  id: number;
  rating: number;
  comment: string;
  authorName: string;
  createdAt: string;
}

export interface PublicRoomDetail {
  id: number;
  roomCode: string;
  floor: number;
  status: RoomStatus;
  effectivePrice: number;
  hasIllustrativeImages: boolean;
  illustrativeNotice: string | null;
  images: RoomImageItem[];
  roomType: RoomTypeInfo;
  reviews: RoomReviewItem[];
}

export interface RoomCalendarRange {
  startDate: string;
  endDate: string;
  type: string;
}

export interface RoomPublicCalendarResponse {
  roomId: number;
  roomCode: string;
  roomStatus: RoomStatus;
  unavailableRanges: RoomCalendarRange[];
}

export interface QuoteRoomLine {
  roomId: number;
  roomCode: string;
  roomTypeId: number;
  roomTypeName: string;
  pricePerNight: number;
  subtotal: number;
  taxAmount: number;
  surchargeAmount: number;
  maxAdults: number;
  maxChildren: number;
  maxGuests: number;
  cancellationPolicy: string;
}

export interface BookingQuote {
  isAvailable: boolean;
  checkInDate: string;
  checkOutDate: string;
  nightsCount: number;
  roomSubtotal: number;
  taxAmount: number;
  surchargeAmount: number;
  totalAmount: number;
  rooms: QuoteRoomLine[];
  policies: {
    booking: string;
    cancellation: string;
    refund: string;
  };
}

export interface BookingRoomRecord {
  id: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
  pricePerNight: string | number;
  subtotal: string | number;
  room: {
    id: number;
    roomCode: string;
    floor: number;
    roomTypeId: number;
    roomType: RoomTypeInfo & { roomImages?: RoomImageItem[] };
  };
}

export interface PaymentRecord {
  id: number;
  bookingId: number;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  gatewayTransactionNo: string | null;
  gatewayResponseCode: string | null;
  signatureVerified?: boolean;
  callbackPayload?: Record<string, unknown> | null;
  amount: string | number;
  refundedAmount: string | number;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  note: string | null;
  createdAt: string;
  booking?: {
    bookingCode: string;
    guestName: string;
    guestPhone: string;
    bookingStatus: BookingStatus;
    totalAmount?: string | number;
    statusLogs?: BookingStatusLogItem[];
  };
  recorder?: { id: number; fullName: string } | null;
}

export interface BookingStatusLogItem {
  id: number;
  bookingId: number;
  fromBookingStatus: BookingStatus | null;
  toBookingStatus: BookingStatus;
  fromPaymentStatus: PaymentStatus | null;
  toPaymentStatus: PaymentStatus;
  changedBy: number | null;
  actorRole: string;
  note: string | null;
  createdAt: string;
  booking?: { bookingCode: string };
  actor?: { id: number; fullName: string; email: string } | null;
}

export interface BookingRecord {
  id: number;
  bookingCode: string;
  userId: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  adultsCount: number;
  childrenCount: number;
  checkInDate: string;
  checkOutDate: string;
  nightsCount: number;
  roomSubtotal: string | number;
  taxAmount: string | number;
  surchargeAmount: string | number;
  totalAmount: string | number;
  paymentMethod: PaymentMethod;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  holdExpiresAt: string | null;
  policyAcceptedAt: string;
  specialRequests: string | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  createdAt: string;
  bookingRooms: BookingRoomRecord[];
  payments: PaymentRecord[];
  statusLogs?: BookingStatusLogItem[];
  review?: {
    id: number;
    rating: number;
    comment: string;
    createdAt: string;
  } | null;
}

export interface CustomerCalendarEvent {
  id: number;
  bookingCode: string;
  title: string;
  start: string;
  end: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  colorCode: 'GREEN' | 'RED' | 'YELLOW' | 'GRAY' | 'PURPLE';
  totalAmount: number;
}

export interface VnpayReturnView {
  signatureValid: boolean;
  isSandboxMode?: boolean;
  transactionRef: string;
  bookingCode: string;
  paymentMethod: PaymentMethod;
  authoritativeBookingStatus: BookingStatus;
  authoritativePaymentStatus: PaymentStatus;
  gatewayResponseCode?: string | null;
  amount: number;
  paidAt: string | null;
  note?: string | null;
  checkInDate: string;
  checkOutDate: string;
  nightsCount: number;
  rooms: Array<{ roomCode: string; roomTypeName: string }>;
}

export type DashboardPeriod = 'day' | 'week' | 'month';

export interface DashboardKpis {
  period?: DashboardPeriod;
  totalRooms: number;
  availableRoomsToday: number;
  reservedRoomsToday: number;
  occupiedRoomsToday: number;
  maintenanceRoomsToday: number;
  todayBookingsCount: number;
  periodBookingsCount?: number;
  totalBookingsCount?: number;
  pendingConfirmationCount: number;
  confirmedBookingsCount?: number;
  upcomingBookingsCount: number;
  cancelledBookingsCount: number;
  todayRevenue: number;
  monthlyRevenue: number;
  periodRevenue?: number;
  unpaidTransactionsCount?: number;
  unpaidAmount?: number;
}

export interface DashboardCharts {
  year: number;
  monthlyRevenue: Array<{ month: number; revenue: number }>;
  monthlyBookingsAndOccupancy: Array<{
    month: number;
    bookingsCount: number;
    occupiedNights: number;
    occupancyRatePercent: number;
  }>;
  bookingStatusDistribution: Array<{ status: BookingStatus; count: number }>;
  cancellationRatePercent?: number;
  paymentMethodBreakdown?: Array<{
    paymentMethod: PaymentMethod;
    transactionsCount: number;
    netRevenue: number;
  }>;
  roomTypePerformance?: Array<{
    roomTypeId: number;
    roomTypeName: string;
    totalPhysicalRooms: number;
    bookingsCount: number;
    bookedNights: number;
    settledRoomRevenue: number;
  }>;
}

export type CalendarColorCode = 'GREEN' | 'RED' | 'YELLOW' | 'GRAY' | 'PURPLE';

export interface AdminCalendarTimelineBooking {
  kind: 'BOOKING';
  bookingId: number;
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  startDate: string;
  endDate: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  color: CalendarColorCode;
}

export interface AdminCalendarTimelineBlock {
  kind: 'BLOCK';
  blockId: number;
  blockType: 'MAINTENANCE' | 'INSPECTION' | 'ADMIN_HOLD';
  reason: string;
  startDate: string;
  endDate: string;
  color: CalendarColorCode;
}

export interface AdminCalendarRoom {
  roomId: number;
  roomCode: string;
  floor: number;
  roomStatus: RoomStatus;
  roomTypeName: string;
  timelineEvents: Array<AdminCalendarTimelineBooking | AdminCalendarTimelineBlock>;
}

export interface AdminCalendarResponse {
  from: string;
  to: string;
  legend: Record<CalendarColorCode, string>;
  rooms: AdminCalendarRoom[];
}

export interface AdminRoomItem {
  id: number;
  roomCode: string;
  roomTypeId: number;
  floor: number;
  customPrice: string | number | null;
  status: RoomStatus;
  notes: string | null;
  roomType: RoomTypeInfo;
  roomImages: RoomImageItem[];
  _count: { bookingRooms: number };
}

export interface AdminCustomerItem {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  _count: { bookings: number };
}

export interface AdminCustomerDetail extends AdminCustomerItem {
  role: UserRole;
  bookings: BookingRecord[];
}

export interface AdminAccountItem {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
  _count: { bookings: number };
}
