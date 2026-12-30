import {
  ApiEnvelope,
  BookingQuote,
  BookingRecord,
  BookingStatus,
  CustomerCalendarEvent,
  PaginatedData,
  PaymentMethod,
  PaymentRecord,
  VnpayReturnView
} from '../types';
import { apiClient } from './apiClient';

export const bookingService = {
  async getQuote(payload: {
    roomIds: number[];
    checkIn: string;
    checkOut: string;
    adultsCount: number;
    childrenCount: number;
  }): Promise<BookingQuote> {
    const res = await apiClient.post<ApiEnvelope<BookingQuote>>('/bookings/quote', payload);
    return res.data.data;
  },

  async createBooking(payload: {
    roomIds: number[];
    checkIn: string;
    checkOut: string;
    adultsCount: number;
    childrenCount: number;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    paymentMethod: PaymentMethod;
    policyAccepted: boolean;
    specialRequests?: string;
  }): Promise<BookingRecord> {
    const res = await apiClient.post<ApiEnvelope<BookingRecord>>('/bookings', payload);
    return res.data.data;
  },

  async listMyBookings(params: {
    status?: BookingStatus;
    page?: number;
    limit?: number;
  }): Promise<PaginatedData<BookingRecord>> {
    const res = await apiClient.get<ApiEnvelope<BookingRecord[]>>('/bookings/my', {
      params
    });
    const items = res.data.data;
    return {
      items,
      meta: res.data.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        total: items.length,
        totalPages: 1
      }
    };
  },

  async getBookingDetail(bookingCode: string): Promise<BookingRecord> {
    const res = await apiClient.get<ApiEnvelope<BookingRecord>>(`/bookings/${bookingCode}`);
    return res.data.data;
  },

  async cancelMyBooking(bookingCode: string, reason?: string): Promise<BookingRecord> {
    const res = await apiClient.post<ApiEnvelope<BookingRecord>>(
      `/bookings/${bookingCode}/cancel`,
      { reason }
    );
    return res.data.data;
  },

  async submitReview(
    bookingCode: string,
    payload: { rating: number; comment: string }
  ): Promise<{ id: number; rating: number; comment: string }> {
    const res = await apiClient.post<ApiEnvelope<{ id: number; rating: number; comment: string }>>(
      `/bookings/${bookingCode}/review`,
      payload
    );
    return res.data.data;
  },

  async getMyBookingsCalendar(params?: {
    from?: string;
    to?: string;
  }): Promise<CustomerCalendarEvent[]> {
    const res = await apiClient.get<ApiEnvelope<CustomerCalendarEvent[]>>(
      '/calendar/my-bookings',
      { params }
    );
    return res.data.data;
  },

  async createVnpayUrl(bookingCode: string): Promise<{
    paymentUrl: string;
    transactionRef: string;
    expiresAt: string | null;
    mode: 'VNPAY' | 'SANDBOX_SIMULATOR';
  }> {
    const res = await apiClient.post<
      ApiEnvelope<{
        paymentUrl: string;
        transactionRef: string;
        expiresAt: string | null;
        mode: 'VNPAY' | 'SANDBOX_SIMULATOR';
      }>
    >('/payments/vnpay/create-url', { bookingCode });
    return res.data.data;
  },

  async simulateSandboxVnpay(
    bookingCode: string,
    outcome: 'SUCCESS' | 'FAILED'
  ): Promise<{ returnQuery: string; ipnResult: { RspCode: string; Message: string } }> {
    const res = await apiClient.post<
      ApiEnvelope<{ returnQuery: string; ipnResult: { RspCode: string; Message: string } }>
    >('/payments/vnpay/sandbox-simulate', { bookingCode, outcome });
    return res.data.data;
  },

  async verifyVnpayReturn(searchParams: string): Promise<VnpayReturnView> {
    const querySuffix = searchParams.startsWith('?') ? searchParams : `?${searchParams}`;
    const res = await apiClient.get<ApiEnvelope<VnpayReturnView>>(
      `/payments/vnpay/return${querySuffix}`
    );
    return res.data.data;
  },

  async getBookingPayments(bookingCode: string): Promise<PaymentRecord[]> {
    const res = await apiClient.get<ApiEnvelope<PaymentRecord[]>>(
      `/payments/booking/${bookingCode}`
    );
    return res.data.data;
  }
};
