import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { Button } from './Button';

export function LoadingState({ message = 'Đang tải dữ liệu...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-brown/10 bg-white/80 p-10 text-center">
      <Loader2 className="mb-3 h-8 w-8 animate-spin text-gold-dark" />
      <p className="text-sm font-medium text-brown-muted">{message}</p>
    </div>
  );
}

export function EmptyState({
  title = 'Chưa có dữ liệu',
  description = 'Hiện chưa có thông tin nào để hiển thị.',
  actionLabel,
  onAction
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-brown/20 bg-beige/40 p-10 text-center">
      <Inbox className="mb-3 h-9 w-9 text-brown-muted" />
      <h3 className="text-base font-semibold text-brown">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-brown-muted">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message,
  onRetry
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/90 p-8 text-center"
    >
      <AlertTriangle className="mb-3 h-8 w-8 text-red-700" />
      <h3 className="text-base font-semibold text-red-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-red-800">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </div>
  );
}
