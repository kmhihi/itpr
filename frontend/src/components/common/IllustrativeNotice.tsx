import { Info } from 'lucide-react';
import { LUXURY_THEME } from '../../assets/theme';

export function IllustrativeNotice({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-lg border border-champagne/40 bg-champagne-soft/80 px-4 py-3 text-sm text-charcoal ${className}`}
    >
      <Info className="h-4 w-4 shrink-0 text-champagne-dark" />
      <span>{LUXURY_THEME.illustrativeNoticeText}</span>
    </div>
  );
}
