import { z } from 'zod';
import { NEWS_CATEGORY_LABELS } from '@/lib/types';

export const categories = Object.keys(NEWS_CATEGORY_LABELS) as Array<
  keyof typeof NEWS_CATEGORY_LABELS
>;

export const articleCreateSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3).optional().nullable(),
  tag: z.string().max(80).optional().nullable(),
  source: z.string().min(1).max(80).optional().nullable(),
  sourceId: z.string().min(1).max(255).optional().nullable(),
  sourceUrl: z.string().url().optional().nullable(),
  description: z.string().min(10),
  content: z.string().min(10),
  category: z.enum(categories),
  isActive: z.boolean().optional(),
  isBreaking: z.boolean().optional(),
  isHero: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  authorId: z.string().min(1).optional().nullable(),
  coverImageId: z.string().min(1).optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  coverImageAlt: z.string().optional().nullable(),
  coverImageWidth: z.number().int().positive().optional().nullable(),
  coverImageHeight: z.number().int().positive().optional().nullable(),
  publishedAt: z.string().datetime().optional().nullable(),
  gallery: z.array(z.string().min(1)).max(5).optional(),
  seo: z
    .object({
      metaTitle: z.string().optional().nullable(),
      metaDescription: z.string().optional().nullable(),
      canonicalUrl: z.string().url().optional().nullable(),
      robots: z
        .enum(['index_follow', 'noindex_follow', 'index_nofollow', 'noindex_nofollow'])
        .optional(),
      ogTitle: z.string().optional().nullable(),
      ogDescription: z.string().optional().nullable(),
      ogSiteName: z.string().optional().nullable(),
      ogLocale: z.string().optional().nullable(),
      ogImageId: z.string().min(1).optional().nullable(),
      ogImageAlt: z.string().optional().nullable(),
      ogImageWidth: z.number().int().optional().nullable(),
      ogImageHeight: z.number().int().optional().nullable(),
      ogImageType: z.string().optional().nullable(),
      twitterTitle: z.string().optional().nullable(),
      twitterDescription: z.string().optional().nullable(),
      twitterImageId: z.string().min(1).optional().nullable(),
      twitterSite: z.string().optional().nullable(),
      twitterCreator: z.string().optional().nullable(),
      publishedTime: z.string().datetime().optional().nullable(),
      modifiedTime: z.string().datetime().optional().nullable(),
      keywords: z.string().optional().nullable(),
    })
    .optional(),
});

export const articleUpdateSchema = articleCreateSchema.partial();

export const breakingSchema = z.object({
  articleIds: z.array(z.string().min(1)).length(5),
});

export const featuredSchema = z.object({
  heroId: z.string().min(1),
  featuredIds: z.array(z.string().min(1)).max(4),
});

export const mediaSchema = z.object({
  url: z.string().url(),
  alt: z.string().optional().nullable(),
  width: z.number().int().optional().nullable(),
  height: z.number().int().optional().nullable(),
  size: z.number().int().optional().nullable(),
});

export const metricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  change: z.string().optional().nullable(),
  unit: z.string().optional().nullable(),
  category: z.enum(['market', 'interest']),
  isActive: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
  sourceUrl: z.string().url().optional().nullable(),
});

export const metricUpdateSchema = metricSchema.partial();

export const adCreateSchema = z
  .object({
    name: z.string().min(1),
    placement: z.enum(['header', 'sidebar', 'inline', 'footer']),
    provider: z.enum(['custom', 'google']).optional(),
    imageUrl: z.string().url().optional().nullable(),
    linkUrl: z.string().url().optional().nullable(),
    html: z.string().optional().nullable(),
    googleSlot: z.string().optional().nullable(),
    googleFormat: z.string().optional().nullable(),
    googleResponsive: z.boolean().optional(),
    isActive: z.boolean().optional(),
    order: z.number().int().min(0).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.provider === 'google') {
      if (!data.googleSlot) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'googleSlot is required for Google ads',
          path: ['googleSlot'],
        });
      }
      return;
    }

    if (!data.imageUrl && !data.html) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'imageUrl or html is required',
        path: ['imageUrl'],
      });
    }
  });

export const adUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  placement: z.enum(['header', 'sidebar', 'inline', 'footer']).optional(),
  provider: z.enum(['custom', 'google']).optional(),
  imageUrl: z.string().url().optional().nullable(),
  linkUrl: z.string().url().optional().nullable(),
  html: z.string().optional().nullable(),
  googleSlot: z.string().optional().nullable(),
  googleFormat: z.string().optional().nullable(),
  googleResponsive: z.boolean().optional(),
  isActive: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().email(),
  name: z.string().optional().nullable(),
});

export const newsletterUpdateSchema = z.object({
  status: z.enum(['active', 'unsubscribed']).optional(),
});
