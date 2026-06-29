import { Badge } from '@/components/ui/badge';
import { NewsCategory, NEWS_CATEGORY_LABELS } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CategoryBadgeProps {
  category: NewsCategory;
  size?: 'sm' | 'md' | 'lg';
}

const categoryColors: Record<NewsCategory, string> = {
  politics: 'bg-blue-600 hover:bg-blue-700 text-white',
  sports: 'bg-green-600 hover:bg-green-700 text-white',
  technology: 'bg-purple-600 hover:bg-purple-700 text-white',
  entertainment: 'bg-pink-600 hover:bg-pink-700 text-white',
  world: 'bg-orange-600 hover:bg-orange-700 text-white',
  business: 'bg-yellow-600 hover:bg-yellow-700 text-white',
  health: 'bg-accent-red hover:bg-accent-redDark text-white',
};

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
  lg: 'text-base px-4 py-1.5',
};

export function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  return (
    <Badge
      className={cn(
        'uppercase font-semibold border-0',
        categoryColors[category],
        sizeClasses[size]
      )}
    >
      {NEWS_CATEGORY_LABELS[category]}
    </Badge>
  );
}
