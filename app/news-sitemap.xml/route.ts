import { getNewsSitemapArticles } from '@/lib/public-data';
import { articleUrl, escapeXml, SITE_LANGUAGE, SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const revalidate = 300;

export async function GET() {
  let entries = '';

  try {
    const articles = await getNewsSitemapArticles();
    entries = articles
      .map((article) => {
        const publishedAt = article.publishedAt ?? article.createdAt;

        return [
          '<url>',
          `<loc>${escapeXml(articleUrl(article.slug ?? article.id))}</loc>`,
          '<news:news>',
          '<news:publication>',
          `<news:name>${escapeXml(SITE_NAME)}</news:name>`,
          `<news:language>${escapeXml(SITE_LANGUAGE)}</news:language>`,
          '</news:publication>',
          `<news:publication_date>${publishedAt.toISOString()}</news:publication_date>`,
          `<news:title>${escapeXml(article.title)}</news:title>`,
          '</news:news>',
          `<lastmod>${article.updatedAt.toISOString()}</lastmod>`,
          '</url>',
        ].join('');
      })
      .join('');
  } catch {
    entries = '';
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">',
    entries,
    '</urlset>',
  ].join('');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
