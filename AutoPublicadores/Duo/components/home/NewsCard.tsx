import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { NewsArticle } from '@/lib/types';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { Timestamp } from '@/components/shared/Timestamp';
import { cn } from '@/lib/utils';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'default' | 'compact';
}

export function NewsCard({ article, variant = 'default' }: NewsCardProps) {
  return (
    <Link href={`/news/${article.id}`}>
      <Card className={cn('card-hover overflow-hidden bg-background-secondary border-gray-800', variant === 'compact' && 'h-full')}>
        <div className="relative aspect-video w-full overflow-hidden">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CategoryBadge category={article.category} />
            <Timestamp date={article.timestamp} />
          </div>
          <h3 className="text-card-title text-text-primary text-truncate-2 font-heading">
            {article.title}
          </h3>
          <p className="text-body text-text-secondary text-truncate-3">
            {article.description}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
