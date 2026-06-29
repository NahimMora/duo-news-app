import { Clock } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface TimestampProps {
  date: Date;
  format?: 'relative' | 'full';
  showIcon?: boolean;
  className?: string;
}

export function Timestamp({ date, format = 'relative', showIcon = false, className }: TimestampProps) {
  const displayTime =
    format === 'relative' ? formatRelativeTime(date) : date.toLocaleDateString('es-ES');

  return (
    <div className={cn('flex items-center gap-1 text-sm text-text-secondary', className)}>
      {showIcon && <Clock className="w-4 h-4" />}
      <time dateTime={date.toISOString()}>{displayTime}</time>
    </div>
  );
}
