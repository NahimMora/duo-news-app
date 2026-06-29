import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { articleCreateSchema } from '@/lib/validators';
import { slugify } from '@/lib/utils';
import { z } from 'zod';

type ArticleSeoInput = NonNullable<z.infer<typeof articleCreateSchema>['seo']>;

function normalizeSeoDates(seo: ArticleSeoInput) {
  return {
    ...seo,
    ogImageId: seo.ogImageId ?? undefined,
    twitterImageId: seo.twitterImageId ?? undefined,
    publishedTime: typeof seo.publishedTime === 'string'
      ? new Date(seo.publishedTime)
      : undefined,
    modifiedTime: typeof seo.modifiedTime === 'string'
      ? new Date(seo.modifiedTime)
      : undefined,
  };
}

export async function POST(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const payload = await req.json();
  const items = Array.isArray(payload) ? payload : payload?.items;

  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    return NextResponse.json(
      { error: 'items debe ser un array de entre 1 y 100 noticias' },
      { status: 400 }
    );
  }

  const normalizedItems = items.map((item) => ({
    ...item,
    slug: typeof item.slug === 'string' && item.slug.trim().length > 0 ? item.slug.trim() : undefined,
    tag: typeof item.tag === 'string' && item.tag.trim().length > 0 ? item.tag.trim() : undefined,
    source:
      typeof item.source === 'string' && item.source.trim().length > 0
        ? item.source.trim()
        : undefined,
    sourceId:
      typeof item.sourceId === 'string' && item.sourceId.trim().length > 0
        ? item.sourceId.trim()
        : undefined,
    sourceUrl:
      typeof item.sourceUrl === 'string' && item.sourceUrl.trim().length > 0
        ? item.sourceUrl.trim()
        : undefined,
    authorId:
      typeof item.authorId === 'string' && item.authorId.trim().length > 0
        ? item.authorId.trim()
        : undefined,
  }));

  const parsed = articleCreateSchema.array().safeParse(normalizedItems);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const invalidSourceIdentityIndex = data.findIndex(
    (item) => Boolean(item.source) !== Boolean(item.sourceId)
  );
  if (invalidSourceIdentityIndex >= 0) {
    return NextResponse.json(
      { error: `items[${invalidSourceIdentityIndex}] debe incluir source y sourceId juntos` },
      { status: 400 }
    );
  }

  const results: { id: string; slug: string; title: string; action: 'created' | 'updated' }[] = [];

  await prisma.$transaction(async (tx) => {
    const existingFeatured = await tx.article.count({ where: { isFeatured: true } });
    let remainingFeaturedSlots = Math.max(0, 4 - existingFeatured);
    let heroAssigned = false;

    let fallbackAuthorId = data.find((item) => item.authorId)?.authorId;
    if (!fallbackAuthorId) {
      const admin = await tx.user.findFirst({ where: { role: 'admin' } });
      fallbackAuthorId = admin?.id;
    }
    if (!fallbackAuthorId) {
      const anyUser = await tx.user.findFirst();
      fallbackAuthorId = anyUser?.id;
    }
    if (!fallbackAuthorId) {
      throw new Error('No hay usuarios disponibles para asignar autor.');
    }

    for (const item of data) {
      const existing = item.source && item.sourceId
        ? await tx.article.findUnique({
            where: {
              source_sourceId: {
                source: item.source,
                sourceId: item.sourceId,
              },
            },
          })
        : null;

      let uniqueSlug = existing?.slug;
      if (!uniqueSlug) {
        const baseSlug = item.slug ?? slugify(item.title);
        uniqueSlug = baseSlug;
        let suffix = 1;
        while (await tx.article.findUnique({ where: { slug: uniqueSlug } })) {
          suffix += 1;
          uniqueSlug = `${baseSlug}-${suffix}`;
        }
      }

      const isHero = Boolean(item.isHero) && !heroAssigned;
      if (isHero) {
        await tx.article.updateMany({ data: { isHero: false }, where: { isHero: true } });
        heroAssigned = true;
      }

      const isFeatured = Boolean(item.isFeatured) && remainingFeaturedSlots > 0;
      if (isFeatured) {
        remainingFeaturedSlots -= 1;
      }

      let coverImageId = item.coverImageId ?? existing?.coverImageId ?? undefined;
      if (!item.coverImageId && item.coverImageUrl) {
        if (existing?.coverImageId) {
          await tx.media.update({
            where: { id: existing.coverImageId },
            data: {
              url: item.coverImageUrl,
              alt: item.coverImageAlt ?? item.title,
              width: item.coverImageWidth ?? undefined,
              height: item.coverImageHeight ?? undefined,
            },
          });
        } else {
          const coverImage = await tx.media.create({
            data: {
              url: item.coverImageUrl,
              alt: item.coverImageAlt ?? item.title,
              width: item.coverImageWidth ?? undefined,
              height: item.coverImageHeight ?? undefined,
            },
          });
          coverImageId = coverImage.id;
        }
      }

      const articleData = {
        title: item.title,
        slug: uniqueSlug,
        tag: item.tag ?? undefined,
        source: item.source ?? undefined,
        sourceId: item.sourceId ?? undefined,
        sourceUrl: item.sourceUrl ?? undefined,
        description: item.description,
        content: item.content,
        category: item.category,
        isActive: item.isActive ?? true,
        isBreaking: item.isBreaking ?? false,
        isHero,
        isFeatured,
        authorId: item.authorId ?? fallbackAuthorId,
        coverImageId,
        publishedAt: item.publishedAt ? new Date(item.publishedAt) : undefined,
        seo: item.seo
          ? {
              upsert: {
                create: normalizeSeoDates(item.seo),
                update: normalizeSeoDates(item.seo),
              },
            }
          : undefined,
      };

      const article = existing
        ? await tx.article.update({
            where: { id: existing.id },
            data: articleData,
          })
        : await tx.article.create({
            data: {
              ...articleData,
              seo: item.seo
                ? { create: normalizeSeoDates(item.seo) }
                : undefined,
            },
          });

      if (item.gallery) {
        await tx.articleMedia.deleteMany({ where: { articleId: article.id } });
        await tx.articleMedia.createMany({
          data: item.gallery.slice(0, 5).map((mediaId, index) => ({
            articleId: article.id,
            mediaId,
            order: index,
          })),
        });
      }

      results.push({
        id: article.id,
        slug: article.slug,
        title: article.title,
        action: existing ? 'updated' : 'created',
      });
    }
  });

  const created = results.filter((item) => item.action === 'created').length;
  const updated = results.length - created;
  return NextResponse.json(
    { data: results, summary: { created, updated } },
    { status: created > 0 ? 201 : 200 }
  );
}
