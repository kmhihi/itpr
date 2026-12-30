import {
  AdminAccountItem,
  AdminCalendarResponse,
  AdminCustomerDetail,
  AdminCustomerItem,
  AdminRoomItem,
  ApiEnvelope,
  BookingRecord,
  BookingStatus,
  BookingStatusLogItem,
  DashboardCharts,
  DashboardKpis,
  DashboardPeriod,
  PaginatedData,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  RoomImageItem,
  RoomStatus,
  RoomTypeInfo,
  UserRole
} from '../types';
import { apiClient } from './apiClient';

export const adminService = {
  async getDashboardKpis(period: DashboardPeriod = 'month'): Promise<DashboardKpis> {
    const res = await apiClient.get<ApiEnvelope<DashboardKpis>>('/reports/dashboard', {
      params: { period }
    });
    return res.data.data;
  },

  async getDashboardCharts(year?: number): Promise<DashboardCharts> {
    const res = await apiClient.get<ApiEnvelope<DashboardCharts>>('/reports/charts', {
      params: year ? { year } : undefined
    });
    return res.data.data;
  },

  async getMasterCalendar(params: {
    from: string;
    to: string;
    roomId?: number;
    floor?: number;
    roomTypeId?: number;
    bookingStatus?: 'PENDING_PAYMENT' | 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'CHECKED_IN';
  }): Promise<AdminCalendarResponse> {
    const res = await apiClient.get<ApiEnvelope<AdminCalendarResponse>>('/calendar/admin', {
      params
    });
    return res.data.data;
  },

  async createRoomBlock(payload: {
    roomId: number;
    startDate: string;
    endDate: string;
    blockType: 'MAINTENANCE' | 'INSPECTION' | 'ADMIN_HOLD';
    reason: string;
  }) {
    const res = await apiClient.post<ApiEnvelope<unknown>>('/calendar/admin/blocks', payload);
    return res.data.data;
  },

  async deactivateRoomBlock(blockId: number) {
    const res = await apiClient.delete<ApiEnvelope<unknown>>(`/calendar/admin/blocks/${blockId}`);
    return res.data.data;
  },

  async listRooms(): Promise<AdminRoomItem[]> {
    const res = await apiClient.get<ApiEnvelope<AdminRoomItem[]>>('/admin/rooms');
    return res.data.data;
  },

  async createRoom(payload: {
    roomCode: string;
    roomTypeId: number;
    floor: number;
    customPrice?: number | null;
    status?: RoomStatus;
    notes?: string | null;
  }) {
    const res = await apiClient.post<ApiEnvelope<AdminRoomItem>>('/admin/rooms', payload);
    return res.data.data;
  },

  async updateRoom(
    roomId: number,
    payload: Partial<{
      roomCode: string;
      roomTypeId: number;
      floor: number;
      customPrice: number | null;
      status: RoomStatus;
      notes: string | null;
    }>
  ) {
    const res = await apiClient.put<ApiEnvelope<AdminRoomItem>>(`/admin/rooms/${roomId}`, payload);
    return res.data.data;
  },

  async discontinueRoom(roomId: number) {
    const res = await apiClient.delete<ApiEnvelope<AdminRoomItem>>(`/admin/rooms/${roomId}`);
    return res.data.data;
  },

  async createRoomType(payload: {
    name: string;
    slug: string;
    description: string;
    basePrice: number;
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
  }): Promise<RoomTypeInfo> {
    const res = await apiClient.post<ApiEnvelope<RoomTypeInfo>>('/admin/room-types', payload);
    return res.data.data;
  },

  async updateRoomType(
    roomTypeId: number,
    payload: Partial<{
      name: string;
      description: string;
      basePrice: number;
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
    }>
  ): Promise<RoomTypeInfo> {
    const res = await apiClient.put<ApiEnvelope<RoomTypeInfo>>(
      `/admin/room-types/${roomTypeId}`,
      payload
    );
    return res.data.data;
  },

  async addRoomImage(payload: {
    roomTypeId: number;
    roomId?: number | null;
    imageUrl?: string;
    imageBase64?: string;
    isIllustrative?: boolean;
    isPrimary?: boolean;
    displayOrder?: number;
    altText?: string | null;
  }): Promise<RoomImageItem> {
    const res = await apiClient.post<ApiEnvelope<RoomImageItem>>('/admin/room-images', payload);
    return res.data.data;
  },

  async updateRoomImage(
    imageId: number,
    payload: Partial<{
      isIllustrative: boolean;
      isPrimary: boolean;
      displayOrder: number;
      altText: string | null;
    }>
  ): Promise<RoomImageItem> {
    const res = await apiClient.patch<ApiEnvelope<RoomImageItem>>(
      `/admin/room-images/${imageId}`,
      payload
    );
    return res.data.data;
  },

  async deleteRoomImage(imageId: number): Promise<void> {
    await apiClient.delete(`/admin/room-images/${imageId}`);
  },

  async listBookings(params: {
    search?: string;
    bookingStatus?: BookingStatus;
    paymentStatus?: PaymentStatus;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedData<BookingRecord>> {
    const res = await apiClient.get<ApiEnvelope<BookingRecord[]>>('/admin/bookings', {
      params
    });
    const items = res.data.data;
    return {
      items,
      meta: res.data.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        total: items.length,
        totalPages: 1
      }
    };
  },

  async confirmBooking(bookingCode: string, note?: string): Promise<BookingRecord> {
    const res = await apiClient.post<ApiEnvelope<BookingRecord>>(
      `/admin/bookings/${bookingCode}/confirm`,
      { note }
    );
    return res.data.data;
  },

  async rejectBooking(bookingCode: string, reason: string): Promise<BookingRecord> {
    const res = await apiClient.post<ApiEnvelope<BookingRecord>>(
      `/admin/bookings/${bookingCode}/reject`,
      { reason }
    );
    return res.data.data;
  },

  async cancelBooking(bookingCode: string, reason: string): Promise<BookingRecord> {
    const res = await apiClient.post<ApiEnvelope<BookingRecord>>(
      `/admin/bookings/${bookingCode}/cancel`,
      { reason }
    );
    return res.data.data;
  },

  async checkIn(bookingCode: string, note?: string): Promise<BookingRecord> {
    const res = await apiClient.post<ApiEnvelope<BookingRecord>>(
      `/admin/bookings/${bookingCode}/check-in`,
      { note }
    );
    return res.data.data;
  },

  async checkOut(bookingCode: string, note?: string): Promise<BookingRecord> {
    const res = await apiClient.post<ApiEnvelope<BookingRecord>>(
      `/admin/bookings/${bookingCode}/check-out`,
      { note }
    );
    return res.data.data;
  },

  async reassignRoom(
    bookingCode: string,
    payload: { oldRoomId: number; newRoomId: number; reason?: string }
  ) {
    const res = await apiClient.patch<ApiEnvelope<unknown>>(
      `/admin/bookings/${bookingCode}/reassign-room`,
      payload
    );
    return res.data.data;
  },

  async listCustomers(params: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedData<AdminCustomerItem>> {
    const res = await apiClient.get<ApiEnvelope<AdminCustomerItem[]>>(
      '/admin/customers',
      { params }
    );
    const items = res.data.data;
    return {
      items,
      meta: res.data.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        total: items.length,
        totalPages: 1
      }
    };
  },

  async getCustomerDetail(customerId: number): Promise<AdminCustomerDetail> {
    const res = await apiClient.get<ApiEnvelope<AdminCustomerDetail>>(
      `/admin/customers/${customerId}`
    );
    return res.data.data;
  },

  async listAccounts(params: {
    search?: string;
    role?: UserRole;
    page?: number;
    limit?: number;
  }): Promise<PaginatedData<AdminAccountItem>> {
    const res = await apiClient.get<ApiEnvelope<AdminAccountItem[]>>('/admin/accounts', {
      params
    });
    const items = res.data.data;
    return {
      items,
      meta: res.data.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        total: items.length,
        totalPages: 1
      }
    };
  },

  async updateAccountStatus(accountId: number, isActive: boolean): Promise<AdminAccountItem> {
    const res = await apiClient.patch<ApiEnvelope<AdminAccountItem>>(
      `/admin/accounts/${accountId}/status`,
      { isActive }
    );
    return res.data.data;
  },

  async listPayments(params: {
    search?: string;
    paymentStatus?: PaymentStatus;
    paymentMethod?: PaymentMethod;
    page?: number;
    limit?: number;
  }): Promise<PaginatedData<PaymentRecord>> {
    const res = await apiClient.get<ApiEnvelope<PaymentRecord[]>>('/admin/payments', {
      params
    });
    const items = res.data.data;
    return {
      items,
      meta: res.data.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        total: items.length,
        totalPages: 1
      }
    };
  },

  async recordPayAtHotel(payload: { bookingCode: string; amount: number; note?: string }) {
    const res = await apiClient.post<ApiEnvelope<unknown>>('/admin/payments/pay-at-hotel', payload);
    return res.data.data;
  },

  async refundPayment(paymentId: number, payload: { refundAmount: number; reason: string }) {
    const res = await apiClient.post<ApiEnvelope<PaymentRecord>>(
      `/admin/payments/${paymentId}/refund`,
      payload
    );
    return res.data.data;
  },

  async listStatusLogs(limit = 100): Promise<BookingStatusLogItem[]> {
    const res = await apiClient.get<ApiEnvelope<BookingStatusLogItem[]>>('/admin/status-logs', {
      params: { limit }
    });
    return res.data.data;
  }
};
