import {
  ApiEnvelope,
  HotelPoliciesPayload,
  PublicRoomDetail,
  PublicRoomItem,
  RoomPublicCalendarResponse,
  RoomTypeInfo
} from '../types';
import { apiClient } from './apiClient';

export interface SearchRoomsParams {
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  roomTypeId?: number;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string;
  includeUnavailable?: boolean;
}

export const roomService = {
  async getPolicies(): Promise<HotelPoliciesPayload> {
    const res = await apiClient.get<ApiEnvelope<HotelPoliciesPayload>>('/policies');
    return res.data.data;
  },

  async listRoomTypes(): Promise<{
    illustrativeImagesNotice: string;
    roomTypes: RoomTypeInfo[];
  }> {
    const res = await apiClient.get<
      ApiEnvelope<{ illustrativeImagesNotice: string; roomTypes: RoomTypeInfo[] }>
    >('/room-types');
    return res.data.data;
  },

  async searchRooms(params: SearchRoomsParams = {}): Promise<{
    illustrativeImagesNotice: string;
    rooms: PublicRoomItem[];
  }> {
    const res = await apiClient.get<
      ApiEnvelope<{ illustrativeImagesNotice: string; rooms: PublicRoomItem[] }>
    >('/rooms', { params });
    return res.data.data;
  },

  async getRoomDetail(roomId: number): Promise<PublicRoomDetail> {
    const res = await apiClient.get<ApiEnvelope<PublicRoomDetail>>(`/rooms/${roomId}`);
    return res.data.data;
  },

  async getRoomPublicCalendar(
    roomId: number,
    from: string,
    to: string
  ): Promise<RoomPublicCalendarResponse> {
    const res = await apiClient.get<ApiEnvelope<RoomPublicCalendarResponse>>(
      `/calendar/rooms/${roomId}`,
      { params: { from, to } }
    );
    return res.data.data;
  }
};
