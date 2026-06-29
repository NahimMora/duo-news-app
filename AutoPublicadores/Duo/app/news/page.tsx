import Link from 'next/link';
import type { Metadata } from 'next';
import { NewsCard } from '@/components/home/NewsCard';
import { NewsCategory, NEWS_CATEGORY_LABELS } from '@/lib/types';
import { getPlaceholderImage } from '@/lib/utils';
import { getPublishedArticles, PublicArticleListItem } from '@/lib/public-data';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const revalidate = 30;

export const metadata: Metadata = {
  title: 'Todas las noticias',
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: '/news',
  },
  openGraph: {
    title: `Todas las noticias | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    url: '/news',
    type: 'website',
  },
};

export default async function NewsPage() {
  const categories: NewsCategory[] = [
    'politics',
    'sports',
    'technology',
    'entertainment',
    'world',
    'business',
    'health',
  ];
  let articles: PublicArticleListItem[] = [];
  try {
    articles = await getPublishedArticles({ limit: 30 });
  } catch {
    /* DB not ready yet */
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-heading font-bold text-text-primary mb-4">
          Todas las noticias
        </h1>
        <p className="text-text-secondary text-lg">
          Explora los últimos artículos y las noticias de última hora
        </p>
      </div>

      {/* Category Filter */}
      <div className="mb-8">
        <h2 className="text-xl font-heading font-semibold text-text-primary mb-4">
          Filtrar por categoría
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/news"
            className="px-4 py-2 rounded-full bg-accent-red text-white font-semibold text-sm hover:bg-accent-redDark transition-colors"
          >
            Todas
          </Link>
          {categories.map((category) => (
            <Link
              key={category}
              href={`/news/category/${category}`}
              className="px-4 py-2 rounded-full bg-background-secondary text-text-primary font-semibold text-sm hover:bg-background-tertiary transition-colors border border-gray-800"
            >
              {NEWS_CATEGORY_LABELS[category]}
            </Link>
          ))}
        </div>
      </div>

      {/* News Grid */}
      <NewsGrid articles={articles} />

      {/* Paginación */}
      <div className="mt-12 flex justify-center gap-2">
        <button className="px-4 py-2 rounded bg-accent-red text-white font-semibold">1</button>
        <button className="px-4 py-2 rounded bg-background-secondary text-text-primary hover:bg-background-tertiary transition-colors">
          2
        </button>
        <button className="px-4 py-2 rounded bg-background-secondary text-text-primary hover:bg-background-tertiary transition-colors">
          3
        </button>
        <button className="px-4 py-2 rounded bg-background-secondary text-text-primary hover:bg-background-tertiary transition-colors">
          Siguiente
        </button>
      </div>
    </div>
  );
}

function NewsGrid({ articles: data }: { articles: PublicArticleListItem[] }) {
  const articles = data.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    tag: item.tag ?? undefined,
    description: item.description,
    imageUrl: item.coverImage?.url ?? getPlaceholderImage(800, 450, item.category),
    category: item.category,
    timestamp: new Date(item.publishedAt ?? item.createdAt),
    author: item.author?.name,
    isBreaking: item.isBreaking,
    isFeatured: item.isFeatured,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {articles.map((article) => (
        <NewsCard key={article.id} article={article} />
      ))}
    </div>
  );
}
