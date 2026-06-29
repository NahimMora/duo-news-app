import Link from 'next/link';
import { NEWS_CATEGORY_LABELS, NewsArticle, NewsCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CategoryListSectionProps {
  title: string;
  items: NewsArticle[];
  href?: string;
  showCategory?: boolean;
  stretch?: boolean;
}

export function CategoryListSection({
  title,
  items,
  href,
  showCategory = false,
  stretch = false,
}: CategoryListSectionProps) {
  if (!items.length) return null;

  return (
    <section className={cn('space-y-4', stretch && 'h-full flex flex-col')}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-heading font-semibold text-text-primary">{title}</h3>
        {href ? (
          <Link
            href={href}
            className="text-sm font-semibold text-accent-red hover:text-accent-redDark transition-colors"
          >
            Ver más
          </Link>
        ) : null}
      </div>
      <div
        className={cn(
          'divide-y divide-white/10 border-y border-white/5',
          stretch && 'flex-1 flex flex-col'
        )}
      >
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/news/${item.slug ?? item.id}`}
            className={cn(
              'block py-3 sm:py-4 group',
              stretch && 'flex-1 flex flex-col justify-center'
            )}
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wide text-text-tertiary">
                {item.tag ? <span>{item.tag}</span> : null}
                {showCategory ? (
                  <span>
                    {(NEWS_CATEGORY_LABELS[item.category as NewsCategory] ??
                      item.category) as string}
                  </span>
                ) : null}
              </div>
              <h4 className="text-base sm:text-lg font-semibold text-text-primary group-hover:text-accent-red transition-colors">
                {item.title}
              </h4>
              {item.description ? (
                <p className="text-sm text-text-secondary text-truncate-2">
                  {item.description}
                </p>
              ) : null}
              {item.author ? (
                <p className="text-xs text-text-tertiary">Por {item.author}</p>
              ) : null}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
