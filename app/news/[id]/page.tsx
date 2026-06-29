import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { Timestamp } from '@/components/shared/Timestamp';
import { AdSlot } from '@/components/shared/AdSlot';
import { TagBadge } from '@/components/shared/TagBadge';
import { ShareBar } from '@/components/shared/ShareBar';
import { RelatedInfinite } from '@/components/news/RelatedInfinite';
import { ArticleStream } from '@/components/news/ArticleStream';
import { NEWS_CATEGORY_LABELS, NewsArticle } from '@/lib/types';
import { getPlaceholderImage } from '@/lib/utils';
import {
  getActiveAds,
  getMostReadArticles,
  getPublishedArticle,
  getRelatedArticles,
  PublicArticleDetail,
  PublicArticleListItem,
  PublicSeo,
} from '@/lib/public-data';
import { safeJsonLd, SITE_LANGUAGE, SITE_LOCALE, SITE_NAME, getSiteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const revalidate = 30;

interface NewsDetailPageProps {
  params: Promise<{ id: string }>;
}

function toAbsoluteUrl(url: string, baseUrl: string) {
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}

function resolveRobots(value?: PublicSeo['robots']): Metadata['robots'] | undefined {
  switch (value) {
    case 'index_follow':
      return { index: true, follow: true };
    case 'noindex_follow':
      return { index: false, follow: true };
    case 'index_nofollow':
      return { index: true, follow: false };
    case 'noindex_nofollow':
      return { index: false, follow: false };
    default:
      return undefined;
  }
}

export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const baseUrl = getSiteUrl();
  const article = await getPublishedArticle(id);

  if (!article) {
    return {
      title: `Noticia no encontrada | ${SITE_NAME}`,
      robots: { index: false, follow: false },
    };
  }

  const seo = article.seo ?? undefined;
  const title = seo?.metaTitle ?? article.title;
  const description = seo?.metaDescription ?? article.description;
  const canonicalUrl = toAbsoluteUrl(
    seo?.canonicalUrl ?? `${baseUrl}/news/${article.slug ?? article.id}`,
    baseUrl
  );

  const ogImageUrl = seo?.ogImage?.url ?? article.coverImage?.url ?? undefined;
  const twitterImageUrl = seo?.twitterImage?.url ?? ogImageUrl;
  const ogAlt = seo?.ogImageAlt ?? seo?.ogImage?.alt ?? article.title;
  const ogWidth = seo?.ogImageWidth ?? seo?.ogImage?.width ?? 1200;
  const ogHeight = seo?.ogImageHeight ?? seo?.ogImage?.height ?? 630;

  return {
    title,
    description,
    keywords: seo?.keywords ?? undefined,
    robots: resolveRobots(seo?.robots ?? undefined),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: seo?.ogTitle ?? title,
      description: seo?.ogDescription ?? description,
      url: canonicalUrl,
      siteName: seo?.ogSiteName ?? SITE_NAME,
      locale: seo?.ogLocale ?? SITE_LOCALE,
      type: 'article',
      publishedTime: seo?.publishedTime ?? undefined,
      modifiedTime: seo?.modifiedTime ?? undefined,
      images: ogImageUrl
        ? [
            {
              url: toAbsoluteUrl(ogImageUrl, baseUrl),
              width: ogWidth,
              height: ogHeight,
              alt: ogAlt,
              type: seo?.ogImageType ?? undefined,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo?.twitterTitle ?? title,
      description: seo?.twitterDescription ?? description,
      images: twitterImageUrl ? [toAbsoluteUrl(twitterImageUrl, baseUrl)] : undefined,
      site: seo?.twitterSite ?? undefined,
      creator: seo?.twitterCreator ?? undefined,
    },
  };
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { id } = await params;
  const baseUrl = getSiteUrl();
  const article = await getPublishedArticle(id);

  if (!article) {
    notFound();
  }

  const [related, ads, mostReadData, inlineAds, headerAds] = await Promise.all([
    getRelatedArticles(article.category, article.id, 3),
    getActiveAds('sidebar'),
    getMostReadArticles(5),
    getActiveAds('inline'),
    getActiveAds('header'),
  ]);

  const sidebarPrimaryAd = ads[0] ?? null;
  const sidebarSecondaryAd = ads[1] ?? null;
  const sidebarTertiaryAd = ads[2] ?? null;
  const inlineAd = inlineAds[0] ?? null;
  const inlineAdSecondary = inlineAds[1] ?? null;
  const headerAd = headerAds[0] ?? null;

  const mostRead = mostReadData.map(mapArticleCard);

  const contentBlocks = article.content
    ? article.content.split('\n').filter(Boolean)
    : [article.description];
  const articlePublicUrl = toAbsoluteUrl(`/news/${article.slug ?? article.id}`, baseUrl);
  const canonicalUrl = toAbsoluteUrl(article.seo?.canonicalUrl ?? articlePublicUrl, baseUrl);
  const structuredData = [
    createNewsArticleJsonLd(article, baseUrl, canonicalUrl),
    createBreadcrumbJsonLd(article, baseUrl, articlePublicUrl),
  ];

  return (
    <div className="container mx-auto px-4 py-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
      />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Link href="/news" className="text-text-secondary hover:text-text-primary">
          Todas las noticias
        </Link>
        <span className="text-text-tertiary">/</span>
        <Link
          href={`/news/category/${article.category}`}
          className="text-text-secondary hover:text-text-primary"
        >
          {NEWS_CATEGORY_LABELS[article.category as keyof typeof NEWS_CATEGORY_LABELS]}
        </Link>
      </div>

      {headerAd && <AdSlot ad={headerAd} className="w-full" compact />}

      <article className="space-y-8">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {article.tag && <TagBadge tag={article.tag} size="md" />}
            <CategoryBadge category={article.category} />
            {article.isBreaking && (
              <span className="text-xs bg-[#4a2578]/25 text-[#5b2d90] px-2 py-0.5 rounded">
                Última hora
              </span>
            )}
            {article.isFeatured && (
              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">
                Destacada
              </span>
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-text-primary">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-text-secondary">
            <Timestamp date={new Date(article.publishedAt ?? article.createdAt)} showIcon />
            <span className="text-text-tertiary">|</span>
            <span className="text-text-secondary">
              {article.author?.name ?? 'Equipo editorial'}
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[72px_minmax(0,1fr)_320px] gap-8">
          <aside className="hidden lg:flex justify-center sticky top-36 h-fit self-start">
            <ShareBar
              title={article.title}
              url={articlePublicUrl}
              variant="sticky"
              className=""
            />
          </aside>

          <div className="space-y-6 text-text-secondary text-lg leading-relaxed">
            <div className="relative w-full h-[320px] md:h-[420px] lg:h-[460px] overflow-hidden rounded-xl border border-gray-800">
              <Image
                src={
                  article.coverImage?.url ??
                  getPlaceholderImage(1200, 675, NEWS_CATEGORY_LABELS[article.category])
                }
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 800px"
                priority
              />
            </div>

            {contentBlocks.map((block, index) => (
              <div key={`${article.id}-p-${index}`} className="space-y-6">
                <p>{block}</p>
                {index === 1 && inlineAd ? <AdSlot ad={inlineAd} /> : null}
              </div>
            ))}

            {inlineAdSecondary ? <AdSlot ad={inlineAdSecondary} /> : null}
          </div>

          <aside className="space-y-6">
            <AdSlot ad={sidebarPrimaryAd} />
            <AdSlot ad={sidebarSecondaryAd} />

            {mostRead.length > 0 && (
              <div className="bg-background-secondary border border-gray-800 rounded-xl p-5 space-y-4">
                <h2 className="text-lg font-heading font-semibold text-text-primary">
                  Más leídas
                </h2>
                <ul className="space-y-3">
                  {mostRead.map((item) => (
                    <li key={item.id} className="flex items-center gap-3">
                      <div className="relative h-12 w-16 overflow-hidden rounded-md border border-gray-800">
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                      <Link
                        href={`/news/${item.slug ?? item.id}`}
                        className="text-sm text-text-secondary hover:text-text-primary text-truncate-2"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <AdSlot ad={sidebarTertiaryAd} />

            <div className="bg-background-secondary border border-gray-800 rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">Datos clave</h2>
              <ul className="space-y-2 text-text-secondary text-sm">
                <li>Categoría: {NEWS_CATEGORY_LABELS[article.category]}</li>
                <li>Autor: {article.author?.name ?? 'Equipo editorial'}</li>
                <li>
                  Publicado:{' '}
                  {new Date(article.publishedAt ?? article.createdAt).toLocaleDateString('es-ES')}
                </li>
                <li>Estado: {article.isBreaking ? 'Última hora' : 'Estándar'}</li>
              </ul>
            </div>
          </aside>
        </div>
      </article>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">
            Te podría interesar
          </h2>
          <Link href={`/news/category/${article.category}`} className="text-sm text-accent-red">
            Ver todo en {NEWS_CATEGORY_LABELS[article.category]}
          </Link>
        </div>
        <RelatedInfinite
          initialItems={related.map(mapArticleCard)}
          category={article.category}
          excludeId={article.id}
          maxItems={3}
        />
      </section>

      <ArticleStream
        category={article.category}
        excludeId={article.id}
      />

      <div className="flex justify-center">
        <Link
          href={`/news/category/${article.category}`}
          className="inline-flex items-center gap-2 rounded-full border border-accent-red/40 px-5 py-2 text-sm font-semibold text-accent-red hover:bg-accent-red/10 transition-colors"
        >
          Ver más noticias
        </Link>
      </div>

      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <ShareBar
          title={article.title}
          url={articlePublicUrl}
          variant="floating"
        />
      </div>
    </div>
  );
}

function mapArticleCard(item: PublicArticleListItem): NewsArticle {
  return {
    id: item.id,
    slug: item.slug,
    tag: item.tag ?? undefined,
    title: item.title,
    description: item.description,
    imageUrl:
      item.coverImage?.url ?? getPlaceholderImage(800, 450, NEWS_CATEGORY_LABELS[item.category]),
    category: item.category,
    timestamp: new Date(item.publishedAt ?? item.createdAt),
    author: item.author?.name,
    isBreaking: item.isBreaking,
    isFeatured: item.isFeatured,
  };
}

function createNewsArticleJsonLd(
  article: PublicArticleDetail,
  baseUrl: string,
  canonicalUrl: string
) {
  const image = article.seo?.ogImage ?? article.coverImage;
  const imageUrl =
    image?.url ?? getPlaceholderImage(1200, 675, NEWS_CATEGORY_LABELS[article.category]);
  const imageWidth = article.seo?.ogImageWidth ?? image?.width ?? 1200;
  const imageHeight = article.seo?.ogImageHeight ?? image?.height ?? 675;
  const publishedDate = new Date(
    article.seo?.publishedTime ?? article.publishedAt ?? article.createdAt
  ).toISOString();
  const modifiedDate = new Date(article.seo?.modifiedTime ?? article.updatedAt).toISOString();
  const keywords = article.seo?.keywords
    ?.split(',')
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    headline: article.title,
    description: article.description,
    image: [
      {
        '@type': 'ImageObject',
        url: toAbsoluteUrl(imageUrl, baseUrl),
        width: imageWidth,
        height: imageHeight,
      },
    ],
    datePublished: publishedDate,
    dateModified: modifiedDate,
    author: {
      '@type': 'Person',
      name: article.author?.name ?? 'Equipo editorial',
    },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: toAbsoluteUrl('/icon/icon.png', baseUrl),
      },
    },
    articleSection: NEWS_CATEGORY_LABELS[article.category],
    keywords: keywords?.length ? keywords : undefined,
    isAccessibleForFree: true,
    inLanguage: SITE_LANGUAGE,
  };
}

function createBreadcrumbJsonLd(
  article: PublicArticleDetail,
  baseUrl: string,
  articlePublicUrl: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Noticias',
        item: toAbsoluteUrl('/news', baseUrl),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: NEWS_CATEGORY_LABELS[article.category],
        item: toAbsoluteUrl(`/news/category/${article.category}`, baseUrl),
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: article.title,
        item: articlePublicUrl,
      },
    ],
  };
}
