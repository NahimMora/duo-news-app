'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  CheckCircle2, Clock, AlertTriangle, Activity,
  Zap, Filter, RefreshCw, TrendingUp, Radio,
  Eye, Heart, MessageCircle, Share2, BarChart2, Sparkles,
} from 'lucide-react';

interface Analytics {
  has_data: boolean;
  total_snapshots: number;
  total_views: number;
  total_likes: number;
  avg_engagement: number;
  top_performers: TopPerformer[];
  hook_performance: HookPerf[];
  source_engagement: SrcEngagement[];
  type_engagement: TypeEngagement[];
  recent_checkpoints: Checkpoint[];
  latest_feedback: Record<string, unknown> | null;
  feedback_date: string | null;
}
interface TopPerformer { source: string; title: string; assigned_post_type: string; final_overlay: string; views: number; likes: number; comments: number; shares: number; engagement_rate: number; performance_score: number; platform: string; permalink: string; bucket: string; }
interface HookPerf { hook_type: string; n: number; avg_engagement: number; avg_score: number; total_views: number; total_likes: number; }
interface SrcEngagement { source: string; publications: number; avg_engagement: number; total_views: number; total_likes: number; }
interface TypeEngagement { post_type: string; publications: number; avg_engagement: number; total_views: number; }
interface Checkpoint { checkpoint_label: string; views: number; likes: number; engagement_rate: number; performance_score: number; created_at: string; title: string; source: string; platform: string; }
interface PipelineData {
  generated_at: string;
  totals: Record<string, number>;
  by_status: Record<string, number>;
  by_type: Record<string, number>;
  queue: QueueItem[];
  recent_published: PublishedItem[];
  failed: FailedItem[];
  source_stats: SourceStat[];
  score_distribution: ScoreBucket[];
  analytics: Analytics;
}
interface QueueItem { source: string; title: string; assigned_post_type: string; score_total: number; pipeline_status: string; updated_at: string; }
interface PublishedItem { source: string; title: string; assigned_post_type: string; score_total: number; updated_at: string; final_overlay: string; }
interface FailedItem { source: string; title: string; assigned_post_type: string; last_error: string; updated_at: string; }
interface SourceStat { source: string; published: number; failed: number; total: number; }
interface ScoreBucket { bucket: number; n: number; }

const SRC: Record<string, string> = {
  tn: '📺', infobae: '📰', paparazzi: '⭐', ambitofinanciero: '💹',
  eltribuno: '🗞️', nuevodiariodesalta: '📍', elonce: '📡',
  minutouno: '⚡', noticiasargentinas: '🇦🇷', x: '𝕏',
  fiscalespenalesalta: '⚖️', justiciasalta: '🏛️',
};
const TYPE: Record<string, string> = { reel: '🎬', image: '🖼️', carousel: '🔲', video: '📹' };

function relTime(iso: string) {
  if (!iso) return '—';
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${m}m`;
  if (m < 1440) return `${Math.floor(m / 60)}h`;
  return `${Math.floor(m / 1440)}d`;
}

function MiniBar({ value, max, color = 'bg-blue-500' }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="flex-1 bg-gray-800 rounded-full h-1.5">
      <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function ScoreBar({ v }: { v: number }) {
  const c = v >= 70 ? 'bg-green-500' : v >= 50 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 bg-gray-800 rounded-full h-1">
        <div className={`h-1 rounded-full ${c}`} style={{ width: `${Math.min(100, v)}%` }} />
      </div>
      <span className="text-xs text-gray-500 w-5">{v?.toFixed(0)}</span>
    </div>
  );
}

const AGENTS = [
  { key: 'extracted', label: 'Scraper', icon: '🕷️', desc: 'RSS + HTML scrapers' },
  { key: 'scored', label: 'Scoring', icon: '📊', desc: 'Virality AI' },
  { key: 'editorialized', label: 'Editorial', icon: '🤖', desc: 'GPT-4.1-mini' },
  { key: 'formatted', label: 'Formato', icon: '🎨', desc: 'Assets + overlay' },
  { key: 'scheduled', label: 'Scheduler', icon: '🗓️', desc: 'Slot assignment' },
  { key: 'published', label: 'Publisher', icon: '🚀', desc: 'Meta Graph API' },
];

export default function AdminHome() {
  const [data, setData] = useState<PipelineData | null>(null);
  const [loading, setLoading] = useState(true);
  const [ts, setTs] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/pipeline');
      const j = await r.json();
      if (!j.error) { setData(j); setTs(new Date().toLocaleTimeString('es-AR')); }
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

  const t = data?.totals ?? {};
  const totalSrc = data?.source_stats?.reduce((a, s) => a + s.published, 0) || 1;
  const maxDist = Math.max(...(data?.score_distribution?.map(d => d.n) ?? [1]));

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Resumen del sistema</h1>
          <p className="text-gray-500 text-xs mt-0.5 font-mono">
            {loading ? 'Actualizando…' : `Última actualización: ${ts}`} · auto-refresh 30s
          </p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors text-xs">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refrescar
        </button>
      </div>

      {/* Agent pipeline flow */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 font-mono">Flujo de agentes</p>
        <div className="flex items-stretch gap-0 overflow-x-auto">
          {AGENTS.map((ag, i) => {
            const count = data?.by_status?.[ag.key] ?? 0;
            const isLast = i === AGENTS.length - 1;
            const active = count > 0;
            return (
              <div key={ag.key} className="flex items-center flex-shrink-0">
                <div className={`flex flex-col items-center text-center px-4 py-3 rounded-xl border transition-all ${
                  active ? 'bg-gray-800 border-gray-600' : 'bg-gray-900 border-gray-800 opacity-50'
                }`} style={{ minWidth: 88 }}>
                  <span className="text-xl mb-1">{ag.icon}</span>
                  <span className="text-xs font-semibold text-white">{ag.label}</span>
                  <span className="text-xs text-gray-500 mt-0.5">{ag.desc}</span>
                  <span className={`text-base font-bold mt-1 ${active ? 'text-blue-400' : 'text-gray-600'}`}>{count}</span>
                </div>
                {!isLast && (
                  <div className={`mx-1 text-lg ${active ? 'text-gray-500' : 'text-gray-800'}`}>→</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total procesados', value: t.total ?? 0, icon: Activity, color: 'text-blue-400', sub: 'en base de datos' },
          { label: 'Publicados', value: t.published ?? 0, icon: CheckCircle2, color: 'text-green-400', sub: 'en Instagram/Facebook' },
          { label: 'En cola', value: t.scheduled ?? 0, icon: Clock, color: 'text-cyan-400', sub: 'listos para publicar' },
          { label: 'Fallidos', value: t.publish_failed ?? 0, icon: AlertTriangle, color: t.publish_failed ? 'text-red-400' : 'text-gray-600', sub: 'errores de publicación' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">{s.label}</span>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className={`text-3xl font-bold ${s.color}`}>{s.value.toLocaleString()}</div>
              <p className="text-xs text-gray-600 mt-1">{s.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Cola actual */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-semibold text-white">Cola de publicación</span>
            </div>
            <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{data?.queue?.length ?? 0} items</span>
          </div>
          <div className="divide-y divide-gray-800 max-h-72 overflow-y-auto">
            {!data?.queue?.length && (
              <p className="text-gray-600 text-sm p-4">Cola vacía — esperando contenido nuevo</p>
            )}
            {data?.queue?.map((item, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800/50 transition-colors">
                <span className="text-base flex-shrink-0">{SRC[item.source] ?? '📄'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{item.source}</span>
                    <span className="text-xs text-gray-600">·</span>
                    <span className="text-xs text-gray-500">{TYPE[item.assigned_post_type] ?? ''} {item.assigned_post_type}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <ScoreBar v={item.score_total} />
                  <span className="text-xs text-gray-600">{relTime(item.updated_at)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content type + status pills */}
        <div className="flex flex-col gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-semibold text-white">Por tipo</span>
            </div>
            <div className="space-y-2">
              {data && Object.entries(data.by_type).slice(0, 5).map(([type, count]) => (
                <div key={type} className="flex items-center gap-2">
                  <span className="text-xs w-16 text-gray-400 flex items-center gap-1">{TYPE[type] ?? '📄'} {type}</span>
                  <MiniBar value={count} max={t.total || 1} color="bg-purple-500" />
                  <span className="text-xs text-gray-400 w-8 text-right font-mono">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-white">Estado del filtro</span>
            </div>
            <div className="space-y-1.5">
              {[
                { key: 'filtered', label: 'Filtrados', color: 'text-gray-500' },
                { key: 'skipped', label: 'Omitidos', color: 'text-gray-600' },
                { key: 'scored', label: 'Sin editorial', color: 'text-amber-400' },
              ].map(s => (
                <div key={s.key} className="flex justify-between items-center">
                  <span className={`text-xs ${s.color}`}>{s.label}</span>
                  <span className={`text-xs font-mono font-bold ${s.color}`}>{data?.by_status?.[s.key] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Source performance */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-sm font-semibold text-white">Rendimiento por fuente</span>
          </div>
          <div className="p-4 space-y-3">
            {data?.source_stats?.slice(0, 8).map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm w-24 text-gray-300 flex items-center gap-1 truncate">
                  {SRC[s.source] ?? '📄'} {s.source}
                </span>
                <MiniBar value={s.published} max={totalSrc} color="bg-green-500" />
                <span className="text-xs font-mono text-green-400 w-6 text-right">{s.published}</span>
                {s.failed > 0 && (
                  <span className="text-xs font-mono text-red-500">-{s.failed}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Score distribution histogram */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
            <Radio className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-semibold text-white">Distribución de score</span>
          </div>
          <div className="p-4">
            <div className="flex items-end gap-1 h-24">
              {data?.score_distribution?.map((d, i) => {
                const pct = maxDist > 0 ? (d.n / maxDist) * 100 : 0;
                const color = d.bucket >= 70 ? 'bg-green-500' : d.bucket >= 50 ? 'bg-amber-500' : d.bucket >= 40 ? 'bg-orange-500' : 'bg-red-800';
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                    <div className={`w-full rounded-sm ${color} transition-all`} style={{ height: `${pct}%`, minHeight: d.n > 0 ? 2 : 0 }} title={`${d.bucket}–${d.bucket+9}: ${d.n}`} />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-600">0</span>
              <span className="text-xs text-gray-600">50</span>
              <span className="text-xs text-gray-600">100</span>
            </div>
            <p className="text-xs text-gray-600 mt-2 text-center">Verde ≥70 · Ámbar ≥50 · Rojo &lt;50</p>
          </div>
        </div>

      </div>

      {/* Recent published */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
          <CheckCircle2 className="w-4 h-4 text-green-400" />
          <span className="text-sm font-semibold text-white">Publicados recientemente</span>
        </div>
        <div className="divide-y divide-gray-800">
          {!data?.recent_published?.length && (
            <p className="text-gray-600 text-sm p-4">Sin publicaciones aún</p>
          )}
          {data?.recent_published?.map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800/40 transition-colors">
              <span className="text-base flex-shrink-0">{SRC[item.source] ?? '📄'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{item.title}</p>
                {item.final_overlay && (
                  <p className="text-xs text-amber-400/80 truncate italic">
                    &quot;{item.final_overlay}&quot;
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs text-gray-500">{TYPE[item.assigned_post_type] ?? ''} {item.assigned_post_type}</span>
                <span className="text-xs text-green-500 font-mono">{item.score_total?.toFixed(0)}</span>
                <span className="text-xs text-gray-600">{relTime(item.updated_at)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Failures (only if any) */}
      {(data?.failed?.length ?? 0) > 0 && (
        <div className="bg-gray-900 border border-red-900/50 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-red-900/50">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="text-sm font-semibold text-red-400">Errores de publicación</span>
            <span className="ml-auto text-xs text-red-500 bg-red-950 px-2 py-0.5 rounded-full">{data?.failed?.length}</span>
          </div>
          <div className="divide-y divide-gray-800/50">
            {data?.failed?.map((item, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-2.5">
                <span className="text-base flex-shrink-0 mt-0.5">{SRC[item.source] ?? '📄'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{item.title}</p>
                  <p className="text-xs text-red-400/80 mt-0.5 truncate font-mono">{item.last_error}</p>
                </div>
                <span className="text-xs text-gray-600 flex-shrink-0">{relTime(item.updated_at)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── ANALYTICS SECTION ── */}
      {data?.analytics?.has_data ? (
        <>
          {/* Analytics KPIs */}
          <div className="flex items-center gap-2 pt-2">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-semibold text-white">Analytics de publicaciones</span>
            <span className="text-xs text-gray-500 ml-1">· retroalimenta al editorial AI automáticamente</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Vistas totales', value: (data.analytics.total_views ?? 0).toLocaleString(), icon: Eye, color: 'text-blue-400' },
              { label: 'Likes totales', value: (data.analytics.total_likes ?? 0).toLocaleString(), icon: Heart, color: 'text-pink-400' },
              { label: 'Eng. promedio', value: `${((data.analytics.avg_engagement ?? 0) * 100).toFixed(2)}%`, icon: BarChart2, color: 'text-purple-400' },
              { label: 'Snapshots', value: (data.analytics.total_snapshots ?? 0).toLocaleString(), icon: Activity, color: 'text-gray-400' },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">{s.label}</span>
                    <Icon className={`w-4 h-4 ${s.color}`} />
                  </div>
                  <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

            {/* Top performers */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
                <TrendingUp className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-semibold text-white">Top performers</span>
              </div>
              <div className="divide-y divide-gray-800 max-h-64 overflow-y-auto">
                {data.analytics.top_performers?.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="text-xs text-yellow-500 font-bold w-4">#{i + 1}</span>
                    <span className="text-sm flex-shrink-0">{SRC[p.source] ?? '📄'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white truncate">{p.title}</p>
                      {p.final_overlay && <p className="text-xs text-amber-400/70 truncate italic">&quot;{p.final_overlay}&quot;</p>}
                    </div>
                    <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Eye className="w-3 h-3" />{(p.views ?? 0).toLocaleString()}
                        <Heart className="w-3 h-3 text-pink-400 ml-1" />{p.likes ?? 0}
                      </div>
                      <span className={`text-xs font-mono ${p.bucket === 'elite' ? 'text-yellow-400' : p.bucket === 'alto' ? 'text-green-400' : 'text-gray-500'}`}>
                        {p.bucket ?? '—'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hook type performance */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-semibold text-white">Hooks que funcionan</span>
                <span className="text-xs text-gray-500 ml-auto">→ mejora titulos</span>
              </div>
              <div className="p-4 space-y-3">
                {data.analytics.hook_performance?.length ? data.analytics.hook_performance.map((h, i) => {
                  const maxEng = Math.max(...(data.analytics.hook_performance?.map(x => x.avg_engagement) ?? [1]));
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs w-24 text-gray-300 truncate capitalize">{h.hook_type || 'sin tipo'}</span>
                      <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full bg-purple-500" style={{ width: `${maxEng > 0 ? (h.avg_engagement / maxEng) * 100 : 0}%` }} />
                      </div>
                      <span className="text-xs text-purple-400 font-mono w-12 text-right">{((h.avg_engagement ?? 0) * 100).toFixed(1)}%</span>
                      <span className="text-xs text-gray-600 w-4">{h.n}</span>
                    </div>
                  );
                }) : <p className="text-gray-600 text-xs">Sin datos de hooks aún</p>}
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

            {/* Source engagement */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
                <MessageCircle className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-semibold text-white">Engagement por fuente</span>
              </div>
              <div className="p-4 space-y-3">
                {data.analytics.source_engagement?.length ? data.analytics.source_engagement.map((s, i) => {
                  const maxE = Math.max(...(data.analytics.source_engagement?.map(x => x.avg_engagement) ?? [1]));
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-sm w-20 truncate">{SRC[s.source] ?? '📄'} {s.source}</span>
                      <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full bg-cyan-500" style={{ width: `${maxE > 0 ? (s.avg_engagement / maxE) * 100 : 0}%` }} />
                      </div>
                      <span className="text-xs text-cyan-400 font-mono w-14 text-right">{((s.avg_engagement ?? 0) * 100).toFixed(2)}%</span>
                    </div>
                  );
                }) : <p className="text-gray-600 text-xs">Sin datos de engagement aún</p>}
              </div>
            </div>

            {/* Content type engagement */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
                <Share2 className="w-4 h-4 text-green-400" />
                <span className="text-sm font-semibold text-white">Tipo de contenido vs engagement</span>
              </div>
              <div className="p-4 space-y-4">
                {data.analytics.type_engagement?.length ? data.analytics.type_engagement.map((t, i) => {
                  const maxT = Math.max(...(data.analytics.type_engagement?.map(x => x.avg_engagement) ?? [1]));
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-300">{TYPE[t.post_type] ?? '📄'} {t.post_type}</span>
                        <span className="text-green-400 font-mono">{((t.avg_engagement ?? 0) * 100).toFixed(2)}% eng · {(t.total_views ?? 0).toLocaleString()} views</span>
                      </div>
                      <div className="bg-gray-800 rounded-full h-2">
                        <div className="h-2 rounded-full bg-green-500" style={{ width: `${maxT > 0 ? (t.avg_engagement / maxT) * 100 : 0}%` }} />
                      </div>
                    </div>
                  );
                }) : <p className="text-gray-600 text-xs">Sin datos de tipo aún</p>}
              </div>
            </div>

          </div>

        </>
      ) : (
        <div className="bg-gray-900 border border-dashed border-gray-700 rounded-xl p-6 text-center">
          <Sparkles className="w-8 h-8 text-gray-700 mx-auto mb-2" />
          <p className="text-gray-500 text-sm font-medium">Analytics disponibles después de la primera publicación exitosa</p>
          <p className="text-gray-600 text-xs mt-1">Las métricas de Instagram/Facebook se recolectan automáticamente y retroalimentan al editorial AI</p>
        </div>
      )}

    </div>
  );
}
