'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { TagBadge } from '@/components/shared/TagBadge';
import { Timestamp } from '@/components/shared/Timestamp';
import { AdSlot } from '@/components/shared/AdSlot';
import { getBaseUrl, getPublicApiKey } from '@/lib/api';
import { NEWS_CATEGORY_LABELS, NewsCategory, AdSlot as AdSlotType } from '@/lib/types';
import { getPlaceholderImage } from '@/lib/utils';

interface ArticleStreamProps {
  category: NewsCategory;
  excludeId: string;
}

interface ApiArticleListItem {
  id: string;
  slug: string;
  title: string;
  tag?: string | null;
  description: string;
  category: string;
  publishedAt?: string;
  createdAt: string;
  coverImage?: { url: string; alt?: string | null };
}

interface ApiArticleDetail extends ApiArticleListItem {
  content: string;
  author?: { name: string };
}

export function ArticleStream({ category, excludeId }: ArticleStreamProps) {
  const [articles, setArticles] = useState<ApiArticleDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [ads, setAds] = useState<AdSlotType[]>([]);
  const offsetRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const seenIdsRef = useRef(new Set([excludeId]));

  useEffect(() => {
    const fetchAds = async () => {
      try {
        const res = await fetch(`${getBaseUrl()}/api/public/ads?placement=inline`, {
          headers: { 'x-api-key': getPublicApiKey() },
        });
        if (!res.ok) return;
        const data = await res.json();
        setAds(data.data ?? []);
      } catch {
        setAds([]);
      }
    };
    fetchAds();
  }, []);

  useEffect(() => {
    setArticles([]);
    setHasMore(true);
    offsetRef.current = 0;
    seenIdsRef.current = new Set([excludeId]);
  }, [category, excludeId]);

  const fetchMore = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${getBaseUrl()}/api/public/news?category=${category}&limit=3&offset=${offsetRef.current}`,
        { headers: { 'x-api-key': getPublicApiKey() } }
      );
      if (!res.ok) {
        setHasMore(false);
        return;
      }
      const payload = await res.json();
      const items = (payload.data ?? []) as ApiArticleListItem[];
      offsetRef.current += items.length;

      const filtered = items.filter((item) => !seenIdsRef.current.has(item.id));
      if (!filtered.length) {
        setHasMore(false);
        return;
      }

      const details = await Promise.all(
        filtered.map(async (item) => {
          const detailRes = await fetch(`${getBaseUrl()}/api/public/news/${item.slug}`, {
            headers: { 'x-api-key': getPublicApiKey() },
          });
          if (!detailRes.ok) return null;
          const detailPayload = await detailRes.json();
          return detailPayload.data as ApiArticleDetail;
        })
      );

      const nextArticles = details.filter(Boolean) as ApiArticleDetail[];
      nextArticles.forEach((item) => seenIdsRef.current.add(item.id));
      setArticles((prev) => [...prev, ...nextArticles]);
      if (!nextArticles.length) {
        setHasMore(false);
      }
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || loading || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || loading || !hasMore) return;
        fetchMore();
      },
      { rootMargin: '200px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchMore, hasMore, loading]);

  if (!articles.length && !hasMore) return null;

  return (
    <section className="space-y-10">
      {articles.map((article, index) => {
        const contentBlocks = article.content
          ? article.content.split('\n').filter(Boolean)
          : [article.description];
        const ad = ads[index % ads.length];

        return (
          <article
            key={article.id}
            className="space-y-6 border-t border-gray-800 pt-10"
          >
            <div className="flex flex-wrap items-center gap-3">
              {article.tag && <TagBadge tag={article.tag} size="md" />}
              <CategoryBadge category={article.category as NewsCategory} />
              <Timestamp date={new Date(article.publishedAt ?? article.createdAt)} showIcon />
            </div>
            <h2 className="text-3xl font-heading font-bold text-text-primary">
              {article.title}
            </h2>
            <p className="text-text-secondary text-lg">{article.description}</p>

            <div className="relative w-full h-[300px] md:h-[380px] overflow-hidden rounded-xl border border-gray-800">
              <Image
                src={
                  article.coverImage?.url ??
                  getPlaceholderImage(1200, 675, NEWS_CATEGORY_LABELS[article.category as NewsCategory])
                }
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 800px"
              />
            </div>

            <div className="space-y-6 text-text-secondary text-lg leading-relaxed">
              {contentBlocks.map((block, idx) => (
                <p key={`${article.id}-${idx}`}>{block}</p>
              ))}
            </div>

            {ad ? <AdSlot ad={ad} /> : null}
          </article>
        );
      })}

      {hasMore && (
        <div ref={sentinelRef} className="h-10 text-sm text-text-tertiary">
          {loading ? 'Cargando siguiente noticia...' : 'Seguí leyendo'}
        </div>
      )}
    </section>
  );
}
