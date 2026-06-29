import { NextRequest, NextResponse } from 'next/server';
import { requirePublicApiKey } from '@/lib/api-auth';
import { NEWS_CATEGORY_LABELS } from '@/lib/types';
import { getPublishedArticles, isNewsCategory } from '@/lib/public-data';

export async function GET(req: NextRequest) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const resolvedCategory = category && isNewsCategory(category) ? category : null;
  const limit = Number(searchParams.get('limit') ?? 20);
  const offset = Number(searchParams.get('offset') ?? 0);

  const articles = await getPublishedArticles({
    category: resolvedCategory ?? undefined,
    limit: Math.min(limit, 50),
    offset,
  });

  const data = articles.map((article) => ({
    ...article,
    categoryLabel: NEWS_CATEGORY_LABELS[article.category],
  }));

  return NextResponse.json({ data, nextOffset: offset + articles.length });
}
