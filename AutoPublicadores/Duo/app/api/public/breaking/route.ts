import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requirePublicApiKey } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const config = await prisma.breakingNewsConfig.findUnique({
    where: { id: 'singleton' },
    select: { articleIds: true },
  });
  const now = new Date();
  const publicVisibility = {
    isActive: true,
    OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
  };

  const articleIds = config?.articleIds as string[] | null | undefined;
  const articles = articleIds?.length
    ? await prisma.article.findMany({
        where: { id: { in: articleIds }, ...publicVisibility },
        select: { id: true, title: true, slug: true },
      })
    : await prisma.article.findMany({
        where: { isBreaking: true, ...publicVisibility },
        orderBy: { publishedAt: 'desc' },
        take: 5,
        select: { id: true, title: true, slug: true },
      });

  return NextResponse.json({ data: articles });
}
