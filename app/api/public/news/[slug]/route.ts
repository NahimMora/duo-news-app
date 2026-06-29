import { NextRequest, NextResponse } from 'next/server';
import { requirePublicApiKey } from '@/lib/api-auth';
import { NEWS_CATEGORY_LABELS } from '@/lib/types';
import { getPublishedArticle } from '@/lib/public-data';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const resolvedParams = await params;
  const rawSlug = Array.isArray(resolvedParams?.slug)
    ? resolvedParams.slug[0]
    : resolvedParams?.slug;
  if (!rawSlug) {
    return NextResponse.json({ error: 'Missing slug' }, { status: 400 });
  }

  const article = await getPublishedArticle(rawSlug);

  if (!article) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const payload = {
    ...article,
    categoryLabel: NEWS_CATEGORY_LABELS[article.category],
    gallery: article.gallery,
  };

  return NextResponse.json({ data: payload });
}
