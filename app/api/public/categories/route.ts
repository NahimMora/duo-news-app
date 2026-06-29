import { NextRequest, NextResponse } from 'next/server';
import { requirePublicApiKey } from '@/lib/api-auth';
import { NEWS_CATEGORY_LABELS } from '@/lib/types';

export async function GET(req: NextRequest) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const data = Object.entries(NEWS_CATEGORY_LABELS).map(([key, label]) => ({
    key,
    label,
    slug: key,
  }));

  return NextResponse.json({ data });
}
