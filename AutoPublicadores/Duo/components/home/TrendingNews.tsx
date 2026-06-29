import Link from 'next/link';
import { NewsArticle } from '@/lib/types';
import { NewsCard } from './NewsCard';
import { ArrowRight } from 'lucide-react';

interface TrendingNewsProps {
  articles: NewsArticle[];
  title?: string;
  href?: string;
  ctaLabel?: string;
}

export function TrendingNews({
  articles,
  title = 'Noticias en tendencia',
  href = '/news',
  ctaLabel = 'Ver más',
}: TrendingNewsProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-heading font-bold text-text-primary">{title}</h2>
        <Link
          href={href}
          className="flex items-center gap-2 text-accent-red hover:text-accent-redDark transition-colors font-semibold"
        >
          {ctaLabel}
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}
