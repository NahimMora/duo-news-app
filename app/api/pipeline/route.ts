import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    generated_at: new Date().toISOString(),
    disabled: true,
    message: 'Pipeline SQLite deshabilitado en produccion para evitar dependencias nativas.',
    totals: {
      total: 0,
      published: 0,
      scheduled: 0,
      editorialized: 0,
      publish_failed: 0,
      filtered: 0,
      skipped: 0,
    },
    by_status: {},
    by_type: {},
    queue: [],
    recent_published: [],
    failed: [],
    source_stats: [],
    score_distribution: [],
    analytics: {
      has_data: false,
      total_snapshots: 0,
      total_views: 0,
      total_likes: 0,
      avg_engagement: 0,
      top_performers: [],
      hook_performance: [],
      source_engagement: [],
      type_engagement: [],
      recent_checkpoints: [],
      latest_feedback: null,
      feedback_date: null,
    },
  });
}
