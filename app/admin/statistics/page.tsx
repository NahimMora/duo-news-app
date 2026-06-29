import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { Timestamp } from '@/components/shared/Timestamp';
import { NEWS_CATEGORY_LABELS } from '@/lib/types';
import { Eye, TrendingUp, Users, Activity } from 'lucide-react';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';

export const dynamic = 'force-dynamic';

interface ApiDailyView {
  date: string;
  views: number;
  ctr: number;
}

interface ApiTopArticle {
  id: string;
  title: string;
  category: string;
  publishedAt?: string | null;
  createdAt: string;
  views: number;
}

interface ApiStatsPayload {
  totalViews: number;
  avgCtr: number;
  publishedToday: number;
  totalArticles: number;
  totalUsers: number;
  activeUsers: number;
  articlesByCategory: { category: string; count: number }[];
  topArticles: ApiTopArticle[];
  dailyViews: ApiDailyView[];
}

export default async function AdminStatisticsPage() {
  const baseUrl = getBaseUrl();
  const apiKey = getAdminApiKey();

  const res = await fetch(`${baseUrl}/api/admin/statistics`, {
    headers: { 'x-admin-key': apiKey },
    next: { revalidate: 60 },
  });

  const payload: ApiStatsPayload = res.ok
    ? (await res.json()).data
    : {
        totalViews: 0,
        avgCtr: 0,
        publishedToday: 0,
        totalArticles: 0,
        totalUsers: 0,
        activeUsers: 0,
        articlesByCategory: [],
        topArticles: [],
        dailyViews: [],
      };

  const maxViews =
    payload.dailyViews.length > 0
      ? Math.max(...payload.dailyViews.map((item) => item.views))
      : 0;

  const avgCtrPercent = Math.round((payload.avgCtr ?? 0) * 100);
  const latestDaily = payload.dailyViews[payload.dailyViews.length - 1];
  const latestCtrPercent = Math.round((latestDaily?.ctr ?? 0) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">
          Estadísticas
        </h1>
        <p className="text-text-secondary">
          Mide el rendimiento de artículos, lectores y participación.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-background-secondary border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">
              Vistas totales
            </CardTitle>
            <Eye className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-text-primary">
              {payload.totalViews.toLocaleString()}
            </div>
            <p className="text-xs text-text-tertiary mt-1">Acumulado histórico</p>
          </CardContent>
        </Card>

        <Card className="bg-background-secondary border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">
              Usuarios activos
            </CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-text-primary">
              {payload.activeUsers}
            </div>
            <p className="text-xs text-text-tertiary mt-1">Usuarios activos</p>
          </CardContent>
        </Card>

        <Card className="bg-background-secondary border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">
              Publicados hoy
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-text-primary">
              {payload.publishedToday}
            </div>
            <p className="text-xs text-text-tertiary mt-1">Historias nuevas en 24h</p>
          </CardContent>
        </Card>

        <Card className="bg-background-secondary border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">
              CTR promedio
            </CardTitle>
            <Activity className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-text-primary">{avgCtrPercent}%</div>
            <p className="text-xs text-text-tertiary mt-1">Promedio de 7 días</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-background-secondary border-gray-800 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-text-primary">Vistas semanales</CardTitle>
            <CardDescription className="text-text-tertiary">
              Volumen diario de lectores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-3">
              {payload.dailyViews.map((item) => (
                <div key={item.date} className="space-y-2 text-center">
                  <div className="h-28 flex items-end">
                    <div
                      className="w-full rounded-lg bg-accent-red/80"
                      style={{
                        height: `${maxViews === 0 ? 0 : Math.round((item.views / maxViews) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-text-tertiary">
                    {new Date(item.date).toLocaleDateString('es-ES', { weekday: 'short' })}
                  </p>
                  <p className="text-xs text-text-primary font-semibold">
                    {(item.views / 1000).toFixed(1)}k
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-background-secondary border-gray-800">
          <CardHeader>
            <CardTitle className="text-text-primary">CTR reciente</CardTitle>
            <CardDescription className="text-text-tertiary">
              Promedios de interacción
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'CTR promedio (7 días)', value: avgCtrPercent },
              { label: 'CTR más reciente', value: latestCtrPercent },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">{item.label}</span>
                  <span className="text-text-primary font-semibold">{item.value}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-background-tertiary">
                  <div
                    className="h-2 rounded-full bg-blue-500"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-background-secondary border-gray-800">
          <CardHeader>
            <CardTitle className="text-text-primary">Top artículos</CardTitle>
            <CardDescription className="text-text-tertiary">
              Historias más leídas de la semana
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {payload.topArticles.length === 0 ? (
              <p className="text-text-secondary text-sm">No hay datos disponibles.</p>
            ) : (
              payload.topArticles.map((article, index) => (
                <div key={article.id} className="flex items-start gap-4">
                  <div className="text-text-tertiary font-semibold w-6">#{index + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary font-semibold truncate">{article.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <CategoryBadge category={article.category as any} />
                      <Timestamp
                        date={new Date(article.publishedAt ?? article.createdAt)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                  <div className="text-sm text-text-secondary">
                    {(article.views / 1000).toFixed(1)}k vistas
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="bg-background-secondary border-gray-800">
          <CardHeader>
            <CardTitle className="text-text-primary">Rendimiento por categoría</CardTitle>
            <CardDescription className="text-text-tertiary">
              Participación del contenido publicado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {payload.articlesByCategory.length === 0 ? (
              <p className="text-text-secondary text-sm">No hay datos disponibles.</p>
            ) : (
              payload.articlesByCategory.map((item) => (
                <div key={item.category} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <CategoryBadge category={item.category as any} />
                      <span className="text-text-secondary">
                        {NEWS_CATEGORY_LABELS[item.category as keyof typeof NEWS_CATEGORY_LABELS]}
                      </span>
                    </div>
                    <span className="text-text-primary font-semibold">
                      {item.count} artículos
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-background-tertiary">
                    <div
                      className="h-2 rounded-full bg-accent-red"
                      style={{
                        width: `${Math.round(
                          payload.totalArticles === 0
                            ? 0
                            : (item.count / payload.totalArticles) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
