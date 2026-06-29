'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { NewsCard } from '@/components/home/NewsCard';
import { NewsArticle } from '@/lib/types';
import { getBaseUrl, getPublicApiKey } from '@/lib/api';
import { getPlaceholderImage } from '@/lib/utils';

interface ApiArticle {
  id: string;
  title: string;
  description: string;
  slug: string;
  tag?: string | null;
  category: string;
  publishedAt?: string;
  createdAt: string;
  coverImage?: { url: string; alt?: string | null };
  author?: { name: string };
}

interface RelatedInfiniteProps {
  initialItems: NewsArticle[];
  category: string;
  excludeId: string;
  maxItems?: number;
}

export function RelatedInfinite({
  initialItems,
  category,
  excludeId,
  maxItems = 3,
}: RelatedInfiniteProps) {
  const [items, setItems] = useState<NewsArticle[]>(initialItems.slice(0, maxItems));
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const offsetRef = useRef(initialItems.length);
  const seenIdsRef = useRef(new Set(initialItems.map((item) => item.id)));
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setItems(initialItems.slice(0, maxItems));
    setHasMore(false);
    offsetRef.current = initialItems.length;
    seenIdsRef.current = new Set(initialItems.map((item) => item.id));
  }, [initialItems, maxItems]);

  const fetchMore = useCallback(async () => {
    if (maxItems <= items.length) {
      setHasMore(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${getBaseUrl()}/api/public/news?category=${category}&limit=6&offset=${offsetRef.current}`,
        {
          headers: { 'x-api-key': getPublicApiKey() },
        }
      );
      if (!res.ok) {
        setHasMore(false);
        return;
      }
      const payload = await res.json();
      const data = (payload.data ?? []) as ApiArticle[];
      if (!data.length) {
        setHasMore(false);
        return;
      }

      const mapped = data
        .filter((item) => item.id !== excludeId)
        .filter((item) => !seenIdsRef.current.has(item.id))
        .map((item) => ({
          id: item.id,
          slug: item.slug,
          tag: item.tag ?? undefined,
          title: item.title,
          description: item.description,
          imageUrl: item.coverImage?.url ?? getPlaceholderImage(800, 450, item.category),
          category: item.category as NewsArticle['category'],
          timestamp: new Date(item.publishedAt ?? item.createdAt),
          author: item.author?.name,
        }));

      mapped.forEach((item) => seenIdsRef.current.add(item.id));
      offsetRef.current += data.length;
      setItems((prev) => {
        const next = [...prev, ...mapped];
        return next.slice(0, maxItems);
      });
      if (mapped.length === 0 && data.length < 6) {
        setHasMore(false);
      }
    } finally {
      setLoading(false);
    }
  }, [category, excludeId, items.length, maxItems]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    if (!hasMore || loading || maxItems <= items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || loading || !hasMore) return;
        fetchMore();
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchMore, hasMore, items.length, loading, maxItems]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <NewsCard key={item.id} article={item} />
        ))}
      </div>
      {hasMore && (
        <div
          ref={sentinelRef}
          className="h-10 flex items-center justify-center text-sm text-text-tertiary"
        >
          {loading ? 'Cargando más...' : 'Deslizá para más noticias'}
        </div>
      )}
    </div>
  );
}
