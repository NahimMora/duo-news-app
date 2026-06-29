import { NEWS_CATEGORY_LABELS, NewsCategory } from '@/lib/types';

export const SITE_NAME = 'Duo Noticias';
export const SITE_LANGUAGE = 'es';
export const SITE_LOCALE = 'es_ES';
export const SITE_DESCRIPTION =
  'Noticias confiables, analisis y contexto sobre politica, economia, tecnologia, deportes, cultura y actualidad.';

export const NEWS_CATEGORIES = Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[];

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const fallback = 'http://localhost:3000';

  try {
    return new URL(configuredUrl || fallback).origin;
  } catch {
    return fallback;
  }
}

export function absoluteUrl(pathOrUrl: string) {
  try {
    return new URL(pathOrUrl, getSiteUrl()).toString();
  } catch {
    return pathOrUrl;
  }
}

export function articleUrl(slugOrId: string) {
  return absoluteUrl(`/news/${slugOrId}`);
}

export function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
