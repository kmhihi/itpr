import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import {
  AdminAccountItem,
  AdminCalendarRoom,
  AdminRoomItem,
  AuthUser,
  BookingQuote,
  BookingRecord,
  BookingStatus,
  BookingStatusLogItem,
  CustomerCalendarEvent,
  DashboardCharts,
  DashboardKpis,
  DashboardPeriod,
  HotelPoliciesPayload,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  PublicRoomDetail,
  PublicRoomItem,
  RoomImageItem,
  RoomStatus,
  RoomTypeInfo,
  UserRole,
  VnpayReturnView
} from '../types';

export const isStaticDemoMode =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_STATIC_MODE === 'true';

const DB_STORAGE_KEY = 'aurora_hotel_static_demo_v2';
const SESSION_STORAGE_KEY = 'aurora_hotel_static_session_v2';
const ILLUSTRATIVE_NOTICE =
  'Hình ảnh phòng chỉ mang tính chất minh họa. Hình ảnh thực tế có thể khác.';

interface StoredUser {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  password: string;
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
}

interface StoredRoomType extends RoomTypeInfo {
  basePrice: number;
}

interface StoredRoom {
  id: number;
  roomCode: string;
  roomTypeId: number;
  floor: number;
  customPrice: number | null;
  status: RoomStatus;
  notes: string | null;
}

interface StoredRoomBlock {
  id: number;
  roomId: number;
  blockType: 'MAINTENANCE' | 'INSPECTION' | 'ADMIN_HOLD';
  startDate: string;
  endDate: string;
  reason: string;
  isActive: boolean;
  createdBy: number;
}

interface StoredBookingRoom {
  id: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
  pricePerNight: number;
  subtotal: number;
}

interface StoredBooking {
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
  roomSubtotal: number;
  taxAmount: number;
  surchargeAmount: number;
  totalAmount: number;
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
  rooms: StoredBookingRoom[];
  review: {
    id: number;
    userId: number;
    roomTypeId: number;
    rating: number;
    comment: string;
    authorName: string;
    createdAt: string;
  } | null;
}

interface StoredPayment {
  id: number;
  bookingId: number;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  gatewayTransactionNo: string | null;
  gatewayResponseCode: string | null;
  signatureVerified: boolean;
  callbackPayload: Record<string, unknown> | null;
  amount: number;
  refundedAmount: number;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  recordedBy: number | null;
  note: string | null;
  createdAt: string;
}

interface StoredLog {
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
}

interface StaticDatabase {
  users: StoredUser[];
  roomTypes: StoredRoomType[];
  rooms: StoredRoom[];
  roomImages: RoomImageItem[];
  roomBlocks: StoredRoomBlock[];
  bookings: StoredBooking[];
  payments: StoredPayment[];
  statusLogs: StoredLog[];
  nextIds: {
    user: number;
    roomType: number;
    room: number;
    image: number;
    block: number;
    booking: number;
    bookingRoom: number;
    payment: number;
    log: number;
    review: number;
  };
}

function addDaysIso(offsetDays: number, baseIso?: string): string {
  const base = baseIso ? new Date(`${baseIso.slice(0, 10)}T00:00:00Z`) : new Date();
  const utc = new Date(
    Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + offsetDays)
  );
  return utc.toISOString().slice(0, 10);
}

function todayIso(): string {
  return addDaysIso(0);
}

function addMinutesIso(offsetMinutes: number): string {
  return new Date(Date.now() + offsetMinutes * 60_000).toISOString();
}

function nightsBetween(checkIn: string, checkOut: string): number {
  const t1 = new Date(`${checkIn.slice(0, 10)}T00:00:00Z`).getTime();
  const t2 = new Date(`${checkOut.slice(0, 10)}T00:00:00Z`).getTime();
  return Math.round((t2 - t1) / 86_400_000);
}

function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart.slice(0, 10) < bEnd.slice(0, 10) && aEnd.slice(0, 10) > bStart.slice(0, 10);
}

function createSeedDatabase(): StaticDatabase {
  const nowIso = new Date().toISOString();
  const roomTypes: StoredRoomType[] = [
    {
      id: 1,
      name: 'Standard',
      slug: 'standard',
      description:
        'Phòng Standard thiết kế tối giản sang trọng với tông màu kem và gỗ trầm ấm áp, phù hợp cho khách công tác và nghỉ dưỡng ngắn ngày.',
      basePrice: 1200000,
      taxRate: 10,
      serviceFeeRate: 5,
      maxAdults: 2,
      maxChildren: 1,
      maxGuests: 2,
      bedCount: 1,
      bedDescription: '1 Giường Queen (1m6)',
      areaSqm: 28,
      amenities: [
        'Wi-Fi tốc độ cao',
        'Smart TV 43"',
        'Điều hòa hai chiều',
        'Bàn làm việc',
        'Bữa sáng tiêu chuẩn'
      ],
      checkinPolicy: 'Nhận phòng từ 14:00, trả phòng trước 12:00 trưa.',
      cancellationPolicy:
        'Hủy miễn phí trước 48 giờ; hoàn 50% từ 24-48 giờ; không hoàn tiền dưới 24 giờ.'
    },
    {
      id: 2,
      name: 'Superior',
      slug: 'superior',
      description:
        'Phòng Superior rộng rãi hơn với cửa sổ lớn đón ánh sáng tự nhiên, khu vực tiếp khách nhỏ và nội thất gỗ cao cấp.',
      basePrice: 1650000,
      taxRate: 10,
      serviceFeeRate: 5,
      maxAdults: 2,
      maxChildren: 1,
      maxGuests: 3,
      bedCount: 2,
      bedDescription: '1 Giường King hoặc 2 Giường đơn',
      areaSqm: 34,
      amenities: [
        'Wi-Fi tốc độ cao',
        'Smart TV 43"',
        'Cửa sổ toàn cảnh phố/vườn',
        'Két an toàn',
        'Bữa sáng buffet'
      ],
      checkinPolicy: 'Nhận phòng từ 14:00, trả phòng trước 12:00 trưa.',
      cancellationPolicy:
        'Hủy miễn phí trước 48 giờ; hoàn 50% từ 24-48 giờ; không hoàn tiền dưới 24 giờ.'
    },
    {
      id: 3,
      name: 'Deluxe',
      slug: 'deluxe',
      description:
        'Phòng Deluxe có ban công riêng thoáng đãng, bồn tắm nằm thư giãn và minibar chọn lọc theo phong cách nghỉ dưỡng tinh tế.',
      basePrice: 2300000,
      taxRate: 10,
      serviceFeeRate: 5,
      maxAdults: 3,
      maxChildren: 2,
      maxGuests: 4,
      bedCount: 2,
      bedDescription: '1 Giường King hoặc 2 Giường đôi',
      areaSqm: 44,
      amenities: [
        'Ban công riêng',
        'Bồn tắm nằm',
        'Smart TV 50"',
        'Minibar miễn phí lượt đầu',
        'Bữa sáng buffet'
      ],
      checkinPolicy: 'Nhận phòng từ 14:00, trả phòng trước 12:00 trưa.',
      cancellationPolicy:
        'Hủy miễn phí trước 48 giờ; hoàn 50% từ 24-48 giờ; không hoàn tiền dưới 24 giờ.'
    },
    {
      id: 4,
      name: 'Suite',
      slug: 'suite',
      description:
        'Hạng phòng Suite thượng lưu gồm phòng khách tách biệt, phòng ngủ Master và đặc quyền sử dụng Executive Lounge.',
      basePrice: 4200000,
      taxRate: 10,
      serviceFeeRate: 5,
      maxAdults: 4,
      maxChildren: 2,
      maxGuests: 4,
      bedCount: 2,
      bedDescription: '1 Giường King Master + Sofa Bed',
      areaSqm: 68,
      amenities: [
        'Phòng khách riêng',
        'Đặc quyền Executive Lounge',
        'Bồn sục Jacuzzi',
        'Máy pha Espresso',
        'Trả phòng muộn 14:00'
      ],
      checkinPolicy: 'Nhận phòng linh hoạt, hỗ trợ trả phòng muộn đến 14:00 tùy tình trạng phòng.',
      cancellationPolicy:
        'Hủy miễn phí trước 72 giờ; hoàn 50% từ 24-72 giờ; không hoàn tiền dưới 24 giờ.'
    }
  ];

  const rooms: StoredRoom[] = [
    ...Array.from({ length: 10 }, (_, idx) => ({
      id: 1 + idx,
      roomCode: `P${101 + idx}`,
      roomTypeId: 1,
      floor: 1,
      customPrice: null,
      status: 'ACTIVE' as RoomStatus,
      notes: `Tầng 1 - Standard #${idx + 1}`
    })),
    ...Array.from({ length: 8 }, (_, idx) => ({
      id: 11 + idx,
      roomCode: `P${201 + idx}`,
      roomTypeId: 2,
      floor: 2,
      customPrice: null,
      status: 'ACTIVE' as RoomStatus,
      notes: `Tầng 2 - Superior #${idx + 1}`
    })),
    { id: 19, roomCode: 'P209', roomTypeId: 3, floor: 2, customPrice: null, status: 'ACTIVE', notes: 'Tầng 2 - Deluxe ban công' },
    { id: 20, roomCode: 'P210', roomTypeId: 3, floor: 2, customPrice: null, status: 'ACTIVE', notes: 'Tầng 2 - Deluxe ban công' },
    ...Array.from({ length: 6 }, (_, idx) => ({
      id: 21 + idx,
      roomCode: `P${301 + idx}`,
      roomTypeId: 3,
      floor: 3,
      customPrice: null,
      status: 'ACTIVE' as RoomStatus,
      notes: `Tầng 3 - Deluxe #${idx + 3}`
    })),
    { id: 27, roomCode: 'P307', roomTypeId: 4, floor: 3, customPrice: null, status: 'ACTIVE', notes: 'Tầng 3 - Suite gần Executive Lounge' },
    { id: 28, roomCode: 'P308', roomTypeId: 4, floor: 3, customPrice: null, status: 'ACTIVE', notes: 'Tầng 3 - Suite gần Executive Lounge' },
    { id: 29, roomCode: 'P309', roomTypeId: 4, floor: 3, customPrice: 4800000, status: 'ACTIVE', notes: 'Tầng 3 - Suite Panorama góc' },
    { id: 30, roomCode: 'P310', roomTypeId: 4, floor: 3, customPrice: 5500000, status: 'ACTIVE', notes: 'Tầng 3 - Royal Suite tầng cao' }
  ];

  const roomImages: RoomImageItem[] = [
    {
      id: 1,
      roomTypeId: 1,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: true,
      displayOrder: 1,
      altText: 'Hình ảnh minh họa hạng phòng Standard - Không gian nghỉ ngơi'
    },
    {
      id: 2,
      roomTypeId: 1,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: false,
      displayOrder: 2,
      altText: 'Hình ảnh minh họa hạng phòng Standard - Góc làm việc'
    },
    {
      id: 3,
      roomTypeId: 2,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: true,
      displayOrder: 1,
      altText: 'Hình ảnh minh họa hạng phòng Superior - Giường ngủ chính'
    },
    {
      id: 4,
      roomTypeId: 2,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: false,
      displayOrder: 2,
      altText: 'Hình ảnh minh họa hạng phòng Superior - Khu vực thư giãn'
    },
    {
      id: 5,
      roomTypeId: 3,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: true,
      displayOrder: 1,
      altText: 'Hình ảnh minh họa hạng phòng Deluxe - Không gian chính'
    },
    {
      id: 6,
      roomTypeId: 3,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: false,
      displayOrder: 2,
      altText: 'Hình ảnh minh họa hạng phòng Deluxe - Phòng tắm & ban công'
    },
    {
      id: 7,
      roomTypeId: 4,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: true,
      displayOrder: 1,
      altText: 'Hình ảnh minh họa hạng phòng Suite - Phòng ngủ Master'
    },
    {
      id: 8,
      roomTypeId: 4,
      roomId: null,
      imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
      isIllustrative: true,
      isPrimary: false,
      displayOrder: 2,
      altText: 'Hình ảnh minh họa hạng phòng Suite - Phòng khách riêng'
    }
  ];

  const users: StoredUser[] = [
    {
      id: 1,
      fullName: 'Quản trị viên Aurora (Demo)',
      email: 'admin@auroragrand.test',
      phone: '0900000001',
      role: 'ADMIN',
      password: 'AdminDev@2026!',
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      createdAt: addMinutesIso(-60 * 24 * 10)
    },
    {
      id: 2,
      fullName: 'Nguyễn Minh Anh (Mẫu)',
      email: 'minhanh.sample@example.test',
      phone: '0900000101',
      role: 'CUSTOMER',
      password: 'CustomerDev@2026!',
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      createdAt: addMinutesIso(-60 * 24 * 8)
    },
    {
      id: 3,
      fullName: 'Trần Quốc Bảo (Mẫu)',
      email: 'quocbao.sample@example.test',
      phone: '0900000102',
      role: 'CUSTOMER',
      password: 'CustomerDev@2026!',
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      createdAt: addMinutesIso(-60 * 24 * 6)
    },
    {
      id: 4,
      fullName: 'Lê Thảo Nhi (Mẫu)',
      email: 'thaonhi.sample@example.test',
      phone: '0900000103',
      role: 'CUSTOMER',
      password: 'CustomerDev@2026!',
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      createdAt: addMinutesIso(-60 * 24 * 4)
    }
  ];

  const roomBlocks: StoredRoomBlock[] = [
    {
      id: 1,
      roomId: 10, // P110
      blockType: 'MAINTENANCE',
      startDate: addDaysIso(1),
      endDate: addDaysIso(4),
      reason: '[DEMO] Bảo trì hệ thống điều hòa định kỳ',
      isActive: true,
      createdBy: 1
    }
  ];

  const specs = [
    {
      id: 1,
      code: 'AUR-DEV-001',
      userId: 2,
      roomId: 1,
      adults: 2,
      children: 0,
      inOff: -5,
      nights: 2,
      method: 'PAY_AT_HOTEL' as PaymentMethod,
      bStatus: 'CHECKED_OUT' as BookingStatus,
      pStatus: 'SUCCESS' as PaymentStatus,
      req: '[DEMO] Phòng yên tĩnh, tầng thấp',
      txnRef: 'SIM-DEV-TXN-001',
      gwNo: null,
      rsp: 'HOTEL_PAID',
      verified: false,
      refunded: false,
      note: '[SIMULATED_DEMO] Thanh toán tại khách sạn (dữ liệu mẫu kiểm thử)',
      hasReview: true
    },
    {
      id: 2,
      code: 'AUR-DEV-002',
      userId: 3,
      roomId: 11,
      adults: 2,
      children: 1,
      inOff: -1,
      nights: 3,
      method: 'VNPAY' as PaymentMethod,
      bStatus: 'CHECKED_IN' as BookingStatus,
      pStatus: 'SUCCESS' as PaymentStatus,
      req: '[DEMO] Nhận phòng đúng 14:00',
      txnRef: 'SIM-DEV-TXN-002',
      gwNo: 'VNPAY-SIM-90002',
      rsp: '00',
      verified: true,
      refunded: false,
      note: '[SIMULATED_DEMO] Giao dịch VNPay mô phỏng thành công',
      hasReview: false
    },
    {
      id: 3,
      code: 'AUR-DEV-003',
      userId: 4,
      roomId: 19,
      adults: 2,
      children: 0,
      inOff: 2,
      nights: 3,
      method: 'VNPAY' as PaymentMethod,
      bStatus: 'CONFIRMED' as BookingStatus,
      pStatus: 'SUCCESS' as PaymentStatus,
      req: '[DEMO] Ban công thoáng',
      txnRef: 'SIM-DEV-TXN-003',
      gwNo: 'VNPAY-SIM-90003',
      rsp: '00',
      verified: true,
      refunded: false,
      note: '[SIMULATED_DEMO] Giao dịch VNPay mô phỏng thành công',
      hasReview: false
    },
    {
      id: 4,
      code: 'AUR-DEV-004',
      userId: 2,
      roomId: 27,
      adults: 2,
      children: 1,
      inOff: 3,
      nights: 3,
      method: 'PAY_AT_HOTEL' as PaymentMethod,
      bStatus: 'PENDING_CONFIRMATION' as BookingStatus,
      pStatus: 'UNPAID' as PaymentStatus,
      req: '[DEMO] Yêu cầu trả phòng muộn nếu còn trống',
      txnRef: 'SIM-DEV-TXN-004',
      gwNo: null,
      rsp: null,
      verified: false,
      refunded: false,
      note: '[SIMULATED_DEMO] Chờ thanh toán tại khách sạn',
      hasReview: false
    },
    {
      id: 5,
      code: 'AUR-DEV-005',
      userId: 3,
      roomId: 2,
      adults: 1,
      children: 0,
      inOff: 1,
      nights: 2,
      method: 'VNPAY' as PaymentMethod,
      bStatus: 'PENDING_PAYMENT' as BookingStatus,
      pStatus: 'PENDING' as PaymentStatus,
      holdMinutes: 15,
      req: '[DEMO] Đang giữ chỗ chờ cổng thanh toán mô phỏng',
      txnRef: 'SIM-DEV-TXN-005',
      gwNo: null,
      rsp: null,
      verified: false,
      refunded: false,
      note: '[SIMULATED_DEMO] Giao dịch VNPay đang chờ xử lý',
      hasReview: false
    },
    {
      id: 6,
      code: 'AUR-DEV-006',
      userId: 4,
      roomId: 3,
      adults: 2,
      children: 0,
      inOff: 5,
      nights: 2,
      method: 'VNPAY' as PaymentMethod,
      bStatus: 'CANCELLED' as BookingStatus,
      pStatus: 'REFUNDED' as PaymentStatus,
      req: '[DEMO] Khách hủy trước 48h để kiểm thử hoàn tiền',
      txnRef: 'SIM-DEV-TXN-006',
      gwNo: 'VNPAY-SIM-90006',
      rsp: '00',
      verified: true,
      refunded: true,
      note: '[SIMULATED_DEMO] Giao dịch đã hoàn tiền mô phỏng sau hủy đơn',
      hasReview: false
    },
    {
      id: 7,
      code: 'AUR-DEV-007',
      userId: 2,
      roomId: 4,
      adults: 2,
      children: 0,
      inOff: 1,
      nights: 1,
      method: 'VNPAY' as PaymentMethod,
      bStatus: 'EXPIRED' as BookingStatus,
      pStatus: 'FAILED' as PaymentStatus,
      holdMinutes: -30,
      req: '[DEMO] Đơn hết hạn giữ chỗ tự động để kiểm thử',
      txnRef: 'SIM-DEV-TXN-007',
      gwNo: null,
      rsp: '24',
      verified: false,
      refunded: false,
      note: '[SIMULATED_DEMO] Giao dịch thất bại do quá hạn giữ phòng',
      hasReview: false
    }
  ];

  const bookings: StoredBooking[] = [];
  const payments: StoredPayment[] = [];
  const statusLogs: StoredLog[] = [];

  for (const s of specs) {
    const guest = users.find((u) => u.id === s.userId)!;
    const room = rooms.find((r) => r.id === s.roomId)!;
    const rt = roomTypes.find((t) => t.id === room.roomTypeId)!;
    const unitPrice = room.customPrice ?? rt.basePrice;
    const checkInDate = addDaysIso(s.inOff);
    const checkOutDate = addDaysIso(s.inOff + s.nights);
    const roomSubtotal = Math.round(unitPrice * s.nights);
    const taxAmount = Math.round((roomSubtotal * rt.taxRate) / 100);
    const surchargeAmount = Math.round((roomSubtotal * rt.serviceFeeRate) / 100);
    const totalAmount = roomSubtotal + taxAmount + surchargeAmount;

    bookings.push({
      id: s.id,
      bookingCode: s.code,
      userId: guest.id,
      guestName: guest.fullName,
      guestEmail: guest.email,
      guestPhone: guest.phone || '0900000000',
      adultsCount: s.adults,
      childrenCount: s.children,
      checkInDate,
      checkOutDate,
      nightsCount: s.nights,
      roomSubtotal,
      taxAmount,
      surchargeAmount,
      totalAmount,
      paymentMethod: s.method,
      bookingStatus: s.bStatus,
      paymentStatus: s.pStatus,
      holdExpiresAt: s.holdMinutes !== undefined ? addMinutesIso(s.holdMinutes) : null,
      policyAcceptedAt: nowIso,
      specialRequests: s.req,
      cancellationReason: s.bStatus === 'CANCELLED' ? '[DEMO] Khách hủy sớm theo chính sách' : null,
      cancelledAt: s.bStatus === 'CANCELLED' ? addMinutesIso(-60) : null,
      checkedInAt: s.bStatus === 'CHECKED_IN' || s.bStatus === 'CHECKED_OUT' ? addMinutesIso(-1440) : null,
      checkedOutAt: s.bStatus === 'CHECKED_OUT' ? addMinutesIso(-120) : null,
      createdAt: addMinutesIso(-1500 + s.id * 30),
      rooms: [
        {
          id: s.id,
          roomId: room.id,
          checkInDate,
          checkOutDate,
          pricePerNight: unitPrice,
          subtotal: roomSubtotal
        }
      ],
      review: s.hasReview
        ? {
            id: 1,
            userId: guest.id,
            roomTypeId: rt.id,
            rating: 5,
            comment: '[DEMO] Phòng sạch sẽ, yên tĩnh, nhân viên lễ tân chuyên nghiệp.',
            authorName: guest.fullName,
            createdAt: addMinutesIso(-90)
          }
        : null
    });

    payments.push({
      id: s.id,
      bookingId: s.id,
      paymentMethod: s.method,
      transactionRef: s.txnRef,
      gatewayTransactionNo: s.gwNo,
      gatewayResponseCode: s.rsp,
      signatureVerified: s.verified,
      callbackPayload: { simulated: true, mode: 'static-browser-demo', bookingCode: s.code },
      amount: totalAmount,
      refundedAmount: s.refunded ? totalAmount : 0,
      paymentStatus: s.pStatus,
      paidAt: s.pStatus === 'SUCCESS' || s.pStatus === 'REFUNDED' ? addMinutesIso(-1400) : null,
      recordedBy: s.method === 'PAY_AT_HOTEL' && s.pStatus === 'SUCCESS' ? 1 : null,
      note: s.note,
      createdAt: addMinutesIso(-1500 + s.id * 30)
    });

    statusLogs.push({
      id: s.id,
      bookingId: s.id,
      fromBookingStatus: null,
      toBookingStatus: s.bStatus,
      fromPaymentStatus: null,
      toPaymentStatus: s.pStatus,
      changedBy: 1,
      actorRole: 'SYSTEM',
      note: '[DEMO] Dữ liệu khởi tạo trên trình duyệt',
      createdAt: addMinutesIso(-1500 + s.id * 30)
    });
  }

  return {
    users,
    roomTypes,
    rooms,
    roomImages,
    roomBlocks,
    bookings,
    payments,
    statusLogs,
    nextIds: {
      user: 5,
      roomType: 5,
      room: 31,
      image: 9,
      block: 2,
      booking: 8,
      bookingRoom: 8,
      payment: 8,
      log: 8,
      review: 2
    }
  };
}

function loadDb(): StaticDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StaticDatabase;
      if (parsed && Array.isArray(parsed.rooms) && Array.isArray(parsed.bookings)) {
        sweepExpiredHolds(parsed);
        return parsed;
      }
    }
  } catch {
    /* ignore corrupt storage */
  }
  const fresh = createSeedDatabase();
  saveDb(fresh);
  return fresh;
}

function saveDb(db: StaticDatabase): void {
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
}

export function resetStaticDemoDatabase(): void {
  const fresh = createSeedDatabase();
  saveDb(fresh);
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

function sweepExpiredHolds(db: StaticDatabase): void {
  const now = Date.now();
  let changed = false;
  for (const b of db.bookings) {
    if (
      b.bookingStatus === 'PENDING_PAYMENT' &&
      b.holdExpiresAt &&
      new Date(b.holdExpiresAt).getTime() <= now
    ) {
      const prevStatus = b.bookingStatus;
      const prevPay = b.paymentStatus;
      b.bookingStatus = 'EXPIRED';
      b.paymentStatus = 'FAILED';
      const p = db.payments.find((pay) => pay.bookingId === b.id);
      if (p) {
        p.paymentStatus = 'FAILED';
        p.note = '[DEMO] Tự động hết hạn giữ chỗ sau thời gian quy định.';
      }
      db.statusLogs.unshift({
        id: db.nextIds.log++,
        bookingId: b.id,
        fromBookingStatus: prevStatus,
        toBookingStatus: 'EXPIRED',
        fromPaymentStatus: prevPay,
        toPaymentStatus: 'FAILED',
        changedBy: null,
        actorRole: 'SYSTEM',
        note: 'Tự động hết hạn giữ chỗ thanh toán',
        createdAt: new Date().toISOString()
      });
      changed = true;
    }
  }
  if (changed) saveDb(db);
}

function getRoomImages(db: StaticDatabase, roomTypeId: number, roomId?: number): RoomImageItem[] {
  const imgs = db.roomImages.filter(
    (img) => img.roomTypeId === roomTypeId && (img.roomId === null || img.roomId === roomId)
  );
  return [...imgs].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.displayOrder - b.displayOrder);
}

function isBlockingStatus(status: BookingStatus): boolean {
  return (
    status === 'PENDING_PAYMENT' ||
    status === 'PENDING_CONFIRMATION' ||
    status === 'CONFIRMED' ||
    status === 'CHECKED_IN'
  );
}

function isRoomFreeForRange(
  db: StaticDatabase,
  roomId: number,
  checkIn: string,
  checkOut: string,
  ignoreBookingId?: number
): boolean {
  const room = db.rooms.find((r) => r.id === roomId);
  if (!room || room.status !== 'ACTIVE') return false;

  const hasBlock = db.roomBlocks.some(
    (blk) => blk.isActive && blk.roomId === roomId && rangesOverlap(checkIn, checkOut, blk.startDate, blk.endDate)
  );
  if (hasBlock) return false;

  const hasBookingConflict = db.bookings.some(
    (b) =>
      b.id !== ignoreBookingId &&
      isBlockingStatus(b.bookingStatus) &&
      b.rooms.some((br) => br.roomId === roomId && rangesOverlap(checkIn, checkOut, br.checkInDate, br.checkOutDate))
  );
  return !hasBookingConflict;
}

function toAuthUser(u: StoredUser): AuthUser {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt
  };
}

function getSessionUser(db: StaticDatabase, config: InternalAxiosRequestConfig): StoredUser | null {
  const authHeader =
    (config.headers?.Authorization as string | undefined) ||
    (config.headers?.authorization as string | undefined);
  let userId: number | null = null;
  if (authHeader && authHeader.startsWith('Bearer static-token-')) {
    userId = Number(authHeader.replace('Bearer static-token-', ''));
  } else {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) {
      userId = Number(saved);
    }
  }
  if (!userId) return null;
  const user = db.users.find((u) => u.id === userId);
  return user && user.isActive ? user : null;
}

function makeAxiosError(
  config: InternalAxiosRequestConfig,
  status: number,
  message: string
): never {
  const response: AxiosResponse = {
    data: { success: false, message },
    status,
    statusText: String(status),
    headers: {},
    config
  };
  throw new AxiosError(message, `ERR_HTTP_${status}`, config, null, response);
}

function ok<T>(
  config: InternalAxiosRequestConfig,
  data: T,
  message = 'OK',
  meta?: { page: number; limit: number; total: number; totalPages: number }
): AxiosResponse {
  return {
    data: meta ? { success: true, message, data, meta } : { success: true, message, data },
    status: 200,
    statusText: 'OK',
    headers: {},
    config
  };
}

function buildBookingRecord(db: StaticDatabase, b: StoredBooking): BookingRecord {
  const bookingRooms = b.rooms.map((br) => {
    const room = db.rooms.find((r) => r.id === br.roomId)!;
    const rt = db.roomTypes.find((t) => t.id === room.roomTypeId)!;
    const imgs = getRoomImages(db, rt.id, room.id);
    return {
      id: br.id,
      roomId: room.id,
      checkInDate: br.checkInDate,
      checkOutDate: br.checkOutDate,
      pricePerNight: br.pricePerNight,
      subtotal: br.subtotal,
      room: {
        id: room.id,
        roomCode: room.roomCode,
        floor: room.floor,
        roomTypeId: room.roomTypeId,
        roomType: {
          ...rt,
          roomImages: imgs
        }
      }
    };
  });

  const payments: PaymentRecord[] = db.payments
    .filter((p) => p.bookingId === b.id)
    .map((p) => {
      const rec = p.recordedBy ? db.users.find((u) => u.id === p.recordedBy) : null;
      return {
        ...p,
        booking: {
          bookingCode: b.bookingCode,
          guestName: b.guestName,
          guestPhone: b.guestPhone,
          bookingStatus: b.bookingStatus,
          totalAmount: b.totalAmount
        },
        recorder: rec ? { id: rec.id, fullName: rec.fullName } : null
      };
    });

  const statusLogs: BookingStatusLogItem[] = db.statusLogs
    .filter((l) => l.bookingId === b.id)
    .map((l) => {
      const actor = l.changedBy ? db.users.find((u) => u.id === l.changedBy) : null;
      return {
        ...l,
        booking: { bookingCode: b.bookingCode },
        actor: actor ? { id: actor.id, fullName: actor.fullName, email: actor.email } : null
      };
    });

  return {
    id: b.id,
    bookingCode: b.bookingCode,
    userId: b.userId,
    guestName: b.guestName,
    guestEmail: b.guestEmail,
    guestPhone: b.guestPhone,
    adultsCount: b.adultsCount,
    childrenCount: b.childrenCount,
    checkInDate: b.checkInDate,
    checkOutDate: b.checkOutDate,
    nightsCount: b.nightsCount,
    roomSubtotal: b.roomSubtotal,
    taxAmount: b.taxAmount,
    surchargeAmount: b.surchargeAmount,
    totalAmount: b.totalAmount,
    paymentMethod: b.paymentMethod,
    bookingStatus: b.bookingStatus,
    paymentStatus: b.paymentStatus,
    holdExpiresAt: b.holdExpiresAt,
    policyAcceptedAt: b.policyAcceptedAt,
    specialRequests: b.specialRequests,
    cancellationReason: b.cancellationReason,
    cancelledAt: b.cancelledAt,
    checkedInAt: b.checkedInAt,
    checkedOutAt: b.checkedOutAt,
    createdAt: b.createdAt,
    bookingRooms,
    payments,
    statusLogs,
    review: b.review
      ? {
          id: b.review.id,
          rating: b.review.rating,
          comment: b.review.comment,
          createdAt: b.review.createdAt
        }
      : null
  };
}

function getPoliciesPayload(): HotelPoliciesPayload {
  return {
    hotel: {
      name: 'Aurora Grand Hotel',
      tagline: 'Luxury Boutique Sanctuary — Tinh Hoa Nghỉ Dưỡng Thanh Lịch',
      address: 'Số 1 Trịnh Văn Bô, Xuân Phương, Hà Nội',
      phone: '+84 24 3888 6868',
      email: 'concierge@auroragrand.test',
      checkInTime: '14:00',
      checkOutTime: '12:00',
      description:
        'Khách sạn boutique chuẩn mực châu Âu kết hợp nét thanh lịch Á Đông, quản trị đặt phòng thời gian thực với 4 hạng phòng từ Standard đến Executive Suite.'
    },
    policies: {
      booking:
        'Khoảng thời gian đặt phòng tính theo quy ước [Check-in, Check-out). Khách chọn thanh toán VNPay được giữ phòng 15 phút để hoàn tất giao dịch.',
      cancellation:
        'Hủy miễn phí trước 48 giờ (72 giờ với hạng Suite); hoàn 50% khi hủy trước 24-48 giờ; không hoàn tiền khi hủy dưới 24 giờ trước giờ nhận phòng.',
      refund:
        'Giao dịch hợp lệ đủ điều kiện hủy sẽ được lễ tân/quản trị viên đối soát và xử lý hoàn tiền trong 3-5 ngày làm việc (trong bản Static Demo hiển thị tức thì).'
    },
    illustrativeImagesNotice: ILLUSTRATIVE_NOTICE
  };
}

function parseBody(config: InternalAxiosRequestConfig): Record<string, unknown> {
  if (!config.data) return {};
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return config.data as Record<string, unknown>;
}

function paginate<T>(items: T[], page = 1, limit = 10) {
  const safeLimit = Math.max(1, Number(limit) || 10);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (safePage - 1) * safeLimit;
  return {
    slice: items.slice(start, start + safeLimit),
    meta: { page: safePage, limit: safeLimit, total, totalPages }
  };
}

export async function staticAxiosAdapter(
  config: InternalAxiosRequestConfig
): Promise<AxiosResponse> {
  const db = loadDb();
  const method = (config.method || 'GET').toUpperCase();
  const rawUrl = config.url || '/';
  const [pathnameRaw, queryRaw] = rawUrl.split('?');
  const path = pathnameRaw.replace(/^https?:\/\/[^/]+/, '').replace(/^\/api/, '') || '/';
  const params = new URLSearchParams(queryRaw || '');
  if (config.params && typeof config.params === 'object') {
    for (const [k, v] of Object.entries(config.params as Record<string, unknown>)) {
      if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
    }
  }
  const body = parseBody(config);
  const user = getSessionUser(db, config);

  const requireAuth = (): StoredUser => {
    if (!user) makeAxiosError(config, 401, 'Vui lòng đăng nhập để tiếp tục.');
    return user;
  };
  const requireAdmin = (): StoredUser => {
    const u = requireAuth();
    if (u.role !== 'ADMIN') {
      makeAxiosError(config, 403, 'Chỉ tài khoản ADMIN mới có quyền thực hiện thao tác này.');
    }
    return u;
  };

  // --- HEALTH & POLICIES ---
  if (method === 'GET' && path === '/health') {
    return ok(config, {
      backend: { status: 'UP', orm: 'Static Browser Engine (Zero-SQL)', environment: 'static-demo', uptimeSeconds: 999 },
      database: { status: 'CONNECTED', latencyMs: 0 },
      responseTimeMs: 1,
      timestamp: new Date().toISOString()
    });
  }

  if (method === 'GET' && path === '/policies') {
    return ok(config, getPoliciesPayload());
  }

  // --- AUTH ---
  if (method === 'POST' && path === '/auth/login') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const found = db.users.find((u) => u.email.toLowerCase() === email);
    if (!found || found.password !== password) {
      makeAxiosError(config, 401, 'Email hoặc mật khẩu không chính xác.');
    }
    if (!found.isActive) {
      makeAxiosError(config, 403, 'Tài khoản này đang bị tạm khóa bởi quản trị viên.');
    }
    localStorage.setItem(SESSION_STORAGE_KEY, String(found.id));
    return ok(config, { user: toAuthUser(found), accessToken: `static-token-${found.id}` });
  }

  if (method === 'POST' && path === '/auth/register') {
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = body.phone ? String(body.phone).trim() : null;
    const password = String(body.password || '');
    if (!fullName || !email || password.length < 8) {
      makeAxiosError(config, 400, 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu từ 8 ký tự.');
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      makeAxiosError(config, 409, 'Email này đã được sử dụng.');
    }
    const created: StoredUser = {
      id: db.nextIds.user++,
      fullName,
      email,
      phone,
      role: 'CUSTOMER',
      password,
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      createdAt: new Date().toISOString()
    };
    db.users.push(created);
    saveDb(db);
    localStorage.setItem(SESSION_STORAGE_KEY, String(created.id));
    return ok(config, { user: toAuthUser(created), accessToken: `static-token-${created.id}` });
  }

  if (method === 'POST' && path === '/auth/refresh') {
    const savedId = localStorage.getItem(SESSION_STORAGE_KEY);
    const found = savedId ? db.users.find((u) => u.id === Number(savedId) && u.isActive) : null;
    if (!found) {
      makeAxiosError(config, 401, 'Chưa đăng nhập phiên làm việc.');
    }
    return ok(config, { user: toAuthUser(found), accessToken: `static-token-${found.id}` });
  }

  if (method === 'POST' && path === '/auth/logout') {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return ok(config, null, 'Đã đăng xuất');
  }

  if (method === 'GET' && path === '/users/me') {
    const u = requireAuth();
    return ok(config, toAuthUser(u));
  }

  if (method === 'PUT' && path === '/users/me') {
    const u = requireAuth();
    u.fullName = String(body.fullName || u.fullName).trim();
    u.phone = body.phone !== undefined ? (body.phone ? String(body.phone).trim() : null) : u.phone;
    saveDb(db);
    return ok(config, toAuthUser(u));
  }

  if (method === 'PUT' && path === '/users/me/password') {
    const u = requireAuth();
    if (String(body.currentPassword || '') !== u.password) {
      makeAxiosError(config, 400, 'Mật khẩu hiện tại không đúng.');
    }
    const nextPw = String(body.newPassword || '');
    if (nextPw.length < 8) {
      makeAxiosError(config, 400, 'Mật khẩu mới phải có tối thiểu 8 ký tự.');
    }
    u.password = nextPw;
    saveDb(db);
    return ok(config, null, 'Đổi mật khẩu thành công');
  }

  // --- ROOM TYPES & PUBLIC ROOMS ---
  if (method === 'GET' && path === '/room-types') {
    const enriched: RoomTypeInfo[] = db.roomTypes.map((rt) => ({
      ...rt,
      roomCount: db.rooms.filter((r) => r.roomTypeId === rt.id && r.status !== 'DISCONTINUED').length,
      images: getRoomImages(db, rt.id)
    }));
    return ok(config, { illustrativeImagesNotice: ILLUSTRATIVE_NOTICE, roomTypes: enriched });
  }

  if (method === 'GET' && path === '/rooms') {
    const checkIn = params.get('checkIn') || addDaysIso(1);
    const checkOut = params.get('checkOut') || addDaysIso(3);
    const adults = Number(params.get('adults') || 1);
    const children = Number(params.get('children') || 0);
    const roomTypeId = params.get('roomTypeId') ? Number(params.get('roomTypeId')) : null;
    const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : null;
    const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : null;
    const amenitiesQ = (params.get('amenities') || '').trim().toLowerCase();
    const includeUnavailable = params.get('includeUnavailable') === 'true';

    const list: PublicRoomItem[] = [];
    for (const r of db.rooms) {
      if (r.status === 'DISCONTINUED') continue;
      const rt = db.roomTypes.find((t) => t.id === r.roomTypeId)!;
      const price = r.customPrice ?? rt.basePrice;
      if (roomTypeId && rt.id !== roomTypeId) continue;
      if (rt.maxAdults < adults || rt.maxGuests < adults + children) continue;
      if (minPrice !== null && price < minPrice) continue;
      if (maxPrice !== null && price > maxPrice) continue;
      if (amenitiesQ) {
        const hay = rt.amenities.join(' ').toLowerCase();
        if (!hay.includes(amenitiesQ)) continue;
      }

      const available = isRoomFreeForRange(db, r.id, checkIn, checkOut);
      if (!includeUnavailable && !available) continue;

      const imgs = getRoomImages(db, rt.id, r.id);
      list.push({
        id: r.id,
        roomCode: r.roomCode,
        floor: r.floor,
        status: r.status,
        effectivePrice: price,
        isAvailable: available,
        hasIllustrativeImages: imgs.some((i) => i.isIllustrative),
        illustrativeNotice: ILLUSTRATIVE_NOTICE,
        images: imgs,
        roomType: rt
      });
    }
    return ok(config, { illustrativeImagesNotice: ILLUSTRATIVE_NOTICE, rooms: list });
  }

  const roomDetailMatch = path.match(/^\/rooms\/(\d+)$/);
  if (method === 'GET' && roomDetailMatch) {
    const id = Number(roomDetailMatch[1]);
    const r = db.rooms.find((room) => room.id === id && room.status !== 'DISCONTINUED');
    if (!r) makeAxiosError(config, 404, 'Không tìm thấy phòng yêu cầu.');
    const rt = db.roomTypes.find((t) => t.id === r.roomTypeId)!;
    const imgs = getRoomImages(db, rt.id, r.id);
    const reviews = db.bookings
      .filter((b) => b.review && b.review.roomTypeId === rt.id)
      .map((b) => ({
        id: b.review!.id,
        rating: b.review!.rating,
        comment: b.review!.comment,
        authorName: b.review!.authorName,
        createdAt: b.review!.createdAt
      }));
    const detail: PublicRoomDetail = {
      id: r.id,
      roomCode: r.roomCode,
      floor: r.floor,
      status: r.status,
      effectivePrice: r.customPrice ?? rt.basePrice,
      hasIllustrativeImages: imgs.some((i) => i.isIllustrative),
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      images: imgs,
      roomType: rt,
      reviews
    };
    return ok(config, detail);
  }

  const roomCalMatch = path.match(/^\/calendar\/rooms\/(\d+)$/);
  if (method === 'GET' && roomCalMatch) {
    const id = Number(roomCalMatch[1]);
    const from = params.get('from') || todayIso();
    const to = params.get('to') || addDaysIso(35);
    const r = db.rooms.find((room) => room.id === id);
    if (!r) makeAxiosError(config, 404, 'Không tìm thấy phòng.');

    const unavailableRanges: Array<{ startDate: string; endDate: string; type: string }> = [];
    for (const blk of db.roomBlocks) {
      if (blk.isActive && blk.roomId === id && rangesOverlap(from, to, blk.startDate, blk.endDate)) {
        unavailableRanges.push({ startDate: blk.startDate, endDate: blk.endDate, type: blk.blockType });
      }
    }
    for (const b of db.bookings) {
      if (isBlockingStatus(b.bookingStatus)) {
        for (const br of b.rooms) {
          if (br.roomId === id && rangesOverlap(from, to, br.checkInDate, br.checkOutDate)) {
            unavailableRanges.push({
              startDate: br.checkInDate,
              endDate: br.checkOutDate,
              type: b.bookingStatus
            });
          }
        }
      }
    }
    return ok(config, {
      roomId: r.id,
      roomCode: r.roomCode,
      roomStatus: r.status,
      unavailableRanges
    });
  }

  // --- BOOKINGS QUOTE & CREATE ---
  if (method === 'POST' && path === '/bookings/quote') {
    requireAuth();
    const roomIds = (body.roomIds as number[]) || [];
    const checkIn = String(body.checkIn || '');
    const checkOut = String(body.checkOut || '');
    const adultsCount = Number(body.adultsCount || 1);
    const childrenCount = Number(body.childrenCount || 0);
    const nights = nightsBetween(checkIn, checkOut);

    if (!checkIn || !checkOut || checkIn < todayIso() || nights <= 0) {
      makeAxiosError(config, 400, 'Khoảng ngày nhận/trả phòng không hợp lệ (không chọn ngày quá khứ và tối thiểu 1 đêm).');
    }
    if (!roomIds.length) {
      makeAxiosError(config, 400, 'Vui lòng chọn ít nhất 1 phòng.');
    }

    let totalCapacity = 0;
    let totalMaxAdults = 0;
    let roomSubtotal = 0;
    let taxAmount = 0;
    let surchargeAmount = 0;
    let allFree = true;
    const roomLines: BookingQuote['rooms'] = [];

    for (const rid of roomIds) {
      const r = db.rooms.find((room) => room.id === rid);
      if (!r) makeAxiosError(config, 404, `Không tìm thấy phòng #${rid}.`);
      const rt = db.roomTypes.find((t) => t.id === r.roomTypeId)!;
      if (!isRoomFreeForRange(db, rid, checkIn, checkOut)) {
        allFree = false;
      }
      const pricePerNight = r.customPrice ?? rt.basePrice;
      const sub = Math.round(pricePerNight * nights);
      const tax = Math.round((sub * rt.taxRate) / 100);
      const sur = Math.round((sub * rt.serviceFeeRate) / 100);
      roomSubtotal += sub;
      taxAmount += tax;
      surchargeAmount += sur;
      totalCapacity += rt.maxGuests;
      totalMaxAdults += rt.maxAdults;
      roomLines.push({
        roomId: r.id,
        roomCode: r.roomCode,
        roomTypeId: rt.id,
        roomTypeName: rt.name,
        pricePerNight,
        subtotal: sub,
        taxAmount: tax,
        surchargeAmount: sur,
        maxAdults: rt.maxAdults,
        maxChildren: rt.maxChildren,
        maxGuests: rt.maxGuests,
        cancellationPolicy: rt.cancellationPolicy
      });
    }

    if (adultsCount > totalMaxAdults || adultsCount + childrenCount > totalCapacity) {
      makeAxiosError(config, 400, `Số lượng khách vượt quá sức chứa tối đa của phòng đã chọn (${totalCapacity} khách).`);
    }
    if (!allFree) {
      makeAxiosError(config, 409, 'Một hoặc nhiều phòng bạn chọn vừa có người đặt hoặc đang bảo trì trong khoảng ngày này.');
    }

    const quote: BookingQuote = {
      isAvailable: true,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      nightsCount: nights,
      roomSubtotal,
      taxAmount,
      surchargeAmount,
      totalAmount: roomSubtotal + taxAmount + surchargeAmount,
      rooms: roomLines,
      policies: getPoliciesPayload().policies
    };
    return ok(config, quote);
  }

  if (method === 'POST' && path === '/bookings') {
    const u = requireAuth();
    const roomIds = (body.roomIds as number[]) || [];
    const checkIn = String(body.checkIn || '');
    const checkOut = String(body.checkOut || '');
    const adultsCount = Number(body.adultsCount || 1);
    const childrenCount = Number(body.childrenCount || 0);
    const paymentMethod = (body.paymentMethod as PaymentMethod) || 'PAY_AT_HOTEL';
    const nights = nightsBetween(checkIn, checkOut);

    if (!checkIn || !checkOut || checkIn < todayIso() || nights <= 0) {
      makeAxiosError(config, 400, 'Ngày nhận/trả phòng không hợp lệ.');
    }
    if (!body.policyAccepted) {
      makeAxiosError(config, 400, 'Bạn phải đồng ý với chính sách đặt và hủy phòng.');
    }

    for (const rid of roomIds) {
      if (!isRoomFreeForRange(db, rid, checkIn, checkOut)) {
        makeAxiosError(config, 409, 'Chống đặt trùng: Phòng vừa được giữ bởi giao dịch khác trong khoảng ngày này.');
      }
    }

    let totalCapacity = 0;
    let roomSubtotal = 0;
    let taxAmount = 0;
    let surchargeAmount = 0;
    const bookingRooms: StoredBookingRoom[] = [];

    for (const rid of roomIds) {
      const r = db.rooms.find((room) => room.id === rid)!;
      const rt = db.roomTypes.find((t) => t.id === r.roomTypeId)!;
      const unitPrice = r.customPrice ?? rt.basePrice;
      const sub = Math.round(unitPrice * nights);
      roomSubtotal += sub;
      taxAmount += Math.round((sub * rt.taxRate) / 100);
      surchargeAmount += Math.round((sub * rt.serviceFeeRate) / 100);
      totalCapacity += rt.maxGuests;
      bookingRooms.push({
        id: db.nextIds.bookingRoom++,
        roomId: r.id,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        pricePerNight: unitPrice,
        subtotal: sub
      });
    }

    if (adultsCount + childrenCount > totalCapacity) {
      makeAxiosError(config, 400, 'Số khách vượt quá sức chứa của phòng.');
    }

    const totalAmount = roomSubtotal + taxAmount + surchargeAmount;
    const bookingId = db.nextIds.booking++;
    const bookingCode = `AUR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(bookingId).padStart(4, '0')}`;
    const bookingStatus: BookingStatus =
      paymentMethod === 'VNPAY' ? 'PENDING_PAYMENT' : 'PENDING_CONFIRMATION';
    const paymentStatus: PaymentStatus = paymentMethod === 'VNPAY' ? 'PENDING' : 'UNPAID';
    const nowIso = new Date().toISOString();

    const newBooking: StoredBooking = {
      id: bookingId,
      bookingCode,
      userId: u.id,
      guestName: String(body.guestName || u.fullName).trim(),
      guestEmail: String(body.guestEmail || u.email).trim(),
      guestPhone: String(body.guestPhone || u.phone || '0900000000').trim(),
      adultsCount,
      childrenCount,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      nightsCount: nights,
      roomSubtotal,
      taxAmount,
      surchargeAmount,
      totalAmount,
      paymentMethod,
      bookingStatus,
      paymentStatus,
      holdExpiresAt: paymentMethod === 'VNPAY' ? addMinutesIso(15) : null,
      policyAcceptedAt: nowIso,
      specialRequests: body.specialRequests ? String(body.specialRequests) : null,
      cancellationReason: null,
      cancelledAt: null,
      checkedInAt: null,
      checkedOutAt: null,
      createdAt: nowIso,
      rooms: bookingRooms,
      review: null
    };

    db.bookings.unshift(newBooking);
    db.payments.unshift({
      id: db.nextIds.payment++,
      bookingId,
      paymentMethod,
      transactionRef: `SIM-TXN-${bookingId}-${Date.now().toString().slice(-4)}`,
      gatewayTransactionNo: null,
      gatewayResponseCode: null,
      signatureVerified: false,
      callbackPayload: { simulated: true, mode: 'static-browser-demo' },
      amount: totalAmount,
      refundedAmount: 0,
      paymentStatus,
      paidAt: null,
      recordedBy: null,
      note:
        paymentMethod === 'VNPAY'
          ? '[DEMO] Chờ thanh toán qua cổng mô phỏng VNPay Sandbox'
          : '[DEMO] Đăng ký thanh toán tại khách sạn',
      createdAt: nowIso
    });
    db.statusLogs.unshift({
      id: db.nextIds.log++,
      bookingId,
      fromBookingStatus: null,
      toBookingStatus: bookingStatus,
      fromPaymentStatus: null,
      toPaymentStatus: paymentStatus,
      changedBy: u.id,
      actorRole: u.role,
      note: 'Tạo đơn đặt phòng mới',
      createdAt: nowIso
    });
    saveDb(db);
    return ok(config, buildBookingRecord(db, newBooking));
  }

  if (method === 'GET' && path === '/bookings/my') {
    const u = requireAuth();
    const statusFilter = params.get('status') || '';
    const page = Number(params.get('page') || 1);
    const limit = Number(params.get('limit') || 10);
    const filtered = db.bookings
      .filter((b) => b.userId === u.id && (!statusFilter || b.bookingStatus === statusFilter))
      .map((b) => buildBookingRecord(db, b));
    const paged = paginate(filtered, page, limit);
    return ok(config, paged.slice, 'OK', paged.meta);
  }

  if (method === 'GET' && path === '/calendar/my-bookings') {
    const u = requireAuth();
    const events: CustomerCalendarEvent[] = db.bookings
      .filter((b) => b.userId === u.id)
      .map((b) => ({
        id: b.id,
        bookingCode: b.bookingCode,
        title: `${b.bookingCode} (${b.rooms.map((br) => db.rooms.find((r) => r.id === br.roomId)?.roomCode).join(', ')})`,
        start: b.checkInDate,
        end: b.checkOutDate,
        bookingStatus: b.bookingStatus,
        paymentStatus: b.paymentStatus,
        colorCode:
          b.bookingStatus === 'CHECKED_IN'
            ? 'RED'
            : b.bookingStatus === 'CONFIRMED'
              ? 'GREEN'
              : b.bookingStatus === 'PENDING_PAYMENT'
                ? 'PURPLE'
                : b.bookingStatus === 'PENDING_CONFIRMATION'
                  ? 'YELLOW'
                  : 'GRAY',
        totalAmount: b.totalAmount
      }));
    return ok(config, events);
  }

  const myBookingMatch = path.match(/^\/bookings\/([A-Za-z0-9_-]+)$/);
  if (method === 'GET' && myBookingMatch) {
    const u = requireAuth();
    const code = myBookingMatch[1];
    const b = db.bookings.find((item) => item.bookingCode === code);
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn đặt phòng.');
    if (b.userId !== u.id && u.role !== 'ADMIN') {
      makeAxiosError(config, 403, 'Bạn không có quyền xem đơn đặt phòng của người khác.');
    }
    return ok(config, buildBookingRecord(db, b));
  }

  const cancelMyMatch = path.match(/^\/bookings\/([A-Za-z0-9_-]+)\/cancel$/);
  if (method === 'POST' && cancelMyMatch) {
    const u = requireAuth();
    const b = db.bookings.find((item) => item.bookingCode === cancelMyMatch[1]);
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn đặt phòng.');
    if (b.userId !== u.id && u.role !== 'ADMIN') {
      makeAxiosError(config, 403, 'Không có quyền hủy đơn của người khác.');
    }
    if (!['PENDING_PAYMENT', 'PENDING_CONFIRMATION', 'CONFIRMED'].includes(b.bookingStatus)) {
      makeAxiosError(config, 400, 'Chỉ có thể hủy đơn ở trạng thái chờ hoặc đã xác nhận.');
    }
    const prevStatus = b.bookingStatus;
    const prevPay = b.paymentStatus;
    b.bookingStatus = 'CANCELLED';
    b.cancelledAt = new Date().toISOString();
    b.cancellationReason = String(body.reason || 'Khách hàng chủ động hủy đơn');
    if (b.paymentStatus === 'SUCCESS') {
      b.paymentStatus = 'REFUNDED';
      const p = db.payments.find((pay) => pay.bookingId === b.id);
      if (p) {
        p.paymentStatus = 'REFUNDED';
        p.refundedAmount = p.amount;
        p.note = '[DEMO] Hoàn tiền mô phỏng sau khi hủy phòng';
      }
    }
    db.statusLogs.unshift({
      id: db.nextIds.log++,
      bookingId: b.id,
      fromBookingStatus: prevStatus,
      toBookingStatus: 'CANCELLED',
      fromPaymentStatus: prevPay,
      toPaymentStatus: b.paymentStatus,
      changedBy: u.id,
      actorRole: u.role,
      note: b.cancellationReason,
      createdAt: new Date().toISOString()
    });
    saveDb(db);
    return ok(config, buildBookingRecord(db, b));
  }

  const reviewMatch = path.match(/^\/bookings\/([A-Za-z0-9_-]+)\/review$/);
  if (method === 'POST' && reviewMatch) {
    const u = requireAuth();
    const b = db.bookings.find((item) => item.bookingCode === reviewMatch[1]);
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn.');
    if (b.userId !== u.id) makeAxiosError(config, 403, 'Chỉ chủ đơn mới được đánh giá.');
    if (b.bookingStatus !== 'CHECKED_OUT') {
      makeAxiosError(config, 400, 'Chỉ có thể đánh giá sau khi đã trả phòng (CHECKED_OUT).');
    }
    const room = db.rooms.find((r) => r.id === b.rooms[0]?.roomId);
    b.review = {
      id: db.nextIds.review++,
      userId: u.id,
      roomTypeId: room?.roomTypeId || 1,
      rating: Math.min(5, Math.max(1, Number(body.rating || 5))),
      comment: String(body.comment || '').trim(),
      authorName: u.fullName,
      createdAt: new Date().toISOString()
    };
    saveDb(db);
    return ok(config, { id: b.review.id, rating: b.review.rating, comment: b.review.comment });
  }

  // --- VNPAY SANDBOX SIMULATION ---
  if (method === 'POST' && path === '/payments/vnpay/create-url') {
    const u = requireAuth();
    const b = db.bookings.find((item) => item.bookingCode === String(body.bookingCode || ''));
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn đặt phòng.');
    if (b.userId !== u.id && u.role !== 'ADMIN') makeAxiosError(config, 403, 'Không có quyền.');
    const pay = db.payments.find((p) => p.bookingId === b.id);
    const txnRef = pay?.transactionRef || `SIM-TXN-${b.id}`;
    return ok(config, {
      paymentUrl: `https://sandbox.local/payment/vnpay-sandbox?bookingCode=${encodeURIComponent(b.bookingCode)}&txnRef=${encodeURIComponent(txnRef)}&amount=${b.totalAmount}`,
      transactionRef: txnRef,
      expiresAt: b.holdExpiresAt,
      mode: 'SANDBOX_SIMULATOR'
    });
  }

  if (method === 'POST' && path === '/payments/vnpay/sandbox-simulate') {
    const u = requireAuth();
    const bookingCode = String(body.bookingCode || '');
    const outcome = String(body.outcome || 'SUCCESS');
    const b = db.bookings.find((item) => item.bookingCode === bookingCode);
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn đặt phòng.');
    if (b.userId !== u.id && u.role !== 'ADMIN') makeAxiosError(config, 403, 'Không có quyền.');

    const pay = db.payments.find((p) => p.bookingId === b.id);
    const txnRef = pay?.transactionRef || `SIM-TXN-${b.id}`;
    const prevStatus = b.bookingStatus;
    const prevPay = b.paymentStatus;
    const nowIso = new Date().toISOString();

    if (outcome === 'SUCCESS') {
      b.bookingStatus = 'CONFIRMED';
      b.paymentStatus = 'SUCCESS';
      b.holdExpiresAt = null;
      if (pay) {
        pay.paymentStatus = 'SUCCESS';
        pay.gatewayTransactionNo = `VNPAY-SIM-${Date.now().toString().slice(-6)}`;
        pay.gatewayResponseCode = '00';
        pay.signatureVerified = true;
        pay.paidAt = nowIso;
        pay.note = '[DEMO] VNPay Sandbox mô phỏng thanh toán thành công';
      }
    } else {
      b.paymentStatus = 'FAILED';
      if (pay) {
        pay.paymentStatus = 'FAILED';
        pay.gatewayResponseCode = '24';
        pay.signatureVerified = true;
        pay.note = '[DEMO] VNPay Sandbox mô phỏng thanh toán thất bại / hủy giao dịch';
      }
    }

    db.statusLogs.unshift({
      id: db.nextIds.log++,
      bookingId: b.id,
      fromBookingStatus: prevStatus,
      toBookingStatus: b.bookingStatus,
      fromPaymentStatus: prevPay,
      toPaymentStatus: b.paymentStatus,
      changedBy: u.id,
      actorRole: u.role,
      note: outcome === 'SUCCESS' ? 'VNPay Sandbox IPN: Thành công' : 'VNPay Sandbox IPN: Thất bại',
      createdAt: nowIso
    });
    saveDb(db);

    const rsp = outcome === 'SUCCESS' ? '00' : '24';
    const returnQuery = `vnp_TxnRef=${encodeURIComponent(txnRef)}&vnp_ResponseCode=${rsp}&bookingCode=${encodeURIComponent(b.bookingCode)}`;
    return ok(config, {
      returnQuery,
      ipnResult: { RspCode: rsp, Message: outcome === 'SUCCESS' ? 'Confirm Success' : 'Payment Cancelled' }
    });
  }

  if (method === 'GET' && path === '/payments/vnpay/return') {
    const txnRef = params.get('vnp_TxnRef') || '';
    const bookingCode = params.get('bookingCode') || '';
    const pay =
      db.payments.find((p) => p.transactionRef === txnRef) ||
      db.payments.find((p) => {
        const b = db.bookings.find((bk) => bk.id === p.bookingId);
        return b?.bookingCode === bookingCode;
      });
    const b = pay
      ? db.bookings.find((bk) => bk.id === pay.bookingId)
      : db.bookings.find((bk) => bk.bookingCode === bookingCode);

    if (!b || !pay) makeAxiosError(config, 404, 'Không tìm thấy giao dịch VNPay.');
    const view: VnpayReturnView = {
      signatureValid: pay.signatureVerified,
      isSandboxMode: true,
      transactionRef: pay.transactionRef,
      bookingCode: b.bookingCode,
      paymentMethod: b.paymentMethod,
      authoritativeBookingStatus: b.bookingStatus,
      authoritativePaymentStatus: b.paymentStatus,
      gatewayResponseCode: pay.gatewayResponseCode,
      amount: pay.amount,
      paidAt: pay.paidAt,
      note: pay.note,
      checkInDate: b.checkInDate,
      checkOutDate: b.checkOutDate,
      nightsCount: b.nightsCount,
      rooms: b.rooms.map((br) => {
        const r = db.rooms.find((rm) => rm.id === br.roomId)!;
        const rt = db.roomTypes.find((t) => t.id === r.roomTypeId)!;
        return { roomCode: r.roomCode, roomTypeName: rt.name };
      })
    };
    return ok(config, view);
  }

  const bookingPaymentsMatch = path.match(/^\/payments\/booking\/([A-Za-z0-9_-]+)$/);
  if (method === 'GET' && bookingPaymentsMatch) {
    const u = requireAuth();
    const b = db.bookings.find((item) => item.bookingCode === bookingPaymentsMatch[1]);
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn.');
    if (b.userId !== u.id && u.role !== 'ADMIN') makeAxiosError(config, 403, 'Không có quyền.');
    return ok(config, buildBookingRecord(db, b).payments);
  }

  // --- ADMIN REPORTS & CALENDAR ---
  if (method === 'GET' && path === '/reports/dashboard') {
    requireAdmin();
    const period = (params.get('period') as DashboardPeriod) || 'month';
    const today = todayIso();
    const tomorrow = addDaysIso(1);
    const activeRooms = db.rooms.filter((r) => r.status !== 'DISCONTINUED');
    const maintenanceRoomsToday = db.rooms.filter(
      (r) =>
        r.status === 'MAINTENANCE' ||
        db.roomBlocks.some((blk) => blk.isActive && blk.roomId === r.id && rangesOverlap(today, tomorrow, blk.startDate, blk.endDate))
    ).length;
    const occupiedRoomsToday = db.bookings
      .filter((b) => b.bookingStatus === 'CHECKED_IN')
      .reduce((sum, b) => sum + b.rooms.length, 0);
    const reservedRoomsToday = db.bookings
      .filter(
        (b) =>
          (b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'PENDING_CONFIRMATION' || b.bookingStatus === 'PENDING_PAYMENT') &&
          rangesOverlap(today, tomorrow, b.checkInDate, b.checkOutDate)
      )
      .reduce((sum, b) => sum + b.rooms.length, 0);
    const availableRoomsToday = Math.max(
      0,
      activeRooms.length - maintenanceRoomsToday - occupiedRoomsToday - reservedRoomsToday
    );

    const paidPayments = db.payments.filter((p) => p.paymentStatus === 'SUCCESS' || p.paymentStatus === 'PARTIALLY_REFUNDED');
    const settledRevenue = paidPayments.reduce((s, p) => s + (p.amount - p.refundedAmount), 0);
    const unpaidPays = db.payments.filter((p) => p.paymentStatus === 'UNPAID' || p.paymentStatus === 'PENDING');

    const kpis: DashboardKpis = {
      period,
      totalRooms: activeRooms.length,
      availableRoomsToday,
      reservedRoomsToday,
      occupiedRoomsToday,
      maintenanceRoomsToday,
      todayBookingsCount: db.bookings.filter((b) => b.createdAt.slice(0, 10) === today).length,
      periodBookingsCount: db.bookings.length,
      totalBookingsCount: db.bookings.length,
      pendingConfirmationCount: db.bookings.filter((b) => b.bookingStatus === 'PENDING_CONFIRMATION').length,
      confirmedBookingsCount: db.bookings.filter((b) => b.bookingStatus === 'CONFIRMED').length,
      upcomingBookingsCount: db.bookings.filter(
        (b) => (b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'PENDING_CONFIRMATION') && b.checkInDate >= today
      ).length,
      cancelledBookingsCount: db.bookings.filter((b) => b.bookingStatus === 'CANCELLED').length,
      todayRevenue: settledRevenue,
      monthlyRevenue: settledRevenue,
      periodRevenue: settledRevenue,
      unpaidTransactionsCount: unpaidPays.length,
      unpaidAmount: unpaidPays.reduce((s, p) => s + p.amount, 0)
    };
    return ok(config, kpis);
  }

  if (method === 'GET' && path === '/reports/charts') {
    requireAdmin();
    const year = Number(params.get('year') || new Date().getFullYear());
    const currentMonth = new Date().getMonth() + 1;
    const totalRooms = Math.max(1, db.rooms.filter((r) => r.status !== 'DISCONTINUED').length);

    const monthlyRevenue = Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const rev = db.bookings
        .filter(
          (b) =>
            new Date(b.createdAt).getMonth() + 1 === m &&
            (b.paymentStatus === 'SUCCESS' || b.paymentStatus === 'PARTIALLY_REFUNDED')
        )
        .reduce((sum, b) => sum + b.totalAmount, 0);
      return { month: m, revenue: rev };
    });

    const monthlyBookingsAndOccupancy = Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const list = db.bookings.filter(
        (b) => new Date(b.checkInDate).getMonth() + 1 === m && b.bookingStatus !== 'CANCELLED' && b.bookingStatus !== 'EXPIRED'
      );
      const nights = list.reduce((s, b) => s + b.nightsCount * b.rooms.length, 0);
      const occ = Math.min(100, Math.round((nights / (totalRooms * 30)) * 100));
      return {
        month: m,
        bookingsCount: m === currentMonth ? Math.max(list.length, db.bookings.length) : list.length,
        occupiedNights: nights,
        occupancyRatePercent: occ
      };
    });

    const statuses: BookingStatus[] = [
      'CONFIRMED',
      'CHECKED_IN',
      'CHECKED_OUT',
      'PENDING_CONFIRMATION',
      'PENDING_PAYMENT',
      'CANCELLED',
      'EXPIRED'
    ];
    const bookingStatusDistribution = statuses.map((st) => ({
      status: st,
      count: db.bookings.filter((b) => b.bookingStatus === st).length
    }));
    const cancelledCount = db.bookings.filter((b) => b.bookingStatus === 'CANCELLED').length;
    const cancellationRatePercent = db.bookings.length
      ? Number(((cancelledCount / db.bookings.length) * 100).toFixed(1))
      : 0;

    const paymentMethodBreakdown = (['VNPAY', 'PAY_AT_HOTEL'] as PaymentMethod[]).map((pm) => {
      const txns = db.payments.filter((p) => p.paymentMethod === pm);
      const net = txns
        .filter((p) => p.paymentStatus === 'SUCCESS' || p.paymentStatus === 'PARTIALLY_REFUNDED')
        .reduce((s, p) => s + (p.amount - p.refundedAmount), 0);
      return { paymentMethod: pm, transactionsCount: txns.length, netRevenue: net };
    });

    const roomTypePerformance = db.roomTypes.map((rt) => {
      const rtRoomIds = new Set(db.rooms.filter((r) => r.roomTypeId === rt.id).map((r) => r.id));
      const matched = db.bookings.filter((b) => b.rooms.some((br) => rtRoomIds.has(br.roomId)));
      const nights = matched
        .filter((b) => b.bookingStatus !== 'CANCELLED' && b.bookingStatus !== 'EXPIRED')
        .reduce((s, b) => s + b.nightsCount, 0);
      const settled = matched
        .filter((b) => b.paymentStatus === 'SUCCESS')
        .reduce((s, b) => s + b.totalAmount, 0);
      return {
        roomTypeId: rt.id,
        roomTypeName: rt.name,
        totalPhysicalRooms: rtRoomIds.size,
        bookingsCount: matched.length,
        bookedNights: nights,
        settledRoomRevenue: settled
      };
    });

    const charts: DashboardCharts = {
      year,
      monthlyRevenue,
      monthlyBookingsAndOccupancy,
      bookingStatusDistribution,
      cancellationRatePercent,
      paymentMethodBreakdown,
      roomTypePerformance
    };
    return ok(config, charts);
  }

  if (method === 'GET' && path === '/calendar/admin') {
    requireAdmin();
    const from = params.get('from') || todayIso();
    const to = params.get('to') || addDaysIso(7);
    const roomIdFilter = params.get('roomId') ? Number(params.get('roomId')) : null;
    const floorFilter = params.get('floor') ? Number(params.get('floor')) : null;
    const rtFilter = params.get('roomTypeId') ? Number(params.get('roomTypeId')) : null;
    const stFilter = params.get('bookingStatus') || '';

    const rooms: AdminCalendarRoom[] = db.rooms
      .filter((r) => {
        if (r.status === 'DISCONTINUED') return false;
        if (roomIdFilter && r.id !== roomIdFilter) return false;
        if (floorFilter && r.floor !== floorFilter) return false;
        if (rtFilter && r.roomTypeId !== rtFilter) return false;
        return true;
      })
      .map((r) => {
        const rt = db.roomTypes.find((t) => t.id === r.roomTypeId)!;
        const timelineEvents: AdminCalendarRoom['timelineEvents'] = [];

        for (const blk of db.roomBlocks) {
          if (blk.isActive && blk.roomId === r.id && rangesOverlap(from, to, blk.startDate, blk.endDate)) {
            timelineEvents.push({
              kind: 'BLOCK',
              blockId: blk.id,
              blockType: blk.blockType,
              reason: blk.reason,
              startDate: blk.startDate,
              endDate: blk.endDate,
              color: 'GRAY'
            });
          }
        }

        for (const b of db.bookings) {
          if (!isBlockingStatus(b.bookingStatus)) continue;
          if (stFilter && b.bookingStatus !== stFilter) continue;
          for (const br of b.rooms) {
            if (br.roomId === r.id && rangesOverlap(from, to, br.checkInDate, br.checkOutDate)) {
              timelineEvents.push({
                kind: 'BOOKING',
                bookingId: b.id,
                bookingCode: b.bookingCode,
                guestName: b.guestName,
                guestPhone: b.guestPhone,
                startDate: br.checkInDate,
                endDate: br.checkOutDate,
                bookingStatus: b.bookingStatus,
                paymentStatus: b.paymentStatus,
                totalAmount: b.totalAmount,
                color:
                  b.bookingStatus === 'CHECKED_IN'
                    ? 'RED'
                    : b.bookingStatus === 'PENDING_PAYMENT'
                      ? 'PURPLE'
                      : b.bookingStatus === 'PENDING_CONFIRMATION'
                        ? 'YELLOW'
                        : 'GREEN'
              });
            }
          }
        }

        return {
          roomId: r.id,
          roomCode: r.roomCode,
          floor: r.floor,
          roomStatus: r.status,
          roomTypeName: rt.name,
          timelineEvents
        };
      });

    return ok(config, {
      from,
      to,
      legend: {
        GREEN: 'Trống / Đã xác nhận',
        RED: 'Đang lưu trú (Checked-in)',
        YELLOW: 'Chờ xác nhận (Pay at Hotel)',
        PURPLE: 'Đang giữ chỗ chờ VNPay',
        GRAY: 'Khóa bảo trì / Ngừng phục vụ'
      },
      rooms
    });
  }

  if (method === 'POST' && path === '/calendar/admin/blocks') {
    const admin = requireAdmin();
    const roomId = Number(body.roomId);
    const startDate = String(body.startDate || '');
    const endDate = String(body.endDate || '');
    if (endDate <= startDate) {
      makeAxiosError(config, 400, 'Ngày kết thúc khóa phòng phải sau ngày bắt đầu.');
    }
    if (!isRoomFreeForRange(db, roomId, startDate, endDate)) {
      makeAxiosError(config, 409, 'Phòng đang có đơn đặt trùng trong khoảng thời gian này.');
    }
    const blk: StoredRoomBlock = {
      id: db.nextIds.block++,
      roomId,
      blockType: (body.blockType as StoredRoomBlock['blockType']) || 'MAINTENANCE',
      startDate,
      endDate,
      reason: String(body.reason || 'Khóa phòng nội bộ'),
      isActive: true,
      createdBy: admin.id
    };
    db.roomBlocks.push(blk);
    saveDb(db);
    return ok(config, blk);
  }

  const delBlockMatch = path.match(/^\/calendar\/admin\/blocks\/(\d+)$/);
  if (method === 'DELETE' && delBlockMatch) {
    requireAdmin();
    const blk = db.roomBlocks.find((item) => item.id === Number(delBlockMatch[1]));
    if (blk) blk.isActive = false;
    saveDb(db);
    return ok(config, null, 'Đã mở khóa phòng');
  }

  // --- ADMIN ROOMS, TYPES & IMAGES ---
  if (method === 'GET' && path === '/admin/rooms') {
    requireAdmin();
    const items: AdminRoomItem[] = db.rooms.map((r) => {
      const rt = db.roomTypes.find((t) => t.id === r.roomTypeId)!;
      const count = db.bookings.filter((b) => b.rooms.some((br) => br.roomId === r.id)).length;
      return {
        id: r.id,
        roomCode: r.roomCode,
        roomTypeId: r.roomTypeId,
        floor: r.floor,
        customPrice: r.customPrice,
        status: r.status,
        notes: r.notes,
        roomType: rt,
        roomImages: getRoomImages(db, rt.id, r.id),
        _count: { bookingRooms: count }
      };
    });
    return ok(config, items);
  }

  if (method === 'POST' && path === '/admin/rooms') {
    requireAdmin();
    const roomCode = String(body.roomCode || '').trim().toUpperCase();
    if (!roomCode) makeAxiosError(config, 400, 'Mã phòng không được để trống.');
    if (db.rooms.some((r) => r.roomCode === roomCode)) {
      makeAxiosError(config, 409, `Mã phòng ${roomCode} đã tồn tại.`);
    }
    const created: StoredRoom = {
      id: db.nextIds.room++,
      roomCode,
      roomTypeId: Number(body.roomTypeId || 1),
      floor: Number(body.floor || 1),
      customPrice: body.customPrice ? Number(body.customPrice) : null,
      status: (body.status as RoomStatus) || 'ACTIVE',
      notes: body.notes ? String(body.notes) : null
    };
    db.rooms.push(created);
    saveDb(db);
    return ok(config, created);
  }

  const adminRoomMatch = path.match(/^\/admin\/rooms\/(\d+)$/);
  if (method === 'PUT' && adminRoomMatch) {
    requireAdmin();
    const r = db.rooms.find((room) => room.id === Number(adminRoomMatch[1]));
    if (!r) makeAxiosError(config, 404, 'Không tìm thấy phòng.');
    if (body.roomCode) r.roomCode = String(body.roomCode).trim().toUpperCase();
    if (body.roomTypeId) r.roomTypeId = Number(body.roomTypeId);
    if (body.floor !== undefined) r.floor = Number(body.floor);
    if (body.customPrice !== undefined) r.customPrice = body.customPrice ? Number(body.customPrice) : null;
    if (body.status) r.status = body.status as RoomStatus;
    if (body.notes !== undefined) r.notes = body.notes ? String(body.notes) : null;
    saveDb(db);
    return ok(config, r);
  }

  if (method === 'DELETE' && adminRoomMatch) {
    requireAdmin();
    const r = db.rooms.find((room) => room.id === Number(adminRoomMatch[1]));
    if (!r) makeAxiosError(config, 404, 'Không tìm thấy phòng.');
    r.status = 'DISCONTINUED';
    saveDb(db);
    return ok(config, r);
  }

  if (method === 'POST' && path === '/admin/room-types') {
    requireAdmin();
    const rt: StoredRoomType = {
      id: db.nextIds.roomType++,
      name: String(body.name || ''),
      slug: String(body.slug || '').toLowerCase(),
      description: String(body.description || ''),
      basePrice: Number(body.basePrice || 1000000),
      taxRate: Number(body.taxRate ?? 10),
      serviceFeeRate: Number(body.serviceFeeRate ?? 5),
      maxAdults: Number(body.maxAdults ?? 2),
      maxChildren: Number(body.maxChildren ?? 1),
      maxGuests: Number(body.maxGuests ?? 2),
      bedCount: Number(body.bedCount ?? 1),
      bedDescription: String(body.bedDescription || ''),
      areaSqm: Number(body.areaSqm ?? 28),
      amenities: Array.isArray(body.amenities) ? (body.amenities as string[]) : [],
      checkinPolicy: String(body.checkinPolicy || ''),
      cancellationPolicy: String(body.cancellationPolicy || '')
    };
    db.roomTypes.push(rt);
    saveDb(db);
    return ok(config, rt);
  }

  const adminRtMatch = path.match(/^\/admin\/room-types\/(\d+)$/);
  if (method === 'PUT' && adminRtMatch) {
    requireAdmin();
    const rt = db.roomTypes.find((t) => t.id === Number(adminRtMatch[1]));
    if (!rt) makeAxiosError(config, 404, 'Không tìm thấy loại phòng.');
    Object.assign(rt, {
      ...(body.name !== undefined ? { name: String(body.name) } : {}),
      ...(body.description !== undefined ? { description: String(body.description) } : {}),
      ...(body.basePrice !== undefined ? { basePrice: Number(body.basePrice) } : {}),
      ...(body.taxRate !== undefined ? { taxRate: Number(body.taxRate) } : {}),
      ...(body.serviceFeeRate !== undefined ? { serviceFeeRate: Number(body.serviceFeeRate) } : {}),
      ...(body.maxAdults !== undefined ? { maxAdults: Number(body.maxAdults) } : {}),
      ...(body.maxChildren !== undefined ? { maxChildren: Number(body.maxChildren) } : {}),
      ...(body.maxGuests !== undefined ? { maxGuests: Number(body.maxGuests) } : {}),
      ...(body.bedCount !== undefined ? { bedCount: Number(body.bedCount) } : {}),
      ...(body.bedDescription !== undefined ? { bedDescription: String(body.bedDescription) } : {}),
      ...(body.areaSqm !== undefined ? { areaSqm: Number(body.areaSqm) } : {}),
      ...(Array.isArray(body.amenities) ? { amenities: body.amenities as string[] } : {}),
      ...(body.checkinPolicy !== undefined ? { checkinPolicy: String(body.checkinPolicy) } : {}),
      ...(body.cancellationPolicy !== undefined ? { cancellationPolicy: String(body.cancellationPolicy) } : {})
    });
    saveDb(db);
    return ok(config, rt);
  }

  if (method === 'POST' && path === '/admin/room-images') {
    requireAdmin();
    const roomTypeId = Number(body.roomTypeId);
    const url = String(body.imageBase64 || body.imageUrl || '').trim();
    if (!url) makeAxiosError(config, 400, 'Vui lòng nhập URL ảnh hoặc tải ảnh lên.');
    if (body.isPrimary) {
      for (const img of db.roomImages) {
        if (img.roomTypeId === roomTypeId) img.isPrimary = false;
      }
    }
    const created: RoomImageItem = {
      id: db.nextIds.image++,
      roomTypeId,
      roomId: body.roomId ? Number(body.roomId) : null,
      imageUrl: url,
      isIllustrative: body.isIllustrative !== false,
      isPrimary: Boolean(body.isPrimary),
      displayOrder: Number(body.displayOrder || db.roomImages.length + 1),
      altText: body.altText ? String(body.altText) : null
    };
    db.roomImages.push(created);
    saveDb(db);
    return ok(config, created);
  }

  const adminImgMatch = path.match(/^\/admin\/room-images\/(\d+)$/);
  if (method === 'PATCH' && adminImgMatch) {
    requireAdmin();
    const img = db.roomImages.find((i) => i.id === Number(adminImgMatch[1]));
    if (!img) makeAxiosError(config, 404, 'Không tìm thấy ảnh.');
    if (body.isPrimary) {
      for (const other of db.roomImages) {
        if (other.roomTypeId === img.roomTypeId) other.isPrimary = false;
      }
    }
    if (body.isIllustrative !== undefined) img.isIllustrative = Boolean(body.isIllustrative);
    if (body.isPrimary !== undefined) img.isPrimary = Boolean(body.isPrimary);
    if (body.displayOrder !== undefined) img.displayOrder = Number(body.displayOrder);
    if (body.altText !== undefined) img.altText = body.altText ? String(body.altText) : null;
    saveDb(db);
    return ok(config, img);
  }

  if (method === 'DELETE' && adminImgMatch) {
    requireAdmin();
    db.roomImages = db.roomImages.filter((i) => i.id !== Number(adminImgMatch[1]));
    saveDb(db);
    return ok(config, null);
  }

  // --- ADMIN BOOKINGS ---
  if (method === 'GET' && path === '/admin/bookings') {
    requireAdmin();
    const q = (params.get('search') || '').trim().toLowerCase();
    const bs = params.get('bookingStatus') || '';
    const ps = params.get('paymentStatus') || '';
    const page = Number(params.get('page') || 1);
    const limit = Number(params.get('limit') || 15);
    const filtered = db.bookings
      .filter((b) => {
        if (bs && b.bookingStatus !== bs) return false;
        if (ps && b.paymentStatus !== ps) return false;
        if (q) {
          const hay = `${b.bookingCode} ${b.guestName} ${b.guestEmail} ${b.guestPhone}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((b) => buildBookingRecord(db, b));
    const paged = paginate(filtered, page, limit);
    return ok(config, paged.slice, 'OK', paged.meta);
  }

  const adminBookingAction = path.match(
    /^\/admin\/bookings\/([A-Za-z0-9_-]+)\/(confirm|reject|cancel|check-in|check-out)$/
  );
  if (method === 'POST' && adminBookingAction) {
    const admin = requireAdmin();
    const [, code, action] = adminBookingAction;
    const b = db.bookings.find((item) => item.bookingCode === code);
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn đặt phòng.');

    const prevStatus = b.bookingStatus;
    const prevPay = b.paymentStatus;
    const nowIso = new Date().toISOString();

    if (action === 'confirm') {
      b.bookingStatus = 'CONFIRMED';
    } else if (action === 'reject' || action === 'cancel') {
      b.bookingStatus = 'CANCELLED';
      b.cancelledAt = nowIso;
      b.cancellationReason = String(body.reason || 'Quản trị viên hủy đơn');
      if (b.paymentStatus === 'SUCCESS') {
        b.paymentStatus = 'REFUNDED';
        const p = db.payments.find((pay) => pay.bookingId === b.id);
        if (p) {
          p.paymentStatus = 'REFUNDED';
          p.refundedAmount = p.amount;
        }
      }
    } else if (action === 'check-in') {
      b.bookingStatus = 'CHECKED_IN';
      b.checkedInAt = nowIso;
    } else if (action === 'check-out') {
      b.bookingStatus = 'CHECKED_OUT';
      b.checkedOutAt = nowIso;
    }

    db.statusLogs.unshift({
      id: db.nextIds.log++,
      bookingId: b.id,
      fromBookingStatus: prevStatus,
      toBookingStatus: b.bookingStatus,
      fromPaymentStatus: prevPay,
      toPaymentStatus: b.paymentStatus,
      changedBy: admin.id,
      actorRole: 'ADMIN',
      note: String(body.note || body.reason || `Admin thực hiện ${action}`),
      createdAt: nowIso
    });
    saveDb(db);
    return ok(config, buildBookingRecord(db, b));
  }

  const reassignMatch = path.match(/^\/admin\/bookings\/([A-Za-z0-9_-]+)\/reassign-room$/);
  if (method === 'PATCH' && reassignMatch) {
    const admin = requireAdmin();
    const b = db.bookings.find((item) => item.bookingCode === reassignMatch[1]);
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn.');
    const oldRoomId = Number(body.oldRoomId);
    const newRoomId = Number(body.newRoomId);
    if (!isRoomFreeForRange(db, newRoomId, b.checkInDate, b.checkOutDate, b.id)) {
      makeAxiosError(config, 409, 'Phòng chuyển đến đang bận hoặc bảo trì trong khoảng ngày này.');
    }
    const targetBr = b.rooms.find((br) => br.roomId === oldRoomId);
    if (targetBr) targetBr.roomId = newRoomId;
    db.statusLogs.unshift({
      id: db.nextIds.log++,
      bookingId: b.id,
      fromBookingStatus: b.bookingStatus,
      toBookingStatus: b.bookingStatus,
      fromPaymentStatus: b.paymentStatus,
      toPaymentStatus: b.paymentStatus,
      changedBy: admin.id,
      actorRole: 'ADMIN',
      note: String(body.reason || `Đổi phòng sang ID #${newRoomId}`),
      createdAt: new Date().toISOString()
    });
    saveDb(db);
    return ok(config, buildBookingRecord(db, b));
  }

  // --- ADMIN CUSTOMERS, ACCOUNTS, PAYMENTS, LOGS ---
  if (method === 'GET' && path === '/admin/customers') {
    requireAdmin();
    const q = (params.get('search') || '').trim().toLowerCase();
    const page = Number(params.get('page') || 1);
    const limit = Number(params.get('limit') || 15);
    const list = db.users
      .filter((u) => u.role === 'CUSTOMER')
      .filter((u) => !q || `${u.fullName} ${u.email} ${u.phone || ''}`.toLowerCase().includes(q))
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        isActive: u.isActive,
        createdAt: u.createdAt,
        _count: { bookings: db.bookings.filter((b) => b.userId === u.id).length }
      }));
    const paged = paginate(list, page, limit);
    return ok(config, paged.slice, 'OK', paged.meta);
  }

  const custDetailMatch = path.match(/^\/admin\/customers\/(\d+)$/);
  if (method === 'GET' && custDetailMatch) {
    requireAdmin();
    const u = db.users.find((item) => item.id === Number(custDetailMatch[1]));
    if (!u) makeAxiosError(config, 404, 'Không tìm thấy khách hàng.');
    const custBookings = db.bookings
      .filter((b) => b.userId === u.id)
      .map((b) => buildBookingRecord(db, b));
    return ok(config, {
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      phone: u.phone,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt,
      _count: { bookings: custBookings.length },
      bookings: custBookings
    });
  }

  if (method === 'GET' && path === '/admin/accounts') {
    requireAdmin();
    const q = (params.get('search') || '').trim().toLowerCase();
    const roleFilter = params.get('role') || '';
    const page = Number(params.get('page') || 1);
    const limit = Number(params.get('limit') || 15);
    const list: AdminAccountItem[] = db.users
      .filter((u) => (!roleFilter || u.role === roleFilter) && (!q || `${u.fullName} ${u.email}`.toLowerCase().includes(q)))
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        role: u.role,
        isActive: u.isActive,
        failedLoginAttempts: u.failedLoginAttempts,
        lockedUntil: u.lockedUntil,
        createdAt: u.createdAt,
        _count: { bookings: db.bookings.filter((b) => b.userId === u.id).length }
      }));
    const paged = paginate(list, page, limit);
    return ok(config, paged.slice, 'OK', paged.meta);
  }

  const accStatusMatch = path.match(/^\/admin\/accounts\/(\d+)\/status$/);
  if (method === 'PATCH' && accStatusMatch) {
    const admin = requireAdmin();
    const target = db.users.find((u) => u.id === Number(accStatusMatch[1]));
    if (!target) makeAxiosError(config, 404, 'Không tìm thấy tài khoản.');
    if (target.id === admin.id) makeAxiosError(config, 400, 'Không thể tự khóa tài khoản của chính mình.');
    target.isActive = Boolean(body.isActive);
    saveDb(db);
    return ok(config, toAuthUser(target));
  }

  if (method === 'GET' && path === '/admin/payments') {
    requireAdmin();
    const q = (params.get('search') || '').trim().toLowerCase();
    const ps = params.get('paymentStatus') || '';
    const pm = params.get('paymentMethod') || '';
    const page = Number(params.get('page') || 1);
    const limit = Number(params.get('limit') || 15);
    const list: PaymentRecord[] = db.payments
      .map((p) => {
        const b = db.bookings.find((bk) => bk.id === p.bookingId)!;
        const rec = p.recordedBy ? db.users.find((u) => u.id === p.recordedBy) : null;
        return {
          ...p,
          booking: {
            bookingCode: b.bookingCode,
            guestName: b.guestName,
            guestPhone: b.guestPhone,
            bookingStatus: b.bookingStatus,
            totalAmount: b.totalAmount
          },
          recorder: rec ? { id: rec.id, fullName: rec.fullName } : null
        };
      })
      .filter((p) => {
        if (ps && p.paymentStatus !== ps) return false;
        if (pm && p.paymentMethod !== pm) return false;
        if (q) {
          const hay = `${p.transactionRef} ${p.booking?.bookingCode || ''} ${p.booking?.guestName || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    const paged = paginate(list, page, limit);
    return ok(config, paged.slice, 'OK', paged.meta);
  }

  if (method === 'POST' && path === '/admin/payments/pay-at-hotel') {
    const admin = requireAdmin();
    const b = db.bookings.find((item) => item.bookingCode === String(body.bookingCode || ''));
    if (!b) makeAxiosError(config, 404, 'Không tìm thấy đơn đặt phòng.');
    const pay = db.payments.find((p) => p.bookingId === b.id);
    const prevStatus = b.bookingStatus;
    const prevPay = b.paymentStatus;
    const nowIso = new Date().toISOString();

    b.paymentStatus = 'SUCCESS';
    if (b.bookingStatus === 'PENDING_CONFIRMATION') {
      b.bookingStatus = 'CONFIRMED';
    }
    if (pay) {
      pay.paymentStatus = 'SUCCESS';
      pay.gatewayResponseCode = 'HOTEL_PAID';
      pay.paidAt = nowIso;
      pay.recordedBy = admin.id;
      pay.note = String(body.note || '[DEMO] Thu tiền tại quầy lễ tân');
    }
    db.statusLogs.unshift({
      id: db.nextIds.log++,
      bookingId: b.id,
      fromBookingStatus: prevStatus,
      toBookingStatus: b.bookingStatus,
      fromPaymentStatus: prevPay,
      toPaymentStatus: 'SUCCESS',
      changedBy: admin.id,
      actorRole: 'ADMIN',
      note: String(body.note || 'Xác nhận thu tiền tại khách sạn'),
      createdAt: nowIso
    });
    saveDb(db);
    return ok(config, buildBookingRecord(db, b));
  }

  const refundMatch = path.match(/^\/admin\/payments\/(\d+)\/refund$/);
  if (method === 'POST' && refundMatch) {
    const admin = requireAdmin();
    const pay = db.payments.find((p) => p.id === Number(refundMatch[1]));
    if (!pay) makeAxiosError(config, 404, 'Không tìm thấy giao dịch.');
    const b = db.bookings.find((bk) => bk.id === pay.bookingId)!;
    const refundAmt = Math.min(pay.amount, Math.max(0, Number(body.refundAmount || 0)));
    const prevPay = b.paymentStatus;

    pay.refundedAmount = refundAmt;
    pay.paymentStatus = refundAmt >= pay.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
    pay.note = `[DEMO] Hoàn tiền: ${String(body.reason || 'Theo yêu cầu')}`;
    b.paymentStatus = pay.paymentStatus;

    db.statusLogs.unshift({
      id: db.nextIds.log++,
      bookingId: b.id,
      fromBookingStatus: b.bookingStatus,
      toBookingStatus: b.bookingStatus,
      fromPaymentStatus: prevPay,
      toPaymentStatus: pay.paymentStatus,
      changedBy: admin.id,
      actorRole: 'ADMIN',
      note: pay.note,
      createdAt: new Date().toISOString()
    });
    saveDb(db);
    return ok(config, pay);
  }

  if (method === 'GET' && path === '/admin/status-logs') {
    requireAdmin();
    const limit = Number(params.get('limit') || 100);
    const items: BookingStatusLogItem[] = db.statusLogs.slice(0, limit).map((l) => {
      const b = db.bookings.find((bk) => bk.id === l.bookingId);
      const actor = l.changedBy ? db.users.find((u) => u.id === l.changedBy) : null;
      return {
        ...l,
        booking: b ? { bookingCode: b.bookingCode } : undefined,
        actor: actor ? { id: actor.id, fullName: actor.fullName, email: actor.email } : null
      };
    });
    return ok(config, items);
  }

  makeAxiosError(config, 404, `Static Demo Endpoint chưa hỗ trợ: ${method} ${path}`);
}
