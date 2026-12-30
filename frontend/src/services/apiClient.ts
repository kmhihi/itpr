import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { isStaticDemoMode, staticAxiosAdapter } from './staticDemoAdapter';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

let accessTokenMemory: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  accessTokenMemory = token;
}

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: true,
  adapter: isStaticDemoMode ? staticAxiosAdapter : undefined,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  if (accessTokenMemory) {
    config.headers.Authorization = `Bearer ${accessTokenMemory}`;
  }
  return config;
});

async function refreshAccessTokenOnce(): Promise<string | null> {
  if (isStaticDemoMode) {
    return null;
  }
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ data?: { accessToken?: string } }>(
        `${baseURL}/auth/refresh`,
        {},
        { withCredentials: true, timeout: 10000 }
      )
      .then((res) => {
        const nextToken = res.data?.data?.accessToken ?? null;
        setAccessToken(nextToken);
        return nextToken;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/register') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;
      const newToken = await refreshAccessTokenOnce();
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Đã xảy ra lỗi kết nối.'
): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as
      | { message?: string; details?: { body?: Record<string, string[]> } }
      | undefined;
    if (data?.message) return data.message;
    if (error.message) return error.message;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
