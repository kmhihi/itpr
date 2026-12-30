import { ApiEnvelope, HealthData } from '../types';
import { apiClient } from './apiClient';

export async function fetchSystemHealth(): Promise<ApiEnvelope<HealthData>> {
  const response = await apiClient.get<ApiEnvelope<HealthData>>('/health');
  return response.data;
}
