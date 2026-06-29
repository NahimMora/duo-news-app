'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface AutoNextArticleProps {
  nextSlug?: string | null;
}

export function AutoNextArticle({ nextSlug }: AutoNextArticleProps) {
  const router = useRouter();
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (!nextSlug) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setCountdown(6);
        }
      },
      { rootMargin: '0px 0px 120px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [nextSlug]);

  useEffect(() => {
    if (countdown === null || !nextSlug) return;
    if (countdown <= 0) {
      router.push(`/news/${nextSlug}`);
      return;
    }
    const timer = setTimeout(() => setCountdown((prev) => (prev ? prev - 1 : null)), 1000);
    return () => clearTimeout(timer);
  }, [countdown, nextSlug, router]);

  if (!nextSlug) return null;

  return (
    <div className="mt-8">
      <div ref={sentinelRef} className="h-2" />
      <div className="rounded-xl border border-gray-800 bg-background-secondary/80 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <p className="text-sm text-text-secondary">
            {countdown !== null
              ? `Siguiente noticia en ${countdown}s`
              : '¿Seguimos con la próxima noticia?'}
          </p>
          <Link href={`/news/${nextSlug}`} className="text-sm font-semibold text-accent-red">
            Abrir siguiente noticia
          </Link>
        </div>
        {countdown !== null && (
          <button
            type="button"
            onClick={() => setCountdown(null)}
            className="text-xs uppercase tracking-wider text-text-tertiary hover:text-text-primary"
          >
            Cancelar salto
          </button>
        )}
      </div>
    </div>
  );
}
