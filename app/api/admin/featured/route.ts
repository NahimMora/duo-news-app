import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { featuredSchema } from '@/lib/validators';

export async function POST(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = featuredSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { heroId, featuredIds } = parsed.data;

  await prisma.$transaction([
    prisma.article.updateMany({ data: { isHero: false }, where: { isHero: true } }),
    prisma.article.updateMany({ data: { isFeatured: false }, where: { isFeatured: true } }),
    prisma.article.updateMany({ data: { isHero: true }, where: { id: heroId } }),
    prisma.article.updateMany({ data: { isFeatured: true }, where: { id: { in: featuredIds } } }),
  ]);

  return NextResponse.json({ ok: true });
}
