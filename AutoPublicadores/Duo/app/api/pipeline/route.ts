import { NextResponse } from 'next/server';
import path from 'path';
import Database from 'better-sqlite3';

const DB_PATH = path.resolve(
  process.env.PIPELINE_SQLITE_PATH ||
  path.join(process.cwd(), '..', 'AutoPublicador_Duo', 'data', 'duo_pipeline.sqlite3')
);

export const dynamic = 'force-dynamic';

function safeQuery<T = Record<string, unknown>>(db: Database.Database, sql: string, params: unknown[] = []): T[] {
  try {
    return db.prepare(sql).all(...params) as T[];
  } catch {
    return [];
  }
}

function safeGet<T = Record<string, unknown>>(db: Database.Database, sql: string, params: unknown[] = []): T | null {
  try {
    return db.prepare(sql).get(...params) as T ?? null;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const db = new Database(DB_PATH, { readonly: true, fileMustExist: true });

    const byStatus = safeQuery<{ pipeline_status: string; n: number }>(
      db,
      'SELECT pipeline_status, COUNT(*) n FROM content_items GROUP BY pipeline_status ORDER BY n DESC'
    );

    const byType = safeQuery<{ t: string; n: number }>(
      db,
      "SELECT COALESCE(assigned_post_type,'unknown') t, COUNT(*) n FROM content_items GROUP BY t ORDER BY n DESC"
    );

    const queue = safeQuery(
      db,
      `SELECT source, title, assigned_post_type, score_total, pipeline_status, updated_at
       FROM content_items WHERE pipeline_status IN ('scheduled','formatted','editorialized')
       ORDER BY score_total DESC LIMIT 20`
    );

    const recentPublished = safeQuery(
      db,
      `SELECT source, title, assigned_post_type, score_total, updated_at, final_overlay
       FROM content_items WHERE pipeline_status = 'published'
       ORDER BY updated_at DESC LIMIT 12`
    );

    const failed = safeQuery(
      db,
      `SELECT source, title, assigned_post_type, last_error, updated_at
       FROM content_items WHERE pipeline_status = 'publish_failed'
       ORDER BY updated_at DESC LIMIT 8`
    );

    const sourceStats = safeQuery<{ source: string; published: number; failed: number; total: number }>(
      db,
      `SELECT source,
              SUM(CASE WHEN pipeline_status='published' THEN 1 ELSE 0 END) published,
              SUM(CASE WHEN pipeline_status='publish_failed' THEN 1 ELSE 0 END) failed,
              COUNT(*) total
       FROM content_items GROUP BY source ORDER BY published DESC LIMIT 12`
    );

    const scoreDist = safeQuery<{ bucket: number; n: number }>(
      db,
      `SELECT CAST(score_total/10 AS INT)*10 bucket, COUNT(*) n
       FROM content_items WHERE score_total IS NOT NULL
       GROUP BY bucket ORDER BY bucket`
    );

    // Analytics: top performers by engagement
    const topPerformers = safeQuery(
      db,
      `SELECT c.source, c.title, c.assigned_post_type, c.final_overlay,
              a.views, a.likes, a.comments, a.shares, a.engagement_rate,
              a.performance_score, a.checkpoint_label,
              p.platform, p.permalink, p.published_at,
              COALESCE(c.performance_bucket, a.bucket) bucket
       FROM analytics_snapshots a
       JOIN publications p ON p.id = a.publication_id
       JOIN content_items c ON c.content_key = p.content_key
       WHERE a.performance_score IS NOT NULL AND a.performance_score > 0
       ORDER BY a.performance_score DESC, a.engagement_rate DESC
       LIMIT 10`
    );

    // Analytics: aggregated by hook type (what's working)
    const hookPerformance = safeQuery(
      db,
      `SELECT c.editorial_hook_type hook_type,
              COUNT(*) n,
              AVG(a.engagement_rate) avg_engagement,
              AVG(a.performance_score) avg_score,
              SUM(a.views) total_views,
              SUM(a.likes) total_likes
       FROM analytics_snapshots a
       JOIN publications p ON p.id = a.publication_id
       JOIN content_items c ON c.content_key = p.content_key
       WHERE c.editorial_hook_type IS NOT NULL AND a.performance_score > 0
       GROUP BY c.editorial_hook_type
       ORDER BY avg_score DESC LIMIT 8`
    );

    // Analytics: by source engagement
    const sourceEngagement = safeQuery(
      db,
      `SELECT c.source,
              COUNT(DISTINCT p.id) publications,
              AVG(a.engagement_rate) avg_engagement,
              SUM(a.views) total_views,
              SUM(a.likes) total_likes
       FROM analytics_snapshots a
       JOIN publications p ON p.id = a.publication_id
       JOIN content_items c ON c.content_key = p.content_key
       WHERE a.views > 0
       GROUP BY c.source
       ORDER BY avg_engagement DESC LIMIT 10`
    );

    // Analytics: by content type
    const typeEngagement = safeQuery(
      db,
      `SELECT COALESCE(c.assigned_post_type, p.post_type) post_type,
              COUNT(DISTINCT p.id) publications,
              AVG(a.engagement_rate) avg_engagement,
              SUM(a.views) total_views
       FROM analytics_snapshots a
       JOIN publications p ON p.id = a.publication_id
       JOIN content_items c ON c.content_key = p.content_key
       WHERE a.views > 0
       GROUP BY post_type
       ORDER BY avg_engagement DESC`
    );

    // Analytics: recent checkpoints (timeline view)
    const recentCheckpoints = safeQuery(
      db,
      `SELECT a.checkpoint_label, a.views, a.likes, a.comments, a.shares,
              a.engagement_rate, a.performance_score, a.created_at,
              c.title, c.source, p.platform, p.permalink
       FROM analytics_snapshots a
       JOIN publications p ON p.id = a.publication_id
       JOIN content_items c ON c.content_key = p.content_key
       ORDER BY a.created_at DESC LIMIT 20`
    );

    // Totals for analytics
    const analyticsTotal = safeGet<{ n: number; total_views: number; total_likes: number; avg_engagement: number }>(
      db,
      `SELECT COUNT(*) n, SUM(views) total_views, SUM(likes) total_likes, AVG(engagement_rate) avg_engagement
       FROM analytics_snapshots WHERE performance_score > 0`
    );

    // Feedback summary stored in daily_reports (most recent)
    const latestReport = safeGet<{ feedback_json: string; report_date: string }>(
      db,
      `SELECT feedback_json, report_date FROM daily_reports ORDER BY report_date DESC LIMIT 1`
    );

    db.close();

    const statusMap = Object.fromEntries(byStatus.map((r) => [r.pipeline_status, r.n]));

    return NextResponse.json({
      generated_at: new Date().toISOString(),
      totals: {
        total: Object.values(statusMap).reduce((a, b) => a + b, 0),
        published: statusMap['published'] ?? 0,
        scheduled: statusMap['scheduled'] ?? 0,
        editorialized: statusMap['editorialized'] ?? 0,
        publish_failed: statusMap['publish_failed'] ?? 0,
        filtered: statusMap['filtered'] ?? 0,
        skipped: statusMap['skipped'] ?? 0,
      },
      by_status: statusMap,
      by_type: Object.fromEntries(byType.map((r) => [r.t, r.n])),
      queue,
      recent_published: recentPublished,
      failed,
      source_stats: sourceStats,
      score_distribution: scoreDist,
      analytics: {
        has_data: (analyticsTotal?.n ?? 0) > 0,
        total_snapshots: analyticsTotal?.n ?? 0,
        total_views: analyticsTotal?.total_views ?? 0,
        total_likes: analyticsTotal?.total_likes ?? 0,
        avg_engagement: analyticsTotal?.avg_engagement ?? 0,
        top_performers: topPerformers,
        hook_performance: hookPerformance,
        source_engagement: sourceEngagement,
        type_engagement: typeEngagement,
        recent_checkpoints: recentCheckpoints,
        latest_feedback: latestReport ? (() => {
          try { return JSON.parse(latestReport.feedback_json ?? '{}'); } catch { return {}; }
        })() : null,
        feedback_date: latestReport?.report_date ?? null,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
