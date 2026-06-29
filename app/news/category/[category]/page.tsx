import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { NewsCard } from '@/components/home/NewsCard';
import { NewsCategory, NEWS_CATEGORY_LABELS } from '@/lib/types';
import { getPlaceholderImage } from '@/lib/utils';
import { getPublishedArticles, isNewsCategory } from '@/lib/public-data';
import { SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const revalidate = 30;

const categories: NewsCategory[] = [
  'politics',
  'sports',
  'technology',
  'entertainment',
  'world',
  'business',
  'health',
];

interface NewsCategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: NewsCategoryPageProps): Promise<Metadata> {
  const { category: rawCategory } = await params;
  if (!isNewsCategory(rawCategory)) {
    return {
      title: 'Categoria no encontrada',
      robots: { index: false, follow: false },
    };
  }

  const label = NEWS_CATEGORY_LABELS[rawCategory];
  const description = `Noticias de ${label}: ultimas novedades, contexto y analisis actualizado.`;

  return {
    title: `Noticias de ${label}`,
    description,
    alternates: {
      canonical: `/news/category/${rawCategory}`,
    },
    openGraph: {
      title: `Noticias de ${label} | ${SITE_NAME}`,
      description,
      url: `/news/category/${rawCategory}`,
      type: 'website',
    },
  };
}

export default async function NewsCategoryPage({ params }: NewsCategoryPageProps) {
  const { category: rawCategory } = await params;
  const category = rawCategory as NewsCategory;

  if (!categories.includes(category)) {
    notFound();
  }

  const data = await getPublishedArticles({ category, limit: 50 });

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2">
        <Link href="/news" className="text-sm text-text-secondary hover:text-text-primary">
          Volver a todas las noticias
        </Link>
        <h1 className="text-4xl font-heading font-bold text-text-primary">
          Noticias de {NEWS_CATEGORY_LABELS[category]}
        </h1>
        <p className="text-text-secondary">
          Mostrando {data.length} artículos en {NEWS_CATEGORY_LABELS[category]}.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/news/category/${cat}`}
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
              cat === category
                ? 'bg-accent-red text-white border-accent-red'
                : 'bg-background-secondary text-text-primary border-gray-800 hover:bg-background-tertiary'
            }`}
          >
            {NEWS_CATEGORY_LABELS[cat]}
          </Link>
        ))}
      </div>

      {data.length === 0 ? (
        <div className="bg-background-secondary border border-gray-800 rounded-xl p-6 text-text-secondary">
          No hay artículos en esta categoría por ahora.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((item) => (
            <NewsCard
              key={item.id}
              article={{
                id: item.id,
                slug: item.slug,
                title: item.title,
                tag: item.tag ?? undefined,
                description: item.description,
                imageUrl:
                  item.coverImage?.url ?? getPlaceholderImage(800, 450, item.category),
                category: item.category,
                timestamp: new Date(item.publishedAt ?? item.createdAt),
                author: item.author?.name,
                isBreaking: item.isBreaking,
                isFeatured: item.isFeatured,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
