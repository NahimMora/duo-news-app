import Image from 'next/image';
import Link from 'next/link';
import { NewsArticle } from '@/lib/types';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { Timestamp } from '@/components/shared/Timestamp';

interface SidebarNewsProps {
  articles: NewsArticle[];
  maxItems?: number;
}

export function SidebarNews({ articles, maxItems = 4 }: SidebarNewsProps) {
  const displayArticles = articles.slice(0, maxItems);

  return (
    <div className="space-y-4">
      {displayArticles.map((article) => (
        <Link key={article.id} href={`/news/${article.id}`}>
          <div className="flex gap-4 p-4 bg-background-secondary rounded-lg border border-gray-800 transition-all duration-300 hover:bg-background-tertiary hover:scale-[1.02] cursor-pointer">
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
              <CategoryBadge category={article.category} />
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
