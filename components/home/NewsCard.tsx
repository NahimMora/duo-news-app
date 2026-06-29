import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { NewsArticle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { TagBadge } from '@/components/shared/TagBadge';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'default' | 'compact';
}

export function NewsCard({ article, variant = 'default' }: NewsCardProps) {
  return (
    <Link
      href={`/news/${article.slug ?? article.id}`}
      className="block h-full focus-visible:outline-none focus-visible:ring-0"
    >
      <Card
        className={cn(
          'card-hover h-full overflow-hidden bg-background-secondary/80 border border-transparent shadow-md shadow-black/20 hover:shadow-xl hover:shadow-black/30 flex flex-col',
          variant === 'compact' && 'h-full'
        )}
      >
        <div className="relative aspect-video w-full overflow-hidden">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
        <CardContent className="p-4 flex flex-col gap-3 flex-1">
          <div className="flex items-center gap-2">
            {article.tag && <TagBadge tag={article.tag} />}
          </div>
          <h3 className="text-card-title text-text-primary text-truncate-2 font-heading">
            {article.title}
          </h3>
          {article.description ? (
            <p className="text-sm text-text-secondary text-truncate-2">
              {article.description}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}
