import { ApiEnvelope, AuthUser } from '../types';
import { apiClient } from './apiClient';

interface AuthResult {
  user: AuthUser;
  accessToken: string;
}

export const authService = {
  async login(payload: { email: string; password: string }): Promise<AuthResult> {
    const res = await apiClient.post<ApiEnvelope<AuthResult>>('/auth/login', payload);
    return res.data.data;
  },

  async register(payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<AuthResult> {
    const res = await apiClient.post<ApiEnvelope<AuthResult>>('/auth/register', payload);
    return res.data.data;
  },

  async refresh(): Promise<AuthResult> {
    const res = await apiClient.post<ApiEnvelope<AuthResult>>('/auth/refresh');
    return res.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<AuthUser> {
    const res = await apiClient.get<ApiEnvelope<AuthUser>>('/users/me');
    return res.data.data;
  },

  async updateMe(payload: { fullName: string; phone?: string | null }): Promise<AuthUser> {
    const res = await apiClient.put<ApiEnvelope<AuthUser>>('/users/me', payload);
    return res.data.data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    await apiClient.put('/users/me/password', payload);
  }
};
