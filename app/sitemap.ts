import type { MetadataRoute } from 'next';
import { getSitemapArticles } from '@/lib/public-data';
import { getSiteUrl, NEWS_CATEGORIES } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: 'always',
      priority: 1,
    },
    {
      url: `${siteUrl}/news`,
      lastModified: now,
      changeFrequency: 'always',
      priority: 0.9,
    },
    ...NEWS_CATEGORIES.map((category) => ({
      url: `${siteUrl}/news/category/${category}`,
      lastModified: now,
      changeFrequency: 'hourly' as const,
      priority: 0.8,
    })),
  ];

  try {
    const articles = await getSitemapArticles();
    const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
      url: `${siteUrl}/news/${article.slug ?? article.id}`,
      lastModified: article.updatedAt ?? article.publishedAt ?? article.createdAt,
      changeFrequency: 'daily',
      priority: article.isHero || article.isFeatured ? 0.85 : 0.7,
      images: article.coverImage?.url ? [article.coverImage.url] : undefined,
    }));

    return [...staticRoutes, ...articleRoutes];
  } catch {
    return staticRoutes;
  }
}
