import Image from 'next/image';
import Link from 'next/link';
import { NewsArticle } from '@/lib/types';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { Timestamp } from '@/components/shared/Timestamp';
import { TagBadge } from '@/components/shared/TagBadge';

interface SidebarNewsProps {
  articles: NewsArticle[];
  maxItems?: number;
  className?: string;
}

export function SidebarNews({ articles, maxItems = 4, className }: SidebarNewsProps) {
  const displayArticles = articles.slice(0, maxItems);

  return (
    <div className={className ? `flex flex-col h-full gap-4 ${className}` : 'flex flex-col h-full gap-4'}>
      {displayArticles.map((article) => (
        <Link
          key={article.id}
          href={`/news/${article.slug ?? article.id}`}
          className="flex-1 focus-visible:outline-none focus-visible:ring-0"
        >
          <div className="flex h-full gap-4 p-4 bg-background-secondary/80 rounded-lg border border-transparent shadow-md shadow-black/15 transition-all duration-300 hover:bg-background-tertiary hover:shadow-lg hover:shadow-black/25 cursor-pointer">
            <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded">
              <Image
                src={article.imageUrl}
                alt={article.title}
                fill
                className="object-cover"
                sizes="80px"
              />
            </div>
            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {article.tag && <TagBadge tag={article.tag} />}
                <CategoryBadge category={article.category} />
              </div>
              <h3 className="text-sm font-semibold text-text-primary text-truncate-2 leading-snug">
                {article.title}
              </h3>
              <p className="text-xs text-text-secondary text-truncate-2">
                {article.description}
              </p>
              <Timestamp date={article.timestamp} className="text-xs" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
