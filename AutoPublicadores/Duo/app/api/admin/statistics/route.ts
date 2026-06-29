import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { NEWS_CATEGORY_LABELS } from '@/lib/types';

export async function GET(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);

  const [
    totalArticles,
    publishedToday,
    totalUsers,
    activeUsers,
    totalViewsAgg,
    avgCtrAgg,
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { publishedAt: { gte: startOfDay } } }),
    prisma.user.count(),
    prisma.user.count({ where: { status: 'active' } }),
    prisma.statsDaily.aggregate({ _sum: { views: true } }),
    prisma.statsDaily.aggregate({
      _avg: { ctr: true },
      where: { date: { gte: weekStart, lte: now } },
    }),
  ]);

  const articlesByCategoryRaw = await prisma.article.groupBy({
    by: ['category'],
    _count: { _all: true },
  });

  const articlesByCategory = Object.keys(NEWS_CATEGORY_LABELS).map((category) => {
    const found = articlesByCategoryRaw.find((item) => item.category === category);
    return {
      category,
      count: found?._count?._all ?? 0,
    };
  });

  const topViewStats = await prisma.statsDaily.groupBy({
    by: ['articleId'],
    _sum: { views: true },
    where: { articleId: { not: null } },
    orderBy: { _sum: { views: 'desc' } },
    take: 5,
  });

  const topArticleIds = topViewStats
    .map((item) => item.articleId)
    .filter((id): id is string => Boolean(id));

  const topArticleMap = new Map(
    (
      await prisma.article.findMany({
        where: { id: { in: topArticleIds } },
        select: {
          id: true,
          title: true,
          category: true,
          publishedAt: true,
          createdAt: true,
        },
      })
    ).map((article) => [article.id, article])
  );

  const topArticles = topViewStats
    .map((item) => {
      const article = item.articleId ? topArticleMap.get(item.articleId) : null;
      if (!article || !item.articleId) return null;
      return {
        id: article.id,
        title: article.title,
        category: article.category,
        publishedAt: article.publishedAt,
        createdAt: article.createdAt,
        views: item._sum.views ?? 0,
      };
    })
    .filter(Boolean);

  const statsRows = await prisma.statsDaily.findMany({
    where: { date: { gte: weekStart, lte: now } },
    orderBy: { date: 'asc' },
    select: { date: true, views: true, ctr: true },
  });

  const dailyMap = new Map<string, { views: number; ctrSum: number; ctrCount: number }>();
  statsRows.forEach((row) => {
    const key = row.date.toISOString().slice(0, 10);
    const current = dailyMap.get(key) ?? { views: 0, ctrSum: 0, ctrCount: 0 };
    current.views += row.views ?? 0;
    if (row.ctr !== null && row.ctr !== undefined) {
      current.ctrSum += row.ctr;
      current.ctrCount += 1;
    }
    dailyMap.set(key, current);
  });

  const dailyViews = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    const key = date.toISOString().slice(0, 10);
    const entry = dailyMap.get(key);
    return {
      date,
      views: entry?.views ?? 0,
      ctr: entry ? entry.ctrSum / Math.max(entry.ctrCount, 1) : 0,
    };
  });

  return NextResponse.json({
    data: {
      totalViews: totalViewsAgg._sum.views ?? 0,
      avgCtr: avgCtrAgg._avg.ctr ?? 0,
      publishedToday,
      totalArticles,
      totalUsers,
      activeUsers,
      articlesByCategory,
      topArticles,
      dailyViews,
    },
  });
}
