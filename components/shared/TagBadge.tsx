import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface TagBadgeProps {
  tag: string;
  size?: 'sm' | 'md';
  tone?: 'light' | 'dark';
}

const sizeClasses = {
  sm: 'text-[10px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
};

export function TagBadge({ tag, size = 'sm', tone = 'dark' }: TagBadgeProps) {
  return (
    <Badge
      className={cn(
        'uppercase font-semibold tracking-wide border border-transparent',
        tone === 'light'
          ? 'bg-white/15 text-white'
          : 'bg-text-primary/10 text-text-primary',
        sizeClasses[size]
      )}
    >
      {tag}
    </Badge>
  );
}
