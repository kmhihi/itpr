import { Activity, Database, RefreshCw, RotateCcw } from 'lucide-react';
import { useHealthCheck } from '../../hooks/useHealthCheck';
import { isStaticDemoMode, resetStaticDemoDatabase } from '../../services/staticDemoAdapter';
import { Button } from './Button';

export function SystemStatusBanner() {
  const { health, loading, error, refresh } = useHealthCheck();

  const handleResetDemo = () => {
    if (!window.confirm('Khôi phục toàn bộ dữ liệu mẫu Demo ban đầu?')) return;
    resetStaticDemoDatabase();
    window.location.reload();
  };

  return (
    <div className="rounded-xl border border-brown/15 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-beige text-brown">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-brown">
              Trạng thái Kết nối Hệ thống (GET /api/health)
            </h3>
            {loading && <p className="text-xs text-brown-muted">Đang kiểm tra kết nối...</p>}
            {!loading && error && (
              <p className="text-xs font-medium text-red-700">Lỗi kết nối: {error}</p>
            )}
            {!loading && health && (
              <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-brown-muted">
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  ● Backend: {health.backend.status}
                  {health.backend.orm ? ` (${health.backend.orm}` : ' ('}
                  {health.backend.orm ? ` • ${health.backend.environment})` : `${health.backend.environment})`}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    health.database.status === 'CONNECTED' ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  <Database className="h-3.5 w-3.5" />
                  {isStaticDemoMode
                    ? `Lưu trữ trình duyệt (Zero-SQL): ${health.database.status} (${health.database.latencyMs} ms)`
                    : `MySQL 8: ${health.database.status} (${health.database.latencyMs} ms)`}
                </span>
                <span>Tổng phản hồi: {health.responseTimeMs} ms</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isStaticDemoMode && (
            <Button variant="outline" size="sm" onClick={handleResetDemo}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Kiểm tra lại
          </Button>
        </div>
      </div>
    </div>
  );
}
