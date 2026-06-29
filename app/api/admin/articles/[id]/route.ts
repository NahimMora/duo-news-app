import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { articleUpdateSchema } from '@/lib/validators';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams?.id)
    ? resolvedParams.id[0]
    : resolvedParams?.id;
  if (!rawId) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  const article = await prisma.article.findUnique({
    where: { id: rawId },
  });

  if (!article) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const [coverImage, seo, gallery] = await Promise.all([
    article.coverImageId
      ? prisma.media.findUnique({ where: { id: article.coverImageId } })
      : Promise.resolve(null),
    prisma.sEO.findUnique({
      where: { articleId: article.id },
      include: { ogImage: true, twitterImage: true },
    }),
    prisma.articleMedia.findMany({
      where: { articleId: article.id },
      orderBy: { order: 'asc' },
      include: { media: true },
    }),
  ]);

  return NextResponse.json({
    data: {
      ...article,
      coverImage,
      seo,
      gallery,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await req.json();
  const normalized = {
    ...body,
    slug: typeof body.slug === 'string' && body.slug.trim().length > 0 ? body.slug.trim() : undefined,
    tag: typeof body.tag === 'string' && body.tag.trim().length > 0 ? body.tag.trim() : body.tag,
    source: typeof body.source === 'string' && body.source.trim().length > 0 ? body.source.trim() : body.source,
    sourceId: typeof body.sourceId === 'string' && body.sourceId.trim().length > 0 ? body.sourceId.trim() : body.sourceId,
    sourceUrl: typeof body.sourceUrl === 'string' && body.sourceUrl.trim().length > 0 ? body.sourceUrl.trim() : body.sourceUrl,
    authorId:
      typeof body.authorId === 'string' && body.authorId.trim().length > 0
        ? body.authorId.trim()
        : undefined,
  };
  const parsed = articleUpdateSchema.safeParse(normalized);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams?.id)
    ? resolvedParams.id[0]
    : resolvedParams?.id;
  if (!rawId) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  const featuredCount = await prisma.article.count({
    where: { isFeatured: true, id: { not: rawId } },
  });
  if (data.isFeatured && featuredCount >= 4) {
    return NextResponse.json(
      { error: 'MÃ¯Â¿Â½ximo de 4 destacadas' },
      { status: 400 }
    );
  }

  await prisma.$transaction(async (tx) => {
    if (data.isHero) {
      await tx.article.updateMany({ data: { isHero: false }, where: { isHero: true } });
    }

    await tx.article.update({
      where: { id: rawId },
      data: {
        title: data.title ?? undefined,
        slug: data.slug ?? undefined,
        tag: data.tag ?? undefined,
        source: data.source ?? undefined,
        sourceId: data.sourceId ?? undefined,
        sourceUrl: data.sourceUrl ?? undefined,
        description: data.description ?? undefined,
        content: data.content ?? undefined,
        category: data.category ?? undefined,
        isActive: data.isActive,
        isBreaking: data.isBreaking,
        isHero: data.isHero,
        isFeatured: data.isFeatured,
        authorId: data.authorId ?? undefined,
        coverImageId: data.coverImageId ?? undefined,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : undefined,
        seo: data.seo
          ? {
              upsert: {
                create: {
                  ...data.seo,
                  ogImageId: data.seo.ogImageId ?? undefined,
                  twitterImageId: data.seo.twitterImageId ?? undefined,
                  publishedTime: data.seo.publishedTime
                    ? new Date(data.seo.publishedTime)
                    : undefined,
                  modifiedTime: data.seo.modifiedTime
                    ? new Date(data.seo.modifiedTime)
                    : undefined,
                },
                update: {
                  ...data.seo,
                  ogImageId: data.seo.ogImageId ?? undefined,
                  twitterImageId: data.seo.twitterImageId ?? undefined,
                  publishedTime: data.seo.publishedTime
                    ? new Date(data.seo.publishedTime)
                    : undefined,
                  modifiedTime: data.seo.modifiedTime
                    ? new Date(data.seo.modifiedTime)
                    : undefined,
                },
              },
            }
          : undefined,
      },
    });

    if (data.gallery) {
      await tx.articleMedia.deleteMany({ where: { articleId: rawId } });
      await tx.articleMedia.createMany({
        data: data.gallery.slice(0, 5).map((mediaId, index) => ({
          articleId: rawId,
          mediaId,
          order: index,
        })),
      });
    }
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams?.id)
    ? resolvedParams.id[0]
    : resolvedParams?.id;
  if (!rawId) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  await prisma.article.delete({ where: { id: rawId } });
  return NextResponse.json({ ok: true });
}

