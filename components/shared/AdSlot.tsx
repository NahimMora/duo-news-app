'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AdSlot as AdSlotType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface AdSlotProps {
  ad?: AdSlotType | null;
  label?: string;
  className?: string;
  compact?: boolean;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

function GoogleAd({
  slot,
  format,
  responsive,
  className,
}: {
  slot: string;
  format?: string | null;
  responsive?: boolean | null;
  className?: string;
}) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (!client || !slot) return;
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push({});
  }, [client, slot]);

  if (!slot) {
    return (
      <div className="text-xs text-text-tertiary">
        Falta configurar el slot del anuncio.
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-xs text-text-tertiary">
        Configura NEXT_PUBLIC_ADSENSE_CLIENT para mostrar anuncios.
      </div>
    );
  }

  return (
    <ins
      className={cn('adsbygoogle block w-full', className)}
      style={{ display: 'block' }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format={format ?? 'auto'}
      data-full-width-responsive={responsive ?? true}
    />
  );
}

export function AdSlot({
  ad,
  label = 'Publicidad',
  className,
  compact = false,
}: AdSlotProps) {
  if (!ad) return null;

  const content =
    ad.provider === 'google' || ad.googleSlot ? (
      <GoogleAd
        slot={ad.googleSlot ?? ''}
        format={ad.googleFormat}
        responsive={ad.googleResponsive}
        className={compact ? 'min-h-[90px]' : 'min-h-[180px]'}
      />
    ) : ad.html ? (
    <div
      className="text-sm text-text-secondary [&_a]:text-accent-red [&_a:hover]:text-accent-redDark"
      dangerouslySetInnerHTML={{ __html: ad.html }}
    />
  ) : ad.imageUrl ? (
    <img
      src={ad.imageUrl}
      alt={ad.name}
      className="w-full h-full object-cover rounded-lg"
      loading="lazy"
    />
  ) : null;

  if (!content) return null;

  return (
    <div
      className={cn(
        'rounded-lg border border-gray-800 bg-background-secondary/80',
        compact ? 'min-h-[90px] p-1.5' : 'min-h-[180px] p-3',
        className
      )}
    >
      <div className={cn('flex items-center justify-between', compact ? 'mb-1' : 'mb-3')}>
        <span className="text-xs uppercase tracking-wider text-text-tertiary">{label}</span>
        <span className="text-xs text-text-tertiary">{ad.name}</span>
      </div>
      {ad.linkUrl && ad.imageUrl ? (
        <Link href={ad.linkUrl} target="_blank" rel="noreferrer">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}
