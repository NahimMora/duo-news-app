import { NextRequest, NextResponse } from 'next/server';
import { requirePublicApiKey } from '@/lib/api-auth';
import { getMostReadArticles } from '@/lib/public-data';

export async function GET(req: NextRequest) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get('limit') ?? 5), 10);
  const articles = await getMostReadArticles(limit);

  return NextResponse.json({ data: articles });
}
