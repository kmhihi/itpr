import { useCallback, useEffect, useState } from 'react';
import { extractApiErrorMessage } from '../services/apiClient';
import { fetchSystemHealth } from '../services/healthService';
import { HealthData } from '../types';

interface UseHealthCheckResult {
  health: HealthData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useHealthCheck(): UseHealthCheckResult {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchSystemHealth();
      setHealth(response.data);
    } catch (err) {
      setHealth(null);
      setError(extractApiErrorMessage(err, 'Không thể kết nối tới Backend API.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { health, loading, error, refresh };
}
