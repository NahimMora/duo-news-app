import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { articleCreateSchema } from '@/lib/validators';
import { slugify } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const articles = await prisma.article.findMany({
    orderBy: [{ createdAt: 'desc' }],
    select: {
      id: true,
      title: true,
      slug: true,
      tag: true,
      source: true,
      sourceId: true,
      sourceUrl: true,
      description: true,
      category: true,
      isActive: true,
      isBreaking: true,
      isHero: true,
      isFeatured: true,
      createdAt: true,
      publishedAt: true,
      author: { select: { name: true } },
    },
  });

  return NextResponse.json({ data: articles });
}

export async function POST(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await req.json();
  const normalized = {
    ...body,
    slug: typeof body.slug === 'string' && body.slug.trim().length > 0 ? body.slug.trim() : undefined,
    tag: typeof body.tag === 'string' && body.tag.trim().length > 0 ? body.tag.trim() : undefined,
    source: typeof body.source === 'string' && body.source.trim().length > 0 ? body.source.trim() : undefined,
    sourceId: typeof body.sourceId === 'string' && body.sourceId.trim().length > 0 ? body.sourceId.trim() : undefined,
    sourceUrl: typeof body.sourceUrl === 'string' && body.sourceUrl.trim().length > 0 ? body.sourceUrl.trim() : undefined,
    authorId:
      typeof body.authorId === 'string' && body.authorId.trim().length > 0
        ? body.authorId.trim()
        : undefined,
  };
  const parsed = articleCreateSchema.safeParse(normalized);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  const featuredCount = await prisma.article.count({ where: { isFeatured: true } });
  const shouldDropFeatured = Boolean(data.isHero) && Boolean(data.isFeatured) && featuredCount >= 4;
  if (data.isFeatured && featuredCount >= 4 && !shouldDropFeatured) {
    return NextResponse.json(
      { error: 'Máximo de 4 destacadas' },
      { status: 400 }
    );
  }

  await prisma.$transaction(async (tx) => {
    if (data.isHero) {
      await tx.article.updateMany({ data: { isHero: false }, where: { isHero: true } });
    }

    const baseSlug = data.slug ?? slugify(data.title);
    let uniqueSlug = baseSlug;
    let suffix = 1;
    while (await tx.article.findUnique({ where: { slug: uniqueSlug } })) {
      suffix += 1;
      uniqueSlug = `${baseSlug}-${suffix}`;
    }

    let resolvedAuthorId = data.authorId;
    if (!resolvedAuthorId) {
      const admin = await tx.user.findFirst({ where: { role: 'admin' } });
      resolvedAuthorId = admin?.id;
    }
    if (!resolvedAuthorId) {
      const anyUser = await tx.user.findFirst();
      resolvedAuthorId = anyUser?.id;
    }
    if (!resolvedAuthorId) {
      throw new Error('No hay usuarios disponibles para asignar autor.');
    }

    let coverImageId = data.coverImageId ?? undefined;
    if (!coverImageId && data.coverImageUrl) {
      const coverImage = await tx.media.create({
        data: {
          url: data.coverImageUrl,
          alt: data.coverImageAlt ?? data.title,
          width: data.coverImageWidth ?? undefined,
          height: data.coverImageHeight ?? undefined,
        },
      });
      coverImageId = coverImage.id;
    }

    const article = await tx.article.create({
      data: {
        title: data.title,
        slug: uniqueSlug,
        tag: data.tag ?? undefined,
        source: data.source ?? undefined,
        sourceId: data.sourceId ?? undefined,
        sourceUrl: data.sourceUrl ?? undefined,
        description: data.description,
        content: data.content,
        category: data.category,
        isActive: data.isActive ?? true,
        isBreaking: data.isBreaking ?? false,
        isHero: data.isHero ?? false,
        isFeatured: shouldDropFeatured ? false : (data.isFeatured ?? false),
        authorId: resolvedAuthorId,
        coverImageId,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : undefined,
        seo: data.seo
          ? {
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
            }
          : undefined,
      },
    });

    if (data.gallery?.length) {
      await tx.articleMedia.createMany({
        data: data.gallery.slice(0, 5).map((mediaId, index) => ({
          articleId: article.id,
          mediaId,
          order: index,
        })),
      });
    }
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}

