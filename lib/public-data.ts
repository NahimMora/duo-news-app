import {
  AdPlacement as PrismaAdPlacement,
  MetricCategory as PrismaMetricCategory,
  NewsCategory as PrismaNewsCategory,
  Prisma,
} from '@/generated/prisma';
import { prisma } from '@/lib/db';
import {
  AdPlacement,
  AdSlot,
  MetricCategory,
  MetricItem,
  NEWS_CATEGORY_LABELS,
  NewsCategory,
} from '@/lib/types';

export const VALID_NEWS_CATEGORIES = new Set<string>(Object.keys(NEWS_CATEGORY_LABELS));

export function isNewsCategory(value: string): value is NewsCategory {
  return VALID_NEWS_CATEGORIES.has(value);
}

type PublicImage = {
  url: string;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
};

type PublicAuthor = {
  name: string;
};

export type PublicSeo = {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robots?: 'index_follow' | 'noindex_follow' | 'index_nofollow' | 'noindex_nofollow' | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogType?: string | null;
  ogSiteName?: string | null;
  ogLocale?: string | null;
  ogImage?: PublicImage | null;
  ogImageAlt?: string | null;
  ogImageWidth?: number | null;
  ogImageHeight?: number | null;
  ogImageType?: string | null;
  twitterCard?: string | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImage?: PublicImage | null;
  twitterSite?: string | null;
  twitterCreator?: string | null;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  keywords?: string | null;
};

export type PublicArticleListItem = {
  id: string;
  title: string;
  slug: string;
  tag?: string | null;
  description: string;
  category: NewsCategory;
  isBreaking?: boolean;
  isFeatured?: boolean;
  isHero?: boolean;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  coverImage?: PublicImage | null;
  author?: PublicAuthor | null;
};

export type PublicArticleDetail = PublicArticleListItem & {
  content: string;
  gallery: PublicImage[];
  seo?: PublicSeo | null;
};

const articleListSelect = {
  id: true,
  title: true,
  slug: true,
  tag: true,
  description: true,
  category: true,
  isBreaking: true,
  isFeatured: true,
  isHero: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  coverImage: { select: { url: true, alt: true, width: true, height: true } },
  author: { select: { name: true } },
} satisfies Prisma.ArticleSelect;

const articleDetailSelect = {
  ...articleListSelect,
  content: true,
  gallery: {
    orderBy: { order: 'asc' },
    select: { media: { select: { url: true, alt: true, width: true, height: true } } },
  },
  seo: {
    select: {
      metaTitle: true,
      metaDescription: true,
      canonicalUrl: true,
      robots: true,
      ogTitle: true,
      ogDescription: true,
      ogType: true,
      ogSiteName: true,
      ogLocale: true,
      ogImage: { select: { url: true, alt: true, width: true, height: true } },
      ogImageAlt: true,
      ogImageWidth: true,
      ogImageHeight: true,
      ogImageType: true,
      twitterCard: true,
      twitterTitle: true,
      twitterDescription: true,
      twitterImage: { select: { url: true, alt: true, width: true, height: true } },
      twitterSite: true,
      twitterCreator: true,
      publishedTime: true,
      modifiedTime: true,
      keywords: true,
    },
  },
} satisfies Prisma.ArticleSelect;

type ArticleListRow = Prisma.ArticleGetPayload<{ select: typeof articleListSelect }>;
type ArticleDetailRow = Prisma.ArticleGetPayload<{ select: typeof articleDetailSelect }>;

function baseArticleWhere(category?: NewsCategory): Prisma.ArticleWhereInput {
  return {
    isActive: true,
    ...(category ? { category: category as PrismaNewsCategory } : {}),
  };
}

function publicArticleWhere(category?: NewsCategory): Prisma.ArticleWhereInput {
  const now = new Date();

  return {
    ...baseArticleWhere(category),
    OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
  };
}

function toIso(value?: Date | null) {
  return value ? value.toISOString() : null;
}

function mapListArticle(article: ArticleListRow): PublicArticleListItem {
  return {
    ...article,
    category: article.category as NewsCategory,
  };
}

function mapDetailArticle(article: ArticleDetailRow): PublicArticleDetail {
  return {
    ...mapListArticle(article),
    content: article.content,
    gallery: article.gallery.map((item) => item.media),
    seo: article.seo
      ? {
          ...article.seo,
          publishedTime: toIso(article.seo.publishedTime),
          modifiedTime: toIso(article.seo.modifiedTime),
        }
      : null,
  };
}

export async function getPublishedArticles({
  category,
  limit = 20,
  offset = 0,
}: {
  category?: NewsCategory;
  limit?: number;
  offset?: number;
} = {}): Promise<PublicArticleListItem[]> {
  const articles = await prisma.article.findMany({
    where: publicArticleWhere(category),
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    take: Math.min(Math.max(limit, 1), 100),
    skip: Math.max(offset, 0),
    select: articleListSelect,
  });

  return articles.map(mapListArticle);
}

export async function getPublishedArticle(identifier: string): Promise<PublicArticleDetail | null> {
  const article = await prisma.article.findFirst({
    where: {
      AND: [publicArticleWhere(), { OR: [{ slug: identifier }, { id: identifier }] }],
    },
    select: articleDetailSelect,
  });

  return article ? mapDetailArticle(article) : null;
}

export async function getRelatedArticles(
  category: NewsCategory,
  excludeId: string,
  limit = 3
): Promise<PublicArticleListItem[]> {
  const articles = await prisma.article.findMany({
    where: {
      ...publicArticleWhere(category),
      id: { not: excludeId },
    },
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    take: Math.min(Math.max(limit, 1), 12),
    select: articleListSelect,
  });

  return articles.map(mapListArticle);
}

export async function getMostReadArticles(limit = 5): Promise<PublicArticleListItem[]> {
  const boundedLimit = Math.min(Math.max(limit, 1), 10);
  const grouped = await prisma.statsDaily.groupBy({
    by: ['articleId'],
    where: { articleId: { not: null } },
    _sum: { views: true },
    orderBy: { _sum: { views: 'desc' } },
    take: boundedLimit,
  });

  const ids = grouped.map((item) => item.articleId).filter(Boolean) as string[];

  if (ids.length) {
    const found = await prisma.article.findMany({
      where: {
        ...publicArticleWhere(),
        id: { in: ids },
      },
      select: articleListSelect,
    });
    const lookup = new Map(found.map((item) => [item.id, item]));
    const ordered = ids.map((id) => lookup.get(id)).filter(Boolean) as ArticleListRow[];
    if (ordered.length) {
      return ordered.map(mapListArticle);
    }
  }

  return getPublishedArticles({ limit: boundedLimit });
}

export async function getMetricsByCategory(category: MetricCategory): Promise<MetricItem[]> {
  const metrics = await prisma.metric.findMany({
    where: {
      isActive: true,
      category: category as PrismaMetricCategory,
    },
    orderBy: [{ order: 'asc' }, { updatedAt: 'desc' }],
  });

  return metrics.map((item) => ({
    id: item.id,
    label: item.label,
    value: item.value,
    change: item.change,
    unit: item.unit,
    category: item.category as MetricCategory,
    isActive: item.isActive,
    order: item.order,
    sourceUrl: item.sourceUrl,
    updatedAt: item.updatedAt.toISOString(),
  }));
}

export async function getActiveAds(placement: AdPlacement): Promise<AdSlot[]> {
  const ads = await prisma.adSlot.findMany({
    where: {
      isActive: true,
      placement: placement as PrismaAdPlacement,
    },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  });

  return ads.map((ad) => ({
    id: ad.id,
    name: ad.name,
    placement: ad.placement as AdPlacement,
    provider: ad.provider as AdSlot['provider'],
    imageUrl: ad.imageUrl,
    linkUrl: ad.linkUrl,
    html: ad.html,
    googleSlot: ad.googleSlot,
    googleFormat: ad.googleFormat,
    googleResponsive: ad.googleResponsive,
    isActive: ad.isActive,
    order: ad.order,
    createdAt: ad.createdAt.toISOString(),
  }));
}

export async function getNewsSitemapArticles(): Promise<PublicArticleListItem[]> {
  const now = new Date();
  const cutoff = new Date(now.getTime() - 48 * 60 * 60 * 1000);

  const articles = await prisma.article.findMany({
    where: {
      ...baseArticleWhere(),
      OR: [
        { publishedAt: { gte: cutoff, lte: now } },
        { publishedAt: null, createdAt: { gte: cutoff } },
      ],
    },
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    take: 1000,
    select: articleListSelect,
  });

  return articles.map(mapListArticle);
}

export async function getSitemapArticles(limit = 5000): Promise<PublicArticleListItem[]> {
  const articles = await prisma.article.findMany({
    where: publicArticleWhere(),
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    take: Math.min(Math.max(limit, 1), 5000),
    select: articleListSelect,
  });

  return articles.map(mapListArticle);
}
