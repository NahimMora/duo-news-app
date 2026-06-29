import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { breakingSchema } from '@/lib/validators';

export async function POST(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = breakingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await prisma.breakingNewsConfig.upsert({
    where: { id: 'singleton' },
    create: { id: 'singleton', articleIds: parsed.data.articleIds },
    update: { articleIds: parsed.data.articleIds },
  });

  await prisma.article.updateMany({
    data: { isBreaking: false },
    where: { isBreaking: true },
  });

  await prisma.article.updateMany({
    data: { isBreaking: true },
    where: { id: { in: parsed.data.articleIds } },
  });

  return NextResponse.json({ ok: true });
}
