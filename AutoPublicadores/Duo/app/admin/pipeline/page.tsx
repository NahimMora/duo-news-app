'use client';

import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Activity, CheckCircle2, Clock, AlertTriangle, XCircle, Zap, BarChart3, Newspaper, Play, Film } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PipelineData {
  generated_at: string;
  totals: Record<string, number>;
  by_status: Record<string, number>;
  by_type: Record<string, number>;
  queue: QueueItem[];
  recent_published: PublishedItem[];
  failed: FailedItem[];
  source_stats: SourceStat[];
  score_distribution: { bucket: number; n: number }[];
}

interface QueueItem {
  source: string;
  title: string;
  assigned_post_type: string;
  score_total: number;
  pipeline_status: string;
  updated_at: string;
}

interface PublishedItem {
  source: string;
  title: string;
  assigned_post_type: string;
  score_total: number;
  updated_at: string;
  final_overlay: string;
}

interface FailedItem {
  source: string;
  title: string;
  assigned_post_type: string;
  last_error: string;
  updated_at: string;
}

interface SourceStat {
  source: string;
  published: number;
  failed: number;
  total: number;
}

const SOURCE_ICONS: Record<string, string> = {
  tn: '📺', infobae: '📰', paparazzi: '⭐', ambitofinanciero: '💹',
  eltribuno: '🗞️', nuevodiariodesalta: '📍', elonce: '📡',
  minutouno: '⚡', noticiasargentinas: '🇦🇷', x: '𝕏',
  fiscalespenalesalta: '⚖️', justiciasalta: '🏛️',
};

const TYPE_ICON: Record<string, string> = {
  reel: '🎬', image: '🖼️', carousel: '🔲', video: '📹',
};

const STATUS_COLOR: Record<string, string> = {
  published: 'text-green-400',
  scheduled: 'text-blue-400',
  editorialized: 'text-purple-400',
  formatted: 'text-cyan-400',
  publish_failed: 'text-red-400',
  filtered: 'text-gray-500',
  skipped: 'text-gray-500',
};

function relTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `hace ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h}h`;
  return `hace ${Math.floor(h / 24)}d`;
}

function ScoreBar({ value }: { value: number }) {
  const pct = Math.min(100, Math.max(0, value));
  const color = pct >= 70 ? 'bg-green-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-700 rounded-full h-1.5">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-8 text-right">{value?.toFixed(0)}</span>
    </div>
  );
}

export default function PipelinePage() {
  const [data, setData] = useState<PipelineData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/pipeline');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
      setLastRefresh(new Date());
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const t = data?.totals ?? {};

  const statCards = [
    { label: 'Total procesados', value: t.total ?? 0, icon: Activity, color: 'text-blue-400' },
    { label: 'Publicados', value: t.published ?? 0, icon: CheckCircle2, color: 'text-green-400' },
    { label: 'En cola', value: t.scheduled ?? 0, icon: Clock, color: 'text-cyan-400' },
    { label: 'Editorizados', value: t.editorialized ?? 0, icon: Zap, color: 'text-purple-400' },
    { label: 'Fallidos', value: t.publish_failed ?? 0, icon: AlertTriangle, color: 'text-red-400' },
    { label: 'Filtrados', value: t.filtered ?? 0, icon: XCircle, color: 'text-gray-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Pipeline de Agentes</h1>
          <p className="text-gray-400 text-sm mt-1">
            Estado en tiempo real · actualiza cada 30s
            {lastRefresh && (
              <span className="ml-2 text-gray-500">— último: {lastRefresh.toLocaleTimeString('es-AR')}</span>
            )}
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 transition-colors text-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {error && (
        <div className="bg-red-950 border border-red-800 rounded-lg p-4 text-red-300 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Flow diagram */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { label: 'Scraper', icon: '🕷️', key: 'extracted' },
          { label: 'Scoring', icon: '📊', key: 'scored' },
          { label: 'Editorial AI', icon: '🤖', key: 'editorialized' },
          { label: 'Formato', icon: '🎨', key: 'formatted' },
          { label: 'Scheduler', icon: '🗓️', key: 'scheduled' },
          { label: 'Publisher', icon: '🚀', key: 'published' },
        ].map((step, i) => (
          <div key={step.key} className="flex items-center gap-2 flex-shrink-0">
            <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-center min-w-[100px]">
              <div className="text-lg">{step.icon}</div>
              <div className="text-xs font-semibold text-white">{step.label}</div>
              <div className="text-xs text-blue-400 font-mono">{data?.by_status?.[step.key] ?? 0}</div>
            </div>
            {i < 5 && <div className="text-gray-600 text-lg">→</div>}
          </div>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="bg-gray-900 border-gray-800">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">{s.label}</span>
                  <Icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <div className={`text-2xl font-bold ${s.color}`}>{s.value.toLocaleString()}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Queue */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center gap-2 text-base">
              <Clock className="w-4 h-4 text-cyan-400" />
              Cola de publicación
              <Badge variant="secondary" className="ml-auto text-xs">{data?.queue?.length ?? 0}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data?.queue?.length === 0 && (
              <p className="text-gray-500 text-sm">Cola vacía</p>
            )}
            {data?.queue?.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-2 rounded-lg bg-gray-800 hover:bg-gray-750 transition-colors">
                <span className="text-base mt-0.5 flex-shrink-0">{SOURCE_ICONS[item.source] ?? '📄'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{item.source}</span>
                    <span className="text-xs">{TYPE_ICON[item.assigned_post_type] ?? '📄'} {item.assigned_post_type}</span>
                    <span className={`text-xs ${STATUS_COLOR[item.pipeline_status] ?? 'text-gray-400'}`}>{item.pipeline_status}</span>
                  </div>
                  <ScoreBar value={item.score_total} />
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0">{relTime(item.updated_at)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent published */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center gap-2 text-base">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              Publicados recientemente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data?.recent_published?.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-2 rounded-lg bg-gray-800">
                <span className="text-base mt-0.5 flex-shrink-0">{SOURCE_ICONS[item.source] ?? '📄'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">{item.title}</p>
                  {item.final_overlay && (
                    <p className="text-xs text-amber-300 truncate italic">
                      &quot;{item.final_overlay}&quot;
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{item.source}</span>
                    <span className="text-xs">{TYPE_ICON[item.assigned_post_type] ?? '📄'} {item.assigned_post_type}</span>
                    <span className="text-xs text-green-400">✅ publicado</span>
                  </div>
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0">{relTime(item.updated_at)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Source stats */}
        <Card className="bg-gray-900 border-gray-800 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center gap-2 text-base">
              <BarChart3 className="w-4 h-4 text-purple-400" />
              Rendimiento por fuente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.source_stats?.map((s, i) => {
                const successRate = s.total > 0 ? Math.round((s.published / s.total) * 100) : 0;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-20 text-sm text-gray-300 flex items-center gap-1">
                      {SOURCE_ICONS[s.source] ?? '📄'} {s.source}
                    </span>
                    <div className="flex-1 bg-gray-700 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-green-500"
                        style={{ width: `${successRate}%` }}
                      />
                    </div>
                    <span className="text-xs text-green-400 w-6 text-right">{s.published}</span>
                    <span className="text-xs text-gray-500">/ {s.total}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Content type breakdown */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center gap-2 text-base">
              <Film className="w-4 h-4 text-cyan-400" />
              Por tipo de contenido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data && Object.entries(data.by_type).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">
                    {TYPE_ICON[type] ?? '📄'} {type}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-gray-700 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-blue-500"
                        style={{ width: `${Math.min(100, (count / (t.total || 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-blue-400 w-10 text-right font-mono">{count}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Separación activa</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <Newspaper className="w-3 h-3 text-blue-400" />
                  <span className="text-gray-300">Noticias: image + carousel</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Play className="w-3 h-3 text-pink-400" />
                  <span className="text-gray-300">Reels: X clips → Instagram</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Failures */}
      {(data?.failed?.length ?? 0) > 0 && (
        <Card className="bg-gray-900 border-red-900">
          <CardHeader className="pb-3">
            <CardTitle className="text-red-400 flex items-center gap-2 text-base">
              <AlertTriangle className="w-4 h-4" />
              Fallos recientes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data?.failed?.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-2 rounded-lg bg-red-950/30 border border-red-900/50">
                <span className="text-base flex-shrink-0">{SOURCE_ICONS[item.source] ?? '📄'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{item.title}</p>
                  <p className="text-xs text-red-400 mt-0.5 truncate">{item.last_error}</p>
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0">{relTime(item.updated_at)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
