import { HeroSection } from "@/components/home/HeroSection";
import { SidebarNews } from "@/components/home/SidebarNews";
import { TrendingNews } from "@/components/home/TrendingNews";
import { CategoryListSection } from "@/components/home/CategoryListSection";
import { NewsCard } from "@/components/home/NewsCard";
import { MetricsSection } from "@/components/home/MetricsSection";
import { NewsletterSignup } from "@/components/shared/NewsletterSignup";
import { AdSlot } from "@/components/shared/AdSlot";
import { getPlaceholderImage } from "@/lib/utils";
import { NewsArticle, NEWS_CATEGORY_LABELS, NewsCategory } from "@/lib/types";
import {
  getActiveAds,
  getMetricsByCategory,
  getMostReadArticles,
  getPublishedArticles,
  PublicArticleListItem,
} from "@/lib/public-data";

export const dynamic = "force-dynamic";
export const revalidate = 30;

export default async function Home() {
  let news: PublicArticleListItem[] = [];
  let mostRead: PublicArticleListItem[] = [];
  let interestMetrics: Awaited<ReturnType<typeof getMetricsByCategory>> = [];
  let headerAds: Awaited<ReturnType<typeof getActiveAds>> = [];
  let sidebarAds: Awaited<ReturnType<typeof getActiveAds>> = [];
  let inlineAds: Awaited<ReturnType<typeof getActiveAds>> = [];

  try {
    [news, mostRead, interestMetrics, headerAds, sidebarAds, inlineAds] =
      await Promise.all([
        getPublishedArticles({ limit: 60 }),
        getMostReadArticles(3),
        getMetricsByCategory("interest"),
        getActiveAds("header"),
        getActiveAds("sidebar"),
        getActiveAds("inline"),
      ]);
  } catch {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-text-tertiary text-lg">
          Sitio en configuración, volvé en unos minutos.
        </p>
      </div>
    );
  }

  if (!news.length) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="rounded-xl border border-dashed border-gray-800 p-10 text-center text-text-tertiary">
          No hay noticias publicadas todavía.
        </div>
      </div>
    );
  }

  const heroCandidate = news.find((item) => item.isHero) ?? news[0];
  const remaining = news.filter((item) => item.id !== heroCandidate.id);
  const sidebarItems = remaining.slice(0, 3);
  const pool = remaining.slice(3);
  const latestItems = pool.slice(0, 6);
  const trendingItems = mostRead;
  const categoryOrder = Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[];

  const heroArticle = mapArticle(heroCandidate);
  const sidebarArticles = sidebarItems.map(mapArticle);
  const latestArticles = latestItems.map(mapArticle);
  const trendingArticles = trendingItems.map(mapArticle);
  const rightFillCategory: NewsCategory = "business";
  const rightFillItems = pool
    .filter((item) => item.category === rightFillCategory)
    .slice(0, 3);
  const rightFillArticles = rightFillItems.map(mapArticle);
  const featuredCount = Math.max(6, rightFillItems.length || 0);
  const featuredItems = latestArticles.slice(0, featuredCount);
  const categorySource = remaining;
  const categoryBlocks = categoryOrder
    .map((category) => ({
      category,
      items: categorySource
        .filter((item) => item.category === category)
        .slice(0, 9)
        .map(mapArticle),
    }))
    .filter((section) => section.items.length > 0);

  const headerAd = headerAds[0] ?? null;
  const leftRailAds = sidebarAds.slice(0, 3);
  const rightRailAd = sidebarAds[3] ?? null;
  const inlineAd = inlineAds[0] ?? null;

  return (
    <div className="w-full py-8">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[minmax(140px,1fr)_minmax(0,1200px)_minmax(140px,1fr)] gap-6 px-2">
        <aside className="hidden lg:flex flex-col gap-6 sticky top-46 h-fit">
          {leftRailAds.map((ad) => (
            <AdSlot key={ad.id} ad={ad} className="min-h-[220px]" />
          ))}
        </aside>

        <div className="space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            <div className="lg:col-span-2 h-full">
              <HeroSection article={heroArticle} />
            </div>
            <div className="h-full">
              <SidebarNews articles={sidebarArticles} className="h-full" />
            </div>
          </div>

          {headerAd && <AdSlot ad={headerAd} className="w-full" compact />}

          {trendingArticles.length > 0 && (
            <TrendingNews
              title="Noticias en tendencia"
              articles={trendingArticles}
            />
          )}

          <section className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] items-stretch">
            <CategoryListSection
              title="Noticias destacadas"
              href="/news"
              items={featuredItems}
              stretch
            />
            <div className="space-y-4 h-full flex flex-col">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-heading font-semibold text-text-primary">
                  {NEWS_CATEGORY_LABELS[rightFillCategory]}
                </h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 flex-1 content-start">
                {rightFillArticles.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    variant="compact"
                  />
                ))}
              </div>
            </div>
          </section>

          {latestArticles.length > 0 && (
            <TrendingNews
              title="Últimas noticias"
              href="/news"
              articles={latestArticles}
            />
          )}

          {categoryBlocks.map((section) => (
            <TrendingNews
              key={section.category}
              title={NEWS_CATEGORY_LABELS[section.category]}
              href={`/news/category/${section.category}`}
              articles={section.items}
            />
          ))}

          {inlineAd && <AdSlot ad={inlineAd} className="max-w-4xl mx-auto" />}

          <section className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <MetricsSection
                title="Datos de interés"
                subtitle="Información útil para tus decisiones"
                items={interestMetrics}
              />
            </div>
            <div className="space-y-6">
              <NewsletterSignup />
            </div>
          </section>
        </div>

        <aside className="hidden lg:flex flex-col gap-6 sticky top-46 h-fit">
          <AdSlot ad={rightRailAd} className="min-h-[220px]" />
        </aside>
      </div>
    </div>
  );
}

function mapArticle(item: PublicArticleListItem): NewsArticle {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    tag: item.tag ?? undefined,
    description: item.description,
    imageUrl:
      item.coverImage?.url ?? getPlaceholderImage(1200, 675, item.category),
    category: item.category as NewsArticle["category"],
    timestamp: new Date(item.publishedAt ?? item.createdAt),
    author: item.author?.name,
    isBreaking: item.isBreaking,
    isFeatured: item.isFeatured,
  };
}
